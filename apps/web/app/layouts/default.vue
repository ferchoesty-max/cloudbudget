<script setup lang="ts">
const route = useRoute()
const store = useBudgetStore()

const navigation = [
  { to: '/', title: 'Dashboard', key: 'home' },
  { to: '/transactions', title: 'Movimientos', key: 'transactions' },
  { to: '/categories', title: 'Categorías', key: 'categories' },
  { to: '/budgets', title: 'Presupuestos', key: 'budgets' },
] as const

const activeUser = computed(() =>
  store.users.find((u) => u.id === store.activeUserId) ?? null,
)

const activeUserName = computed(() =>
  activeUser.value?.full_name ?? 'Daniel Tolentino',
)

const userInitials = computed(() => {
  const parts = activeUserName.value.trim().split(/\s+/)
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'CB'
})

onMounted(() => {
  store.loadUsers()
})

async function onUserChange() {
  await store.refreshAll()
  if (route.path === '/' || route.path === '/budgets') {
    try {
      await store.loadMonthlyReport()
    } catch {
      // Mantiene compatibilidad si el reporte mensual aún no está disponible
    }
  }
}
</script>

<template>
  <div class="min-h-screen bg-[#F7F7FC] text-[#343434] lg:flex">
    <!-- Sidebar Desktop estilo iBank -->
    <aside class="hidden bg-gradient-to-b from-[#3629B7] to-[#281C9D] p-6 text-white lg:flex lg:min-h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:justify-between">
      <div>
        <NuxtLink to="/" class="mb-8 flex items-center gap-3.5 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <span class="grid h-11 w-11 place-items-center rounded-[14px] bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-xs">
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 7.5A2.5 2.5 0 0 1 5.5 5h12A2.5 2.5 0 0 1 20 7.5v1.5H5.5A2.5 2.5 0 0 0 3 11.5v-4Z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 9.5A2.5 2.5 0 0 1 5.5 7H19a2 2 0 0 1 2 2v8.5A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-8Z" />
              <circle cx="16.5" cy="13.5" r="1.25" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span>
            <strong class="block text-xl font-bold tracking-tight text-white">
              CloudBudget
            </strong>
            <small class="text-xs font-normal text-white/75">
              Finanzas personales · Nube
            </small>
          </span>
        </NuxtLink>

        <!-- Selector de usuario activo -->
        <div class="mb-7 rounded-[20px] border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
          <div class="mb-3 flex items-center gap-3">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-[#3629B7] shadow-sm">
              {{ userInitials }}
            </span>
            <div class="min-w-0">
              <p class="text-[11px] font-medium uppercase tracking-wider text-white/70">
                Usuario activo
              </p>
              <p class="truncate text-sm font-semibold text-white">
                {{ activeUserName }}
              </p>
            </div>
          </div>
          <label class="sr-only" for="desktop-user-select">Seleccionar usuario activo</label>
          <select
            id="desktop-user-select"
            v-model.number="store.activeUserId"
            class="w-full rounded-[12px] border border-white/25 bg-[#281C9D] px-3 py-2 text-xs font-medium text-white outline-none transition focus:border-white"
            @change="onUserChange"
          >
            <option v-for="u in store.users" :key="u.id" :value="u.id">
              {{ u.full_name }}
            </option>
            <option v-if="store.users.length === 0" :value="1">
              Daniel Tolentino (Demo)
            </option>
          </select>
        </div>

        <nav class="flex flex-col gap-1.5" aria-label="Navegación principal">
          <NuxtLink
            v-for="item in navigation"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-3 rounded-[16px] px-4 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            :class="route.path === item.to
              ? 'bg-white text-[#3629B7] shadow-[0_8px_24px_rgba(0,0,0,0.16)]'
              : 'text-white/80 hover:bg-white/12 hover:text-white'"
          >
            <svg v-if="item.key === 'home'" class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z" />
            </svg>
            <svg v-else-if="item.key === 'transactions'" class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M7 16V4m0 0-3 3m3-3 3 3M17 8v12m0 0-3-3m3 3 3-3" />
            </svg>
            <svg v-else-if="item.key === 'categories'" class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 0 1 2-2h4.5a2 2 0 0 1 1.414.586l7.5 7.5a2 2 0 0 1 0 2.828l-4.5 4.5a2 2 0 0 1-2.828 0l-7.5-7.5A2 2 0 0 1 4 10.5V6Z" />
              <circle cx="8.5" cy="8.5" r="1.25" fill="currentColor" stroke="none" />
            </svg>
            <svg v-else class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v18M16.5 7.5a4.5 4.5 0 0 0-9 0c0 2.485 2 3.5 4.5 4.25S16.5 13.5 16.5 16a4.5 4.5 0 0 1-9 0" />
            </svg>
            <span>{{ item.title }}</span>
          </NuxtLink>
        </nav>
      </div>

      <div class="rounded-[18px] border border-white/15 bg-white/10 p-4 text-xs leading-relaxed text-white/80">
        <p class="font-semibold text-white">
          Proyecto 09 · DICIS UG
        </p>
        <p class="mt-1">
          Nuxt 4 + Pinia + Express 5 + PostgreSQL (NUMERIC 12,2).
        </p>
      </div>
    </aside>

    <!-- Contenido principal -->
    <main class="min-w-0 flex-1 pb-24 lg:pb-8">
      <!-- Top Header estilo iBank -->
      <header class="sticky top-0 z-20 border-b border-[#F2F1F9] bg-white/95 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
        <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="grid h-10 w-10 place-items-center rounded-full bg-[#3629B7] text-xs font-bold text-white lg:hidden">
              {{ userInitials }}
            </span>
            <div>
              <p class="text-xs font-semibold text-[#3629B7]">
                Hola, {{ activeUserName }}
              </p>
              <p class="text-xs text-[#6E6E80] sm:text-sm">
                Control financiero mensual sincronizado en PostgreSQL
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <!-- Selector de usuario rápido en móvil/tablet -->
            <label class="sr-only" for="mobile-user-select">Usuario activo</label>
            <select
              id="mobile-user-select"
              v-model.number="store.activeUserId"
              class="rounded-[12px] border border-[#E0E0E0] bg-[#F2F1F9] px-2.5 py-1.5 text-xs font-semibold text-[#3629B7] outline-none focus:border-[#3629B7] lg:hidden"
              @change="onUserChange"
            >
              <option v-for="u in store.users" :key="u.id" :value="u.id">
                {{ u.full_name }}
              </option>
              <option v-if="store.users.length === 0" :value="1">
                Daniel Tolentino (Demo)
              </option>
            </select>

            <label class="inline-flex items-center gap-2 rounded-[14px] bg-[#F2F1F9] px-3 py-1.5 text-xs font-semibold text-[#3629B7]">
              <span class="hidden sm:inline">Mes activo:</span>
              <input
                v-model="store.selectedMonth"
                type="month"
                class="bg-transparent font-semibold text-[#281C9D] outline-none"
                @change="onUserChange"
              >
            </label>

            <span class="inline-flex items-center gap-1.5 rounded-full bg-[#ECFBF7] px-3 py-1.5 text-xs font-semibold text-[#0F8F74]">
              <span class="h-2 w-2 rounded-full bg-[#52D5BA]" aria-hidden="true" />
              En línea
            </span>
          </div>
        </div>
      </header>

      <div class="mx-auto max-w-6xl p-4 sm:p-6 md:p-8">
        <slot />
      </div>
    </main>

    <!-- Tab Bar móvil fija inspirada en Home / Tab Bar de Figma -->
    <nav
      class="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[#F2F1F9] bg-white px-2 py-2.5 shadow-[0_-5px_30px_rgba(54,41,183,0.08)] lg:hidden"
      aria-label="Navegación inferior móvil"
    >
      <NuxtLink
        v-for="item in navigation"
        :key="item.to"
        :to="item.to"
        class="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition"
        :class="route.path === item.to ? 'bg-[#3629B7] text-white shadow-sm' : 'text-[#6E6E80] hover:text-[#3629B7]'"
      >
        <svg v-if="item.key === 'home'" class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z" />
        </svg>
        <svg v-else-if="item.key === 'transactions'" class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M7 16V4m0 0-3 3m3-3 3 3M17 8v12m0 0-3-3m3 3 3-3" />
        </svg>
        <svg v-else-if="item.key === 'categories'" class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 0 1 2-2h4.5a2 2 0 0 1 1.414.586l7.5 7.5a2 2 0 0 1 0 2.828l-4.5 4.5a2 2 0 0 1-2.828 0l-7.5-7.5A2 2 0 0 1 4 10.5V6Z" />
          <circle cx="8.5" cy="8.5" r="1.25" fill="currentColor" stroke="none" />
        </svg>
        <svg v-else class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v18M16.5 7.5a4.5 4.5 0 0 0-9 0c0 2.485 2 3.5 4.5 4.25S16.5 13.5 16.5 16a4.5 4.5 0 0 1-9 0" />
        </svg>
        <span :class="route.path === item.to ? 'inline' : 'hidden sm:inline'">{{ item.title }}</span>
      </NuxtLink>
    </nav>
  </div>
</template>
