import { Router, type Request } from 'express'
import { z } from 'zod'
import {
  budgetSchema,
  categorySchema,
  currentMonth,
  loginSchema,
  monthQuerySchema,
  registerSchema,
  transactionFilterSchema,
  transactionSchema,
} from '@cloudbudget/shared'
import { extractBearerToken, hashPassword, signToken, verifyPassword, verifyToken } from './auth.js'
import { pool } from './db.js'

export const routes = Router()

export function resolveUserId(req: Request): number {
  const bearer = extractBearerToken(req)
  if (bearer) {
    const payload = verifyToken(bearer)
    if (payload) return payload.sub
  }
  const raw = req.query.user_id ?? req.headers['x-user-id'] ?? req.body?.user_id ?? 1
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : 1
}

export function invalidResponse(issues: z.ZodIssue[]) {
  return {
    error: {
      message: 'Datos inválidos',
      details: issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    },
  }
}

function resolveMonth(raw: unknown): string {
  const parsed = monthQuerySchema.safeParse(raw)
  return parsed.success ? parsed.data : currentMonth()
}

function optQuery(val: unknown): string | undefined {
  return typeof val === 'string' && val.trim() !== '' ? val.trim() : undefined
}

function parseIdParam(raw: string | undefined): number | null {
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}

routes.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'cloudbudget-api' })
})

routes.post('/auth/register', async (req, res, next) => {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json(invalidResponse(parsed.error.issues))
    return
  }

  try {
    const { full_name, email, password } = parsed.data
    const existing = await pool.query('SELECT id FROM users WHERE LOWER(email) = $1', [email])
    if ((existing.rowCount ?? 0) > 0) {
      res.status(409).json({ error: { message: 'Ya existe una cuenta registrada con ese correo' } })
      return
    }

    const passwordHash = hashPassword(password)
    const { rows } = await pool.query<{ id: number; full_name: string; email: string }>(
      `INSERT INTO users (full_name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, full_name, email`,
      [full_name, email, passwordHash],
    )
    const user = rows[0]
    if (!user) {
      res.status(500).json({ error: { message: 'No se pudo crear el usuario' } })
      return
    }

    // Categorías iniciales para que el usuario nuevo pueda capturar movimientos de inmediato
    await pool.query(
      `INSERT INTO categories (user_id, name, type)
       VALUES ($1, 'Ingreso general', 'income'),
              ($1, 'Alimentación', 'expense'),
              ($1, 'Transporte', 'expense')
       ON CONFLICT (user_id, name, type) DO NOTHING`,
      [user.id],
    )

    const token = signToken(user)
    res.status(201).json({ data: { token, user } })
  } catch (error) {
    next(error)
  }
})

routes.post('/auth/login', async (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json(invalidResponse(parsed.error.issues))
    return
  }

  try {
    const { email, password } = parsed.data
    const { rows } = await pool.query<{
      id: number
      full_name: string
      email: string
      password_hash: string | null
    }>(
      'SELECT id, full_name, email, password_hash FROM users WHERE LOWER(email) = $1',
      [email],
    )

    const record = rows[0]
    if (!record || !verifyPassword(password, record.password_hash)) {
      res.status(401).json({ error: { message: 'Correo o contraseña incorrectos' } })
      return
    }

    const user = { id: record.id, full_name: record.full_name, email: record.email }
    const token = signToken(user)
    res.json({ data: { token, user } })
  } catch (error) {
    next(error)
  }
})

routes.get('/auth/me', async (req, res, next) => {
  const token = extractBearerToken(req)
  if (!token) {
    res.status(401).json({ error: { message: 'Sesión no iniciada' } })
    return
  }

  const payload = verifyToken(token)
  if (!payload) {
    res.status(401).json({ error: { message: 'Token inválido o expirado' } })
    return
  }

  try {
    const { rows } = await pool.query<{ id: number; full_name: string; email: string }>(
      'SELECT id, full_name, email FROM users WHERE id = $1',
      [payload.sub],
    )
    const user = rows[0]
    if (!user) {
      res.status(401).json({ error: { message: 'Usuario no encontrado' } })
      return
    }
    res.json({ data: user })
  } catch (error) {
    next(error)
  }
})

routes.get('/users', async (_req, res) => {
  const { rows } = await pool.query('SELECT id, full_name, email FROM users ORDER BY id ASC')
  res.json({ data: rows })
})

routes.get('/categories', async (req, res) => {
  const userId = resolveUserId(req)
  const { rows } = await pool.query(
    'SELECT id, user_id, name, type FROM categories WHERE user_id = $1 ORDER BY type ASC, name ASC',
    [userId],
  )
  res.json({ data: rows })
})

