<script setup lang="ts">
interface Props {
  userName: string
  userId: number
  month: string
  balance: number
  totalIncome: number
  totalExpense: number
}

const props = defineProps<Props>()

const cardTail = computed(() => String(props.userId || 1).padStart(4, '0'))
</script>

<template>
  <div class="relative pb-5">
    <!-- Capas apiladas estilo Card Bank / Multi de Figma -->
    <div
      class="pointer-events-none absolute inset-x-10 bottom-0 h-14 rounded-[18px] bg-[#5655B9] shadow-[0_4px_30px_rgba(54,41,183,0.12)]"
      aria-hidden="true"
    />
    <div
      class="pointer-events-none absolute inset-x-5 bottom-2.5 h-16 rounded-[18px] bg-[#FF4267] shadow-[0_4px_30px_rgba(255,66,103,0.18)]"
      aria-hidden="true"
    />

    <!-- Tarjeta frontal principal -->
    <div class="relative overflow-hidden rounded-[22px] bg-[#1E1671] p-6 text-white shadow-[0_14px_36px_rgba(40,28,157,0.28)]">
      <!-- Formas geométricas azules inspiradas en Card Bank / 1 -->
      <svg
        class="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 360 220"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M205,-25 C275,20 278,135 215,245 L380,245 L380,-25 Z"
          fill="#0890FE"
        />
        <circle cx="315" cy="48" r="88" fill="#4CB5FF" fill-opacity="0.7" />
        <circle cx="48" cy="212" r="92" fill="#281C9D" fill-opacity="0.65" />
      </svg>

      <div class="relative z-10 flex h-full flex-col justify-between gap-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[11px] font-medium uppercase tracking-widest text-white/75">
              Cuenta CloudBudget
            </p>
            <h2 class="mt-0.5 text-xl font-semibold tracking-tight text-white">
              {{ userName }}
            </h2>
          </div>
          <span class="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            {{ month }}
          </span>
        </div>

        <div class="space-y-1">
          <p class="text-xs font-medium text-white/80">
            Cartera mensual · PostgreSQL
          </p>
          <p class="flex items-center gap-3 font-mono text-sm tracking-widest text-white/90">
            <span>4756</span>
            <span class="inline-flex gap-1" aria-hidden="true">
              <span class="h-1.5 w-1.5 rounded-full bg-white/70" />
              <span class="h-1.5 w-1.5 rounded-full bg-white/70" />
              <span class="h-1.5 w-1.5 rounded-full bg-white/70" />
              <span class="h-1.5 w-1.5 rounded-full bg-white/70" />
            </span>
            <span>{{ cardTail }}</span>
          </p>
        </div>

        <div class="flex flex-wrap items-end justify-between gap-3 pt-1">
          <div>
            <p class="text-[11px] font-medium uppercase tracking-wider text-white/75">
              Saldo disponible
            </p>
            <p class="amount-num mt-0.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {{ formatCurrency(balance) }}
            </p>
          </div>
          <div class="text-right">
            <p class="text-xs font-semibold tracking-wider text-white">
              CLOUD · MXN
            </p>
            <p class="amount-num mt-0.5 text-[11px] text-white/80">
              +{{ formatCurrency(totalIncome) }} / -{{ formatCurrency(totalExpense) }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
