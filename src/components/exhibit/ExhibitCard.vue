<script setup>
import ExhibitImage from '@/components/exhibit/ExhibitImage.vue'

defineProps({
  exhibit: { type: Object, required: true },
  delay: { type: Number, default: 0 },
})
</script>

<template>
  <RouterLink
    :to="`/exhibits/${exhibit.slug}`"
    class="group block rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-500 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
    :aria-label="`查看展品：${exhibit.name}`"
  >
    <!-- 白底卡片：图在上、文字居中，仿官网图集卡片 -->
    <article class="ih-card h-full overflow-hidden group-hover:-translate-y-1.5">
      <div class="relative">
        <ExhibitImage :src="exhibit.cover" :alt="exhibit.coverAlt" :label="exhibit.name" ratio="4/5" zoom />
        <span
          class="pointer-events-none absolute left-0 top-3 bg-ihred-500 px-2.5 py-1 font-serif text-[11px] leading-none tracking-[0.1em] text-white"
          aria-hidden="true"
        >
          {{ exhibit.no }}
        </span>
      </div>

      <div class="px-5 pb-5 pt-4 text-center">
        <p class="text-[11px] tracking-[0.18em] text-ihred-600">
          {{ exhibit.category }}
          <span class="mx-1 text-ink-900/20" aria-hidden="true">·</span>
          {{ exhibit.region }}
        </p>

        <h3
          class="mt-2 font-serif text-[21px] leading-[1.35] tracking-[0.1em] text-ink-900 transition-colors duration-300 group-hover:text-ihred-600"
        >
          {{ exhibit.name }}
        </h3>
        <p class="mt-1 text-[11px] tracking-[0.06em] text-ink-500">{{ exhibit.alias }}</p>

        <p class="mt-3 line-clamp-2 text-[12.5px] leading-[1.85] text-ink-500">
          {{ exhibit.intro }}
        </p>

        <div class="mt-4 flex items-center justify-center gap-2 text-[11px] tracking-[0.14em] text-ink-500">
          <span>{{ exhibit.level }}</span>
          <span class="h-3 w-px bg-ink-900/15" aria-hidden="true"></span>
          <span class="inline-flex items-center gap-1 text-ihred-600">
            细观
            <svg
              width="14"
              height="8"
              viewBox="0 0 14 8"
              fill="none"
              class="transition-transform duration-500 ease-soft group-hover:translate-x-1"
              aria-hidden="true"
            >
              <path d="M0 4h12.5M9.5 1l3 3-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  </RouterLink>
</template>
