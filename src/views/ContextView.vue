<script setup>
import { computed, ref } from 'vue'
import { exhibits } from '@/data/exhibits'
import { timeline, timelineTracks } from '@/data/timeline'
import { regions } from '@/data/regions'
import { inheritors } from '@/data/inheritors'
import SectionTitle from '@/components/layout/SectionTitle.vue'

const activeTrack = ref('全部')

const filteredTimeline = computed(() =>
  activeTrack.value === '全部'
    ? timeline
    : timeline.filter((item) => item.track === activeTrack.value)
)

const countOfTrack = (track) =>
  track === '全部' ? timeline.length : timeline.filter((item) => item.track === track).length

// 年份与轴上短标签相同时不重复显示
const showSubYear = (item) => item.year.replace(/\s/g, '') !== item.yearLabel.replace(/\s/g, '')

const nameBySlug = new Map(exhibits.map((item) => [item.slug, item.name]))
const nameOf = (slug) => nameBySlug.get(slug) || slug
const exhibitOf = (slug) => exhibits.find((item) => item.slug === slug)

const regionExhibits = (region) =>
  region.slugs.map((slug) => exhibitOf(slug)).filter(Boolean)

const headerStats = [
  { value: String(timeline.length), label: '个时间节点' },
  { value: String(regions.length), label: '个文化区' },
  { value: String(inheritors.length), label: '位传承人' },
]
</script>