routes.post('/categories', async (req, res, next) => {
  const parsed = categorySchema.safeParse({ ...req.body, user_id: resolveUserId(req) })
  if (!parsed.success) {
    res.status(400).json(invalidResponse(parsed.error.issues))
    return
  }
  try {
    const { user_id, name, type } = parsed.data
    const { rows } = await pool.query(
      'INSERT INTO categories (user_id, name, type) VALUES ($1, $2, $3) RETURNING id, user_id, name, type',
      [user_id, name, type],
    )
    res.status(201).json({ data: rows[0] })
  } catch (error) {
    next(error)
  }
})

routes.delete('/categories/:id', async (req, res, next) => {
  const userId = resolveUserId(req)
  const id = parseIdParam(req.params.id)
  if (!id) {
    res.status(400).json({ error: { message: 'Identificador inválido' } })
    return
  }
  try {
    const result = await pool.query('DELETE FROM categories WHERE id = $1 AND user_id = $2', [id, userId])
    if (result.rowCount === 0) {
      res.status(404).json({ error: { message: 'Categoría no encontrada para este usuario' } })
      return
    }
    res.status(204).send()
  } catch (error) {
    next(error)
  }
})

routes.get('/transactions', async (req, res) => {
  const userId = resolveUserId(req)
  const parsedFilters = transactionFilterSchema.safeParse({
    category_id: optQuery(req.query.category_id),
    type: optQuery(req.query.type),
    from: optQuery(req.query.from),
    to: optQuery(req.query.to),
  })
  if (!parsedFilters.success) {
    res.status(400).json(invalidResponse(parsedFilters.error.issues))
    return
  }

  const {
    category_id = null,
    type = null,
    from = null,
    to = null,
  } = parsedFilters.data

  const { rows } = await pool.query(
    `SELECT
       t.id,
       t.user_id,
       t.category_id,
       c.name AS category_name,
       t.type,
       ROUND(t.amount, 2)::float AS amount,
       t.description,
       t.occurred_on::text AS occurred_on
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE t.user_id = $1
       AND ($2::int IS NULL OR t.category_id = $2)
       AND ($3::text IS NULL OR t.type = $3)
       AND ($4::date IS NULL OR t.occurred_on >= $4::date)
       AND ($5::date IS NULL OR t.occurred_on <= $5::date)
     ORDER BY t.occurred_on DESC, t.id DESC`,
    [userId, category_id, type, from, to],
  )
  res.json({ data: rows })
})

routes.post('/transactions', async (req, res, next) => {
  const parsed = transactionSchema.safeParse({ ...req.body, user_id: resolveUserId(req) })
  if (!parsed.success) {
    res.status(400).json(invalidResponse(parsed.error.issues))
    return
  }
  try {
    const { user_id, category_id, type, amount, description, occurred_on } = parsed.data
    const catCheck = await pool.query(
      'SELECT id, type, name FROM categories WHERE id = $1 AND user_id = $2',
      [category_id, user_id],
    )
    if (catCheck.rowCount === 0) {
      res.status(400).json({ error: { message: 'La categoría seleccionada no pertenece a este usuario' } })
      return
    }
    if (catCheck.rows[0].type !== type) {
      res.status(400).json({ error: { message: 'El tipo de movimiento no coincide con el tipo de la categoría' } })
      return
    }

    const { rows } = await pool.query(
      `INSERT INTO transactions (user_id, category_id, type, amount, description, occurred_on)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, user_id, category_id, type, ROUND(amount, 2)::float AS amount, description, occurred_on::text AS occurred_on`,
      [user_id, category_id, type, amount, description, occurred_on],
    )
    res.status(201).json({
      data: {
        ...rows[0],
        category_name: catCheck.rows[0].name,
      },
    })
  } catch (error) {
    next(error)
  }
})

routes.delete('/transactions/:id', async (req, res) => {
  const userId = resolveUserId(req)
  const id = parseIdParam(req.params.id)
  if (!id) {
    res.status(400).json({ error: { message: 'Identificador inválido' } })
    return
  }
  const result = await pool.query('DELETE FROM transactions WHERE id = $1 AND user_id = $2', [id, userId])
  if (result.rowCount === 0) {
    res.status(404).json({ error: { message: 'Movimiento no encontrado para este usuario' } })
    return
  }
  res.status(204).send()
})

