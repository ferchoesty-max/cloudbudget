import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { pool } from '../db.js'
import { hashPassword } from '../auth.js'

try {
  const sql = await readFile(new URL('../../../../database/seeds/001_seed.sql', import.meta.url), 'utf8')
  await pool.query(sql)

  const demoPasswordHash = hashPassword('CloudBudget2026!')
  await pool.query(
    'UPDATE users SET password_hash = $1 WHERE password_hash IS NULL',
    [demoPasswordHash],
  )

  console.log('Datos semilla y credenciales demo de CloudBudget cargados correctamente')
} catch (error) {
  console.error('Error cargando datos semilla:', error)
  process.exitCode = 1
} finally {
  await pool.end()
}