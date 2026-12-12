<script setup>
import { computed } from 'vue'
import { exhibits } from '@/data/exhibits'
import { timeline } from '@/data/timeline'
import { regions } from '@/data/regions'
import { inheritors } from '@/data/inheritors'
import SiteHero from '@/components/layout/SiteHero.vue'
import ChapterRail from '@/components/layout/ChapterRail.vue'
import ExhibitCard from '@/components/exhibit/ExhibitCard.vue'
import InteractiveBanner from '@/components/game/InteractiveBanner.vue'
import AboutTeaser from '@/components/common/AboutTeaser.vue'
import MapBoard from '@/components/map/MapBoard.vue'

// 首页只展陈六件，兼顾旧藏与新收：绣、瓷、嵌瓷、英歌，另取广东音乐与咏春拳示意新补门类
const previewSlugs = ['yuexiu', 'guangcai', 'chaozhou-qianci', 'yingge', 'guangdong-music', 'yongchun']
const preview = computed(() =>
  previewSlugs.map((slug) => exhibits.find((item) => item.slug === slug)).filter(Boolean)
)

const contextStats = [
  { value: String(timeline.length), label: '个时间节点' },
  { value: String(regions.length), label: '个文化区' },
  { value: String(inheritors.length), label: '位传承人' },
  { value: String(exhibits.length), label: '件展品' },
]
</script>