<template>
  <div class="ih-paper min-h-screen pb-24">
    <!-- 页头：深色影像底，沿用清单页的版式 -->
    <section class="relative overflow-hidden bg-daiqing-950" aria-label="展陈脉络">
      <img
        src="/images/duanyan.webp"
        alt=""
        aria-hidden="true"
        class="absolute inset-0 h-full w-full object-cover object-center [filter:saturate(0.35)_brightness(0.55)]"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/55" aria-hidden="true"></div>
      <div class="relative z-10 container-museum flex min-h-[300px] flex-col justify-end pb-10 pt-28 md:min-h-[380px] lg:pt-36">
        <nav class="text-[12px] tracking-[0.06em] text-white/80" aria-label="面包屑">
          <RouterLink to="/" class="transition-colors hover:text-white">首页</RouterLink>
          <span class="mx-1.5 text-white/40" aria-hidden="true">›</span>
          <span>展陈脉络</span>
        </nav>
        <h1 class="mt-4 font-serif text-[30px] tracking-[0.16em] text-white md:text-[40px]">展陈脉络</h1>
        <p class="mt-4 max-w-2xl text-[13px] leading-[2] text-white/75">
          三条线索串起唐代至今的手艺源流，四个文化区收纳四十六件展品，十四位传承人标记技艺的当下。
        </p>
        <dl class="mt-7 flex flex-wrap gap-x-10 gap-y-3">
          <div v-for="item in headerStats" :key="item.label" class="flex items-baseline gap-2">
            <dt class="font-serif text-[24px] leading-none text-white">{{ item.value }}</dt>
            <dd class="text-[11px] tracking-[0.12em] text-white/60">{{ item.label }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <div class="container-museum">
      <!-- 时间轴 -->
      <section id="timeline" class="scroll-mt-28 pt-16 md:pt-20" aria-labelledby="timeline-title">
        <SectionTitle
          title-id="timeline-title"
          eyebrow="Timeline · 时间轴"
          title="从唐代端溪，到二〇二六"
          desc="二十余个节点，分技艺源流、制度与保护、对外交流三条线索。年代用「唐」「明万历」「1950 年代」标注，不强行落到具体年份。"
        />

        <!-- 线索筛选 -->
        <div class="mt-9 flex flex-wrap items-center gap-1" role="group" aria-label="按线索筛选时间节点">
          <button
            v-for="track in timelineTracks"
            :key="track"
            type="button"
            class="relative px-3.5 py-2 text-[13px] tracking-[0.1em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
            :class="activeTrack === track ? 'text-ihred-600' : 'text-ink-500 hover:text-ink-900'"
            :aria-pressed="activeTrack === track"
            @click="activeTrack = track"
          >
            {{ track }}
            <span class="ml-1 text-[11px] text-ink-500">{{ countOfTrack(track) }}</span>
            <span
              class="absolute inset-x-3 bottom-0 h-[2px] bg-ihred-500 transition-transform duration-300 ease-soft"
              :class="activeTrack === track ? 'scale-x-100' : 'scale-x-0'"
              aria-hidden="true"
            ></span>
          </button>
          <span class="ml-auto hidden text-[12px] tracking-[0.08em] text-ink-500 lg:block">
            共 {{ filteredTimeline.length }} 条
          </span>
        </div>

        <ol class="mt-10">
          <li
            v-for="item in filteredTimeline"
            :key="`${item.year}-${item.title}`"
            class="grid grid-cols-[5rem_1px_minmax(0,1fr)] gap-x-4 sm:grid-cols-[6.5rem_1px_minmax(0,1fr)] sm:gap-x-6"
          >
            <div class="pb-10 pt-0.5 text-right sm:text-left">
              <p class="font-serif text-[16px] leading-[1.3] text-ihred-600 sm:text-[20px]">{{ item.yearLabel }}</p>
              <p v-if="showSubYear(item)" class="mt-1.5 text-[10px] leading-[1.5] tracking-[0.06em] text-ink-500">{{ item.year }}</p>
            </div>

            <div class="relative bg-ink-900/15" aria-hidden="true">
              <span class="absolute left-1/2 top-1 h-2 w-2 -translate-x-1/2 rotate-45 bg-ihred-500"></span>
            </div>

            <div class="pb-10">
              <p class="text-[10.5px] tracking-[0.18em] text-ink-500">{{ item.track }}</p>
              <h3 class="mt-1.5 font-serif text-[18px] leading-[1.5] tracking-[0.04em] text-ink-900 sm:text-[20px]">
                {{ item.title }}
              </h3>
              <p class="mt-2 max-w-3xl text-justify text-[13.5px] leading-[2] text-ink-700">{{ item.desc }}</p>
              <div v-if="item.relatedSlugs?.length" class="mt-3 flex flex-wrap gap-2">
                <RouterLink
                  v-for="slug in item.relatedSlugs"
                  :key="slug"
                  :to="`/exhibits/${slug}`"
                  class="inline-flex items-center gap-1 border border-ink-900/10 bg-white px-2.5 py-1 text-[11px] tracking-[0.06em] text-ink-500 transition-colors hover:border-ihred-500/40 hover:text-ihred-600"
                >
                  相关展品 · {{ nameOf(slug) }}
                </RouterLink>
              </div>
            </div>
          </li>
        </ol>
      </section>

      <!-- 地域索引 -->
      <section id="regions" class="mt-8 scroll-mt-28 border-t border-ink-900/10 pt-16 md:pt-20" aria-labelledby="regions-title">
        <SectionTitle
          title-id="regions-title"
          eyebrow="Region · 地域索引"
          title="四区，四十六件"
          desc="按广府、潮汕、客家、雷州四个文化区归并。粤绣横跨广府与潮汕，按申报主体归入广府，潮汕区不重复计数。"
        />

        <div class="mt-10 grid gap-5 md:grid-cols-2">
          <article
            v-for="region in regions"
            :key="region.regionName"
            class="ih-card-static p-6 md:p-8"
          >
            <div class="flex items-baseline justify-between gap-4">
              <h3 class="font-serif text-[26px] tracking-[0.12em] text-ink-900">{{ region.regionName }}</h3>
              <span class="text-[11px] tracking-[0.08em] text-ink-500">{{ region.slugs.length }} 件</span>
            </div>
            <p class="mt-2 text-[11px] tracking-[0.1em] text-ihred-600">{{ region.cities.join(' · ') }}</p>
            <p class="mt-3 text-justify text-[13.5px] leading-[2] text-ink-700">{{ region.summary }}</p>

            <div class="mt-5 flex flex-wrap gap-1.5">
              <RouterLink
                v-for="item in regionExhibits(region)"
                :key="item.slug"
                :to="`/exhibits/${item.slug}`"
                class="border border-ink-900/10 px-2.5 py-1 text-[11px] leading-[1.6] tracking-[0.04em] text-ink-700 transition-colors hover:border-ihred-500/45 hover:text-ihred-600"
              >
                {{ item.name }}
              </RouterLink>
            </div>
          </article>
        </div>
      </section>

      <!-- 传承人 -->
      <section id="inheritors" class="mt-16 scroll-mt-28 border-t border-ink-900/10 pt-16 md:mt-20 md:pt-20" aria-labelledby="inheritors-title">
        <SectionTitle
          title-id="inheritors-title"
          eyebrow="Inheritors · 传承人"
          title="十四位，十个门类"
          desc="只收中国非物质文化遗产网、广东省非遗保护中心公开名录可查的传承人。从艺年数未见权威数据的，暂不展示该字段。"
        />

        <div class="mt-10 grid gap-5 md:grid-cols-2">
          <article
            v-for="person in inheritors"
            :key="person.name"
            class="ih-card-static flex flex-col p-6"
          >
            <header class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <div>
                <h3 class="font-serif text-[22px] tracking-[0.12em] text-ink-900">{{ person.name }}</h3>
                <p class="mt-1 text-[11px] tracking-[0.08em] text-ink-500">
                  {{ person.gender }} · {{ person.region }}
                </p>
              </div>
              <p class="text-[12px] tracking-[0.08em] text-ihred-600">{{ person.project }}</p>
            </header>

            <blockquote class="mt-4 border-l-2 border-ihred-500/40 pl-3 font-serif text-[14px] leading-[1.95] text-ink-800">
              {{ person.quote }}
            </blockquote>

            <dl class="mt-auto grid grid-cols-2 gap-x-4 gap-y-2 pt-5 text-[11px] leading-[1.7]">
              <div>
                <dt class="text-ink-500">认定</dt>
                <dd class="mt-0.5 text-ink-700">{{ person.level }}</dd>
              </div>
              <div v-if="person.years">
                <dt class="text-ink-500">从艺</dt>
                <dd class="mt-0.5 text-ink-700">{{ person.years }}</dd>
              </div>
            </dl>

            <RouterLink
              v-if="exhibitOf(person.relatedSlug)"
              :to="`/exhibits/${person.relatedSlug}`"
              class="group mt-5 inline-flex items-center gap-1.5 self-start border-b border-ink-900/15 pb-1 text-[11px] tracking-[0.1em] text-ink-500 transition-colors hover:border-ihred-500/50 hover:text-ihred-600"
            >
              对应展品 · {{ exhibitOf(person.relatedSlug).name }}
              <svg width="12" height="7" viewBox="0 0 12 7" fill="none" class="transition-transform duration-500 ease-soft group-hover:translate-x-1" aria-hidden="true">
                <path d="M0 3.5h10M8 1l2.5 2.5L8 6" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
              </svg>
            </RouterLink>
          </article>
        </div>
      </section>

      <p class="mt-14 border-t border-ink-900/10 pt-5 text-[11px] leading-[1.9] text-ink-500">
        数据来源：中国非物质文化遗产网（ihchina.cn）、广东省文化和旅游厅公布名录、广东省文化馆非遗保护中心传承人库；「（概述）」为据公开报道整理的口述大意，非逐字引语。
      </p>
    </div>
  </div>
</template>
