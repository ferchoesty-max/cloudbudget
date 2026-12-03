<template>
  <div class="min-h-screen bg-gradient-to-br from-[#3629B7] via-[#2F23A8] to-[#281C9D] text-white lg:grid lg:grid-cols-[1.05fr_1fr]">
    <!-- Panel izquierdo de marca (Desktop) -->
    <section class="hidden flex-col justify-between p-10 xl:p-14 lg:flex">
      <div class="flex items-center gap-3.5">
        <span class="grid h-12 w-12 place-items-center rounded-[16px] bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-xs">
          <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 7.5A2.5 2.5 0 0 1 5.5 5h12A2.5 2.5 0 0 1 20 7.5v1.5H5.5A2.5 2.5 0 0 0 3 11.5v-4Z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 9.5A2.5 2.5 0 0 1 5.5 7H19a2 2 0 0 1 2 2v8.5A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-8Z" />
            <circle cx="16.5" cy="13.5" r="1.25" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <div>
          <strong class="block text-2xl font-bold tracking-tight text-white">CloudBudget</strong>
          <span class="text-xs text-white/75">Finanzas personales en la nube</span>
        </div>
      </div>

      <div class="max-w-md space-y-6">
        <span class="inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1.5 text-xs font-semibold text-[#52D5BA] ring-1 ring-white/20">
          <span class="h-2 w-2 rounded-full bg-[#52D5BA]" aria-hidden="true" />
          Sincronizado con PostgreSQL · Render + Netlify
        </span>

        <h1 class="text-4xl font-bold leading-tight tracking-tight text-white">
          Controla tus ingresos, gastos y presupuestos en un solo lugar.
        </h1>

        <p class="text-sm leading-relaxed text-white/80">
          Cada cuenta tiene sus propias categorías, movimientos con precisión decimal <code class="rounded bg-white/15 px-1.5 py-0.5 text-xs">NUMERIC(12,2)</code> y semáforo mensual de presupuestos.
        </p>

        <!-- Vista previa decorativa estilo iBank Card -->
        <div class="relative overflow-hidden rounded-[22px] border border-white/20 bg-white/10 p-5 backdrop-blur-xs">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-[11px] uppercase tracking-wider text-white/70">Sesión protegida</p>
              <p class="mt-1 text-lg font-bold text-white">JWT HS256 + scrypt</p>
            </div>
            <span class="grid h-10 w-10 place-items-center rounded-[14px] bg-[#52D5BA] text-[#0E594A]">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 3 4.5 6v6c0 4.65 3.2 8.9 7.5 10 4.3-1.1 7.5-5.35 7.5-10V6L12 3Z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="m9.5 12 1.75 1.75L15 10" />
              </svg>
            </span>
          </div>
          <div class="mt-4 flex flex-wrap gap-2 text-xs text-white/85">
            <span class="rounded-full bg-white/15 px-3 py-1">Aislamiento por usuario</span>
            <span class="rounded-full bg-white/15 px-3 py-1">Exportación CSV</span>
          </div>
        </div>
      </div>

      <p class="text-xs text-white/65">
        Proyecto 09 · Cómputo en la Nube · Universidad de Guanajuato (DICIS)
      </p>
    </section>

    <!-- Header móvil compacto estilo Figma -->
    <header class="px-6 pt-8 pb-6 lg:hidden">
      <div class="flex items-center gap-3">
        <span class="grid h-10 w-10 place-items-center rounded-[14px] bg-white/15 text-white ring-1 ring-white/25">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 7.5A2.5 2.5 0 0 1 5.5 5h12A2.5 2.5 0 0 1 20 7.5v1.5H5.5A2.5 2.5 0 0 0 3 11.5v-4Z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 9.5A2.5 2.5 0 0 1 5.5 7H19a2 2 0 0 1 2 2v8.5A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-8Z" />
          </svg>
        </span>
        <div>
          <strong class="block text-lg font-bold text-white">CloudBudget</strong>
          <small class="text-xs text-white/75">Acceso seguro a tu cartera</small>
        </div>
      </div>
    </header>

    <!-- Panel derecho / hoja blanca curva estilo Figma -->
    <main class="flex min-h-[calc(100vh-98px)] items-start justify-center rounded-t-[30px] bg-white px-5 py-8 text-[#343434] shadow-[0_-8px_36px_rgba(0,0,0,0.12)] sm:px-8 lg:min-h-screen lg:items-center lg:rounded-none lg:bg-[#F7F7FC] lg:p-10 lg:shadow-none">
      <div class="w-full max-w-md lg:rounded-[30px] lg:border lg:border-[#F2F1F9] lg:bg-white lg:p-8 lg:shadow-[0_4px_30px_rgba(54,41,183,0.07)]">
        <slot />
      </div>
    </main>
  </div>
</template>