<template>
  <SiteHero />

  <ChapterRail />

  <!-- 首页第二屏：地域地图，原 /map 板块搬入并融入展览叙事 -->
  <section
    id="map"
    class="ih-paper relative scroll-mt-24 overflow-hidden py-16 md:py-24 lg:min-h-[100svh]"
    aria-labelledby="home-map-title"
  >
    <div class="container-museum">
      <div v-reveal class="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div class="max-w-3xl">
          <p class="ih-section-head">
            <span class="ih-emblem" aria-hidden="true"></span>第二展线 · 按地域
          </p>
          <h2
            id="home-map-title"
            class="mt-5 font-serif text-[26px] leading-[1.5] tracking-[0.08em] text-ink-900 md:text-[32px]"
          >
            一图看岭南
          </h2>
          <p class="mt-4 text-justify text-[13.5px] leading-[1.95] text-ink-700">
            四十六件展品按申报地区落到 21 个地级市。拖动地图或点选城市，右侧会列出该市的展品；继续点项目，就进入它的详情页。
          </p>
        </div>
        <p class="pb-1 text-[10.5px] leading-5 tracking-[0.08em] text-ink-500">
          拖拽或滚轮缩放 · 点城市看列表
        </p>
      </div>

      <MapBoard layout="home" class="mt-8" />
    </div>
  </section>

  <!-- 展览缘起 -->
  <section id="preface" class="ih-paper scroll-mt-28 py-16 md:py-24">
    <div class="container-museum">
      <div class="mx-auto max-w-4xl">
        <div v-reveal>
          <h2 class="ih-title-sm">以物见技，以技见人</h2>

          <p class="ih-lead mt-8 text-justify">
            岭南的手艺，多生于日常：一针一线、一刀一凿、一窑一火，都是人与材料长期相处的结果。本展选取四十六项非遗代表性项目，以图像、文字与互动，串起一条从材料到器物的线索。
          </p>
          <p class="ih-lead mt-4 text-justify">
            我们不做奇观化的呈现，只希望把器物放回它的时间与手艺里，让观看慢下来。
          </p>
        </div>

        <div
          v-reveal="120"
          class="mx-auto mt-10 flex max-w-md items-center justify-center gap-4 text-[13px] tracking-[0.14em] text-ihred-600"
        >
          <span class="h-px flex-1 bg-ihred-500/25" aria-hidden="true"></span>
          <span>二〇二六 · 冬季</span>
          <span class="text-ink-900/20" aria-hidden="true">|</span>
          <span>第一回 · 岭南工巧</span>
          <span class="h-px flex-1 bg-ihred-500/25" aria-hidden="true"></span>
        </div>
      </div>
    </div>
  </section>

  <!-- 展品预览 -->
  <section id="collection" class="ih-paper scroll-mt-28 py-16 md:py-24" aria-labelledby="preview-title">
    <div class="container-museum">
      <div v-reveal>
        <h2 id="preview-title" class="ih-title-sm">四十六件展品，十条手艺谱系</h2>
        <p class="ih-lead mx-auto mt-7 max-w-4xl text-justify">
          从绣绷、瓷胎、木雕到砚石、葵扇、漆箱，再加上嵌瓷、年画、泥塑、玉雕、英歌、陈皮与抽纱；新补广东音乐、潮州音乐、客家山歌、粤曲、木鱼歌、龙舟说唱、咏春拳、蔡李佛拳、赛龙舟与珠玑巷传说、五羊传说、雷州歌；再补沙头角鱼灯舞、斗门水上婚嫁、潮剧、高州木偶戏、惠东渔歌、正字戏、紫金花朝戏、瑶族耍歌堂、醉龙与罗定皱纱鱼腐。四十六件（项）展品分属十个门类，21 个地级市皆有落点，彼此映照。
        </p>
      </div>

      <div class="mt-12 grid gap-6 sm:grid-cols-2 md:gap-7 lg:grid-cols-3">
        <div v-for="(item, index) in preview" :key="item.slug" v-reveal="index * 70">
          <ExhibitCard :exhibit="item" />
        </div>
      </div>

      <div class="mx-auto mt-12 flex max-w-md items-center justify-center gap-4 text-[13px] tracking-[0.14em] text-ihred-600">
        <span class="h-px flex-1 bg-ihred-500/25" aria-hidden="true"></span>
        <RouterLink to="/exhibits" class="transition-colors hover:text-ihred-700">
          全部展品 · {{ exhibits.length }} 件
        </RouterLink>
        <span class="h-px flex-1 bg-ihred-500/25" aria-hidden="true"></span>
      </div>
    </div>
  </section>

  <!-- 展陈脉络：时间轴、地域索引与传承人的入口 -->
  <section
    id="context"
    class="ih-paper scroll-mt-28 py-16 md:py-24"
    aria-labelledby="context-title"
  >
    <div class="container-museum">
      <div class="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
        <div v-reveal>
          <p class="ih-section-head"><span class="ih-emblem" aria-hidden="true"></span>展陈脉络</p>
          <h2
            id="context-title"
            class="mt-5 font-serif text-[26px] leading-[1.5] tracking-[0.08em] text-ink-900 md:text-[32px]"
          >
            三条线索，四个文化区
          </h2>
          <p class="mt-5 max-w-xl text-justify text-[14px] leading-[2.05] text-ink-700">
            从唐代端溪采石到 2026 年数字建档，{{ timeline.length }} 个节点串起技艺源流、制度与保护、对外交流；{{ exhibits.length }} 件展品按广府、潮汕、客家、雷州归入四区，另有 {{ inheritors.length }} 位国家级、省级传承人。
          </p>
          <RouterLink
            to="/context"
            class="group mt-7 inline-flex items-center gap-2 border-b border-ihred-500/30 pb-2 text-[13px] tracking-[0.16em] text-ihred-600 transition-colors duration-300 hover:border-ihred-500 hover:text-ihred-700"
          >
            展开脉络
            <svg
              width="15"
              height="8"
              viewBox="0 0 15 8"
              fill="none"
              class="transition-transform duration-500 ease-soft group-hover:translate-x-1"
              aria-hidden="true"
            >
              <path d="M0 4h13M10 1l3 3-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
            </svg>
          </RouterLink>
        </div>

        <dl v-reveal="120" class="grid grid-cols-2 gap-px border border-ink-900/10 bg-ink-900/10 sm:grid-cols-4">
          <div v-for="item in contextStats" :key="item.label" class="bg-miwhite-50 px-4 py-7 text-center">
            <dt class="font-serif text-[32px] leading-none text-ink-900">{{ item.value }}</dt>
            <dd class="mt-2 text-[11px] tracking-[0.1em] text-ink-500">{{ item.label }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </section>

  <!-- 互动单元 -->
  <InteractiveBanner />

  <!-- 关于非遗 -->
  <AboutTeaser />
</template>