routes.get('/budgets', async (req, res) => {
  const userId = resolveUserId(req)
  const month = resolveMonth(req.query.month)

  const { rows } = await pool.query(
    `SELECT
       b.id,
       b.user_id,
       b.category_id,
       c.name AS category_name,
       b.month,
       ROUND(b.limit_amount, 2)::float AS limit_amount,
       COALESCE(ROUND(SUM(t.amount), 2), 0)::float AS spent_amount,
       ROUND(b.limit_amount - COALESCE(SUM(t.amount), 0), 2)::float AS remaining_amount
     FROM budgets b
     JOIN categories c ON c.id = b.category_id
     LEFT JOIN transactions t
       ON t.category_id = b.category_id
      AND t.user_id = b.user_id
      AND t.type = 'expense'
      AND TO_CHAR(t.occurred_on, 'YYYY-MM') = b.month
     WHERE b.user_id = $1 AND b.month = $2
     GROUP BY b.id, b.user_id, b.category_id, c.name, b.month, b.limit_amount
     ORDER BY c.name ASC`,
    [userId, month],
  )
  res.json({ data: rows })
})

routes.post('/budgets', async (req, res, next) => {
  const parsed = budgetSchema.safeParse({ ...req.body, user_id: resolveUserId(req) })
  if (!parsed.success) {
    res.status(400).json(invalidResponse(parsed.error.issues))
    return
  }
  try {
    const { user_id, category_id, month, limit_amount } = parsed.data
    const catCheck = await pool.query(
      'SELECT id, name, type FROM categories WHERE id = $1 AND user_id = $2',
      [category_id, user_id],
    )
    if (catCheck.rowCount === 0) {
      res.status(400).json({ error: { message: 'La categoría no pertenece a este usuario' } })
      return
    }
    if (catCheck.rows[0].type !== 'expense') {
      res.status(400).json({ error: { message: 'Solo se pueden asignar presupuestos a categorías de gasto' } })
      return
    }

    const { rows } = await pool.query(
      `INSERT INTO budgets (user_id, category_id, month, limit_amount, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (user_id, category_id, month)
       DO UPDATE SET limit_amount = EXCLUDED.limit_amount, updated_at = NOW()
       RETURNING id, user_id, category_id, month, ROUND(limit_amount, 2)::float AS limit_amount`,
      [user_id, category_id, month, limit_amount],
    )
    res.status(200).json({
      data: {
        ...rows[0],
        category_name: catCheck.rows[0].name,
        spent_amount: 0,
        remaining_amount: rows[0].limit_amount,
      },
    })
  } catch (error) {
    next(error)
  }
})

routes.delete('/budgets/:id', async (req, res) => {
  const userId = resolveUserId(req)
  const id = parseIdParam(req.params.id)
  if (!id) {
    res.status(400).json({ error: { message: 'Identificador inválido' } })
    return
  }
  const result = await pool.query('DELETE FROM budgets WHERE id = $1 AND user_id = $2', [id, userId])
  if (result.rowCount === 0) {
    res.status(404).json({ error: { message: 'Presupuesto no encontrado para este usuario' } })
    return
  }
  res.status(204).send()
})

routes.get('/reports/monthly', async (req, res) => {
  const userId = resolveUserId(req)
  const month = resolveMonth(req.query.month)

  const [totalsResult, budgetsResult] = await Promise.all([
    pool.query(
      `SELECT
         COALESCE(ROUND(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 2), 0)::float AS total_income,
         COALESCE(ROUND(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 2), 0)::float AS total_expense,
         COALESCE(ROUND(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 2), 0)::float AS balance
       FROM transactions
       WHERE user_id = $1 AND TO_CHAR(occurred_on, 'YYYY-MM') = $2`,
      [userId, month],
    ),
    pool.query(
      `SELECT
         b.id,
         b.user_id,
         b.category_id,
         c.name AS category_name,
         b.month,
         ROUND(b.limit_amount, 2)::float AS limit_amount,
         COALESCE(ROUND(SUM(t.amount), 2), 0)::float AS spent_amount,
         ROUND(b.limit_amount - COALESCE(SUM(t.amount), 0), 2)::float AS remaining_amount
       FROM budgets b
       JOIN categories c ON c.id = b.category_id
       LEFT JOIN transactions t
         ON t.category_id = b.category_id
        AND t.user_id = b.user_id
        AND t.type = 'expense'
        AND TO_CHAR(t.occurred_on, 'YYYY-MM') = b.month
       WHERE b.user_id = $1 AND b.month = $2
       GROUP BY b.id, b.user_id, b.category_id, c.name, b.month, b.limit_amount
       ORDER BY c.name ASC`,
      [userId, month],
    ),
  ])

  res.json({
    data: {
      month,
      user_id: userId,
      total_income: totalsResult.rows[0].total_income,
      total_expense: totalsResult.rows[0].total_expense,
      balance: totalsResult.rows[0].balance,
      budgets: budgetsResult.rows,
    },
  })
})