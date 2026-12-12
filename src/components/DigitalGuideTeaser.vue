<script setup>
import { guideChapters, guideTotalLabel } from '@/data/guideChapters'
</script>

<template>
  <section class="border-b border-ink-900/10 bg-miwhite-50 py-16 md:py-20" aria-labelledby="digital-guide-title">
    <div class="container-museum grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-16">
      <RouterLink
        to="/guide"
        class="group relative mx-auto block w-full max-w-[360px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400 focus-visible:ring-offset-4 focus-visible:ring-offset-miwhite-50"
        aria-label="进入数字人讲解：跟着小粤慢慢看展"
      >
        <div class="border border-ink-900/10 bg-miwhite-100 p-2 shadow-lift">
          <div class="relative aspect-square overflow-hidden bg-miwhite-200">
            <img
              src="/images/digital-guide-poster.jpg"
              alt="数字讲解员小粤，戴醒狮帽的 Q 版角色"
              width="720"
              height="720"
              class="h-full w-full object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.025]"
              loading="lazy"
            />
            <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-daiqing-950/45 via-transparent to-transparent" aria-hidden="true"></div>
            <span class="absolute left-4 top-4 border border-ink-900/10 bg-miwhite-50/85 px-2.5 py-1.5 text-[9px] tracking-[0.14em] text-ink-700 backdrop-blur-sm">
              数字讲解员 · 小粤
            </span>
            <span class="absolute inset-0 grid place-items-center">
              <span class="grid h-14 w-14 place-items-center rounded-full border border-miwhite-50/60 bg-daiqing-950/45 text-miwhite-50 backdrop-blur-sm transition-all duration-500 group-hover:scale-105 group-hover:bg-daiqing-950/60">
                <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden="true">
                  <path d="M2 1.8 12 8 2 14.2V1.8Z" fill="currentColor" />
                </svg>
              </span>
            </span>
            <span class="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-miwhite-100">
              <span class="font-serif text-[15px] tracking-[0.08em]">跟着小粤看展</span>
              <span class="text-[9px] tracking-[0.16em]">05s LOOP</span>
            </span>
          </div>
        </div>
        <span class="absolute -bottom-3 left-4 border border-zheshi-500/20 bg-zheshi-600 px-3 py-1.5 text-[9px] tracking-[0.16em] text-miwhite-50">
          数字人讲解 · 演示版
        </span>
      </RouterLink>

      <div v-reveal>
        <p class="eyebrow">Digital Guide · 数字讲解</p>
        <h2 id="digital-guide-title" class="mt-4 font-serif text-[28px] leading-[1.5] tracking-widecn text-ink-900 md:text-[36px]">
          让一位小讲解员，先带你走一遍
        </h2>
        <p class="mt-4 max-w-xl text-[14px] leading-[2.05] text-ink-500 md:text-[15px]">
          四节短讲，从展馆总览到粤绣、枫溪通花瓷与醒狮。画面循环，声音可暂停；听完再回到展品里看细节。
        </p>

        <ol class="mt-7 grid gap-x-8 gap-y-0 border-t border-ink-900/10 sm:grid-cols-2">
          <li v-for="chapter in guideChapters" :key="chapter.id" class="border-b border-ink-900/10 py-3.5">
            <RouterLink to="/guide" class="group flex items-baseline gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400">
              <span class="font-serif text-[10px] text-zheshi-600">{{ chapter.no }}</span>
              <span class="min-w-0 flex-1 truncate font-serif text-[14px] tracking-[0.05em] text-ink-800 transition-colors group-hover:text-zheshi-600">
                {{ chapter.title }}
              </span>
              <span class="text-[9px] tabular-nums tracking-[0.08em] text-ink-500">{{ chapter.duration }}</span>
            </RouterLink>
          </li>
        </ol>

        <div class="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <RouterLink to="/guide" class="silk-button">
            开始数字讲解
            <span aria-hidden="true">→</span>
          </RouterLink>
          <span class="text-[10px] tracking-[0.1em] text-ink-500">{{ guideTotalLabel }} · 可分段播放</span>
        </div>
      </div>
    </div>
  </section>
</template>
