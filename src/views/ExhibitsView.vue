<script setup>
import { computed, ref } from 'vue'
import { categories, exhibits } from '@/data/exhibits'
import { regions } from '@/data/regions'
import { inheritors } from '@/data/inheritors'
import ExhibitCard from '@/components/exhibit/ExhibitCard.vue'

const activeCategory = ref('全部')

const filtered = computed(() =>
  activeCategory.value === '全部'
    ? exhibits
    : exhibits.filter((item) => item.category === activeCategory.value)
)

const countOf = (category) =>
  category === '全部'
    ? exhibits.length
    : exhibits.filter((item) => item.category === category).length

const stats = [
  { value: String(exhibits.length), label: '件展品' },
  { value: String(categories.length - 1), label: '大门类' },
  { value: String(regions.length), label: '个文化区' },
  { value: String(inheritors.length), label: '位传承人' },
]
</script>

<template>
  <div class="ih-paper min-h-screen pb-20">
    <!-- 清单页头：左侧大图 + 右侧竖排面板（仿官网「清单」页） -->
    <section class="relative overflow-hidden bg-daiqing-950" aria-label="展品展区">
      <div class="grid lg:grid-cols-[0.9fr_1.1fr]">
        <div class="relative min-h-[240px] lg:min-h-[430px]">
          <img
            src="/images/hero-field.webp"
            alt=""
            aria-hidden="true"
            class="absolute inset-0 h-full w-full object-cover object-center [filter:saturate(0.5)_brightness(0.78)]"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/40" aria-hidden="true"></div>
          <div class="relative z-10 flex h-full flex-col justify-end px-5 pb-7 pt-28 sm:px-8 lg:pb-10 lg:pt-36">
            <nav class="text-[12px] tracking-[0.06em] text-white/80" aria-label="面包屑">
              <RouterLink to="/" class="transition-colors hover:text-white">首页</RouterLink>
              <span class="mx-1.5 text-white/40" aria-hidden="true">›</span>
              <span>展品展区</span>
            </nav>
            <p class="mt-3 font-serif text-[22px] tracking-[0.2em] text-white md:text-[28px]">展品清单</p>
          </div>
        </div>

        <!-- 竖排门类面板 -->
        <div class="ih-vpanel flex flex-col justify-center gap-4 px-4 py-8 sm:px-6 lg:px-6">
          <div class="flex items-center justify-start gap-4 overflow-x-auto md:gap-5 lg:justify-center">
          <div class="flex shrink-0 flex-col items-center gap-3">
            <span class="h-2 w-2 rotate-45 border border-white/60" aria-hidden="true"></span>
            <p class="ih-vcol font-serif text-[28px] text-white md:text-[32px]">清单</p>
            <span class="h-2 w-2 rotate-45 border border-white/60" aria-hidden="true"></span>
          </div>

          <div class="flex shrink-0 items-stretch">
            <button
              v-for="category in categories"
              :key="category"
              type="button"
              class="ih-vcol relative flex flex-col items-center gap-3 border-l border-white/15 px-1.5 py-2 text-[13px] tracking-[0.18em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 md:px-2"
              :class="activeCategory === category ? 'text-white' : 'text-white/55 hover:text-white/85'"
              :aria-pressed="activeCategory === category"
              @click="activeCategory = category"
            >
              <span
                class="h-1.5 w-1.5 rotate-45"
                :class="activeCategory === category ? 'bg-ihred-400' : 'bg-white/30'"
                aria-hidden="true"
              ></span>
              {{ category }}
            </button>
          </div>
          </div>

          <div class="flex justify-start border-t border-white/15 pt-3 lg:justify-center">
            <RouterLink
              to="/#map"
              class="group inline-flex items-center gap-2 text-[11px] tracking-[0.18em] text-white/70 transition-colors duration-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              按地域浏览
              <svg
                width="13"
                height="7"
                viewBox="0 0 13 7"
                fill="none"
                class="transition-transform duration-500 ease-soft group-hover:translate-x-1"
                aria-hidden="true"
              >
                <path d="M0 3.5h11.5M8.5 1l2.5 2.5-2.5 2.5" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
              </svg>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <div class="container-museum pt-14 md:pt-20">
      <h1 class="ih-title">四十六件展品，十条手艺谱系</h1>

      <p class="mx-auto mt-7 max-w-4xl text-justify text-[14px] leading-[2.05] text-ink-700">
        以材质与技艺为线索，陈列岭南非遗中颇具代表性的四十六件（项）展品：绣、彩、雕、剪、砚、塑、染、核之外，还有粤剧、嵌瓷、年画、泥塑、玉雕、广式家具、千角灯、英歌、陈皮与抽纱；新补广东音乐、潮州音乐、客家山歌、粤曲、木鱼歌、龙舟说唱、咏春拳、蔡李佛拳、赛龙舟、珠玑巷人南迁传说、五羊传说与雷州歌；再补沙头角鱼灯舞、斗门水上婚嫁、潮剧、高州木偶戏、惠东渔歌、正字戏、紫金花朝戏、瑶族耍歌堂、醉龙与罗定皱纱鱼腐，21 个地级市各有落点。点击展品，可查看工艺说明与来源背景。
      </p>

      <div class="mx-auto mt-9 flex max-w-md items-center justify-center gap-4 text-[13px] tracking-[0.14em] text-ihred-600">
        <span class="h-px flex-1 bg-ihred-500/25" aria-hidden="true"></span>
        <button type="button" class="transition-colors hover:text-ihred-700" @click="activeCategory = '全部'">
          查看全部展品
        </button>
        <span class="h-px flex-1 bg-ihred-500/25" aria-hidden="true"></span>
      </div>

      <!-- 大数字统计 -->
      <dl class="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-y-8 text-center sm:grid-cols-4">
        <div v-for="item in stats" :key="item.label">
          <dt class="font-serif text-[40px] leading-none text-ink-900 md:text-[48px]">{{ item.value }}</dt>
          <dd class="mt-2.5 text-[13px] tracking-[0.08em] text-ink-500">{{ item.label }}</dd>
        </div>
      </dl>

      <div class="ih-hairline mt-12" aria-hidden="true"></div>

      <!-- 门类筛选（横向） -->
      <div class="mt-8 flex flex-wrap items-center gap-1" role="group" aria-label="按门类筛选展品">
        <button
          v-for="category in categories"
          :key="category"
          type="button"
          class="relative px-3.5 py-2 text-[13px] tracking-[0.1em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
          :class="activeCategory === category ? 'text-ihred-600' : 'text-ink-500 hover:text-ink-900'"
          :aria-pressed="activeCategory === category"
          @click="activeCategory = category"
        >
          {{ category }}
          <span class="ml-1 text-[11px] text-ink-500">{{ countOf(category) }}</span>
          <span
            class="absolute inset-x-3 bottom-0 h-[2px] bg-ihred-500 transition-transform duration-300 ease-soft"
            :class="activeCategory === category ? 'scale-x-100' : 'scale-x-0'"
            aria-hidden="true"
          ></span>
        </button>

        <span class="ml-auto hidden text-[12px] tracking-[0.08em] text-ink-500 lg:block">
          共 {{ filtered.length }} 件
        </span>
      </div>

      <!-- 展品网格 -->
      <div v-if="filtered.length" class="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-7">
        <div v-for="(item, index) in filtered" :key="item.slug" v-reveal="index * 50">
          <ExhibitCard :exhibit="item" />
        </div>
      </div>

      <div v-else class="ih-card-static mt-12 px-6 py-16 text-center">
        <p class="font-serif text-lg text-ink-700">该门类暂无展品</p>
        <button
          type="button"
          class="mt-4 text-[12px] tracking-[0.14em] text-ihred-600 underline underline-offset-4"
          @click="activeCategory = '全部'"
        >
          查看全部展品
        </button>
      </div>

      <div class="ih-card-static mt-14 px-6 py-6">
        <p class="ih-section-head"><span class="ih-emblem" aria-hidden="true"></span>观展提示</p>
        <p class="mt-3 text-[13px] leading-[2] text-ink-700">
          点击任一展品进入详情页，左侧为文物影像，右侧为工艺说明与来源背景。需要立体观看的展品，请前往「3D 展馆」，点击展厅中的展台，即可以弹窗查看三维模型与详细说明。
        </p>
      </div>
    </div>
  </div>
</template>
