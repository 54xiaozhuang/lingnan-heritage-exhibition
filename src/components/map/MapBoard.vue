<script setup>
/**
 * 广东省非遗地图 · 可复用板块
 * 概览条 + 三重筛选 + 左侧地图、右侧城市/全省列表
 * 页面（/map）与首页第二屏共用，layout 只影响地图高度
 */
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { categories, exhibits } from '@/data/exhibits'
import {
  ZONES,
  buildCityStats,
  cityList,
  cityMap,
  matchExhibit,
  primaryCityOf,
  totalOfCity,
} from '@/data/geo'
import GuangdongMap from '@/components/map/GuangdongMap.vue'
import CityPanel from '@/components/map/CityPanel.vue'

const props = defineProps({
  showOverview: { type: Boolean, default: true },
  layout: { type: String, default: 'page' },
})

const router = useRouter()
const isHomeLayout = computed(() => props.layout === 'home')

const categoryOptions = categories // 已含「全部」
const zoneOptions = ['全部', ...ZONES]
const levelOptions = ['全部', '国家级', '省级']

const filters = reactive({
  category: '全部',
  zone: '全部',
  level: '全部',
})

const activeAdcode = ref(null)
const filtersOpen = ref(false)

const filtered = computed(() => exhibits.filter((item) => matchExhibit(item, filters)))
const cityStats = computed(() => buildCityStats(filtered.value))

const filtersActive = computed(
  () => filters.category !== '全部' || filters.zone !== '全部' || filters.level !== '全部'
)

const filtersSummary = computed(() => {
  const parts = []
  if (filters.category !== '全部') parts.push(filters.category)
  if (filters.zone !== '全部') parts.push(`${filters.zone}文化区`)
  if (filters.level !== '全部') parts.push(filters.level)
  return parts.length ? parts.join(' · ') : '未设筛选'
})

// 地图上实际有项目的地市数（用于页头说明，不参与统计条固定口径）
const citiesWithItems = computed(
  () => cityList.filter((city) => totalOfCity(cityStats.value[city.adcode]) > 0).length
)

const bySlug = new Map(exhibits.map((item) => [item.slug, item]))

const panelItems = computed(() => {
  if (!activeAdcode.value) {
    const ordered = [...filtered.value].sort(
      (a, b) => (primaryCityOf(a.slug) || 0) - (primaryCityOf(b.slug) || 0)
    )
    return ordered.map((exhibit) => ({ exhibit, secondary: false, from: null }))
  }

  const stat = cityStats.value[activeAdcode.value]
  if (!stat) return []

  const list = stat.primary
    .map((slug) => ({ exhibit: bySlug.get(slug), secondary: false, from: null }))
    .filter((item) => item.exhibit)

  stat.secondary.forEach(({ slug, from }) => {
    const exhibit = bySlug.get(slug)
    if (exhibit) list.push({ exhibit, secondary: true, from })
  })

  return list
})

const overview = computed(() => [
  { value: String(exhibits.length), label: '项展品' },
  { value: String(cityList.length), label: '个地市' },
  { value: String(categories.length - 1), label: '个门类' },
  { value: String(ZONES.length), label: '个文化区' },
])

const activeCityName = computed(() =>
  activeAdcode.value ? cityMap[activeAdcode.value]?.name : null
)

const selectCity = (adcode) => {
  activeAdcode.value = adcode
}

const clearCity = () => {
  activeAdcode.value = null
}

const resetFilters = () => {
  filters.category = '全部'
  filters.zone = '全部'
  filters.level = '全部'
}

const openExhibit = (slug) => {
  router.push(`/exhibits/${slug}`)
}

const setFilter = (key, value) => {
  filters[key] = value
}
</script>

<template>
  <div class="w-full">
    <!-- 全省概览条：首页与地图页都用，数字固定口径 -->
    <dl
      v-if="showOverview"
      class="grid w-full max-w-md grid-cols-2 gap-px border border-ink-900/10 bg-ink-900/10 sm:grid-cols-4"
      aria-label="全省概览"
    >
      <div
        v-for="item in overview"
        :key="item.label"
        class="flex items-baseline gap-2 bg-white px-3.5 py-2.5"
      >
        <dt class="font-serif text-[26px] leading-none text-ink-900">{{ item.value }}</dt>
        <dd class="text-[10.5px] tracking-[0.08em] text-ink-500">{{ item.label }}</dd>
      </div>
    </dl>

      <!-- 三重筛选 -->
      <section
        class="ih-card-static mt-4 px-4 py-3 sm:px-5"
        aria-label="筛选展品"
      >
        <!-- 移动端折叠：默认收起，保证地图尽早进入视野 -->
        <button
          type="button"
          class="flex w-full items-center justify-between border-b border-ink-900/8 pb-2 text-[12px] tracking-[0.08em] text-ink-700 lg:hidden"
          :aria-expanded="filtersOpen"
          aria-controls="map-filters"
          @click="filtersOpen = !filtersOpen"
        >
          <span>筛选　<span class="text-ink-500">{{ filtersSummary }}</span></span>
          <span class="text-[11px] text-ihred-600">{{ filtersOpen ? '收起' : '展开' }}</span>
        </button>

        <div
          id="map-filters"
          class="flex-col gap-1.5 pt-2 lg:flex lg:pt-0"
          :class="filtersOpen ? 'flex' : 'hidden'"
        >
          <div class="flex items-start gap-3">
            <span class="w-12 shrink-0 pt-1.5 text-[11px] tracking-[0.12em] text-ink-500">门类</span>
            <div class="flex flex-wrap items-center gap-x-1 gap-y-1" role="group" aria-label="按门类筛选">
              <button
                v-for="option in categoryOptions"
                :key="option"
                type="button"
                class="relative px-2.5 py-1.5 text-[12px] tracking-[0.06em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
                :class="filters.category === option ? 'text-ihred-600' : 'text-ink-500 hover:text-ink-900'"
                :aria-pressed="filters.category === option"
                @click="setFilter('category', option)"
              >
                {{ option }}
                <span
                  class="absolute inset-x-2 bottom-0 h-[2px] bg-ihred-500 transition-transform duration-300 ease-soft"
                  :class="filters.category === option ? 'scale-x-100' : 'scale-x-0'"
                  aria-hidden="true"
                ></span>
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-start gap-x-6 gap-y-1">
          <div class="flex items-start gap-3">
            <span class="w-12 shrink-0 pt-1.5 text-[11px] tracking-[0.12em] text-ink-500">文化区</span>
            <div class="flex flex-wrap items-center gap-x-1 gap-y-1" role="group" aria-label="按文化区筛选">
              <button
                v-for="option in zoneOptions"
                :key="option"
                type="button"
                class="relative px-2.5 py-1.5 text-[12px] tracking-[0.06em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
                :class="filters.zone === option ? 'text-ihred-600' : 'text-ink-500 hover:text-ink-900'"
                :aria-pressed="filters.zone === option"
                @click="setFilter('zone', option)"
              >
                {{ option === '全部' ? '全部' : `${option}文化区` }}
                <span
                  class="absolute inset-x-2 bottom-0 h-[2px] bg-ihred-500 transition-transform duration-300 ease-soft"
                  :class="filters.zone === option ? 'scale-x-100' : 'scale-x-0'"
                  aria-hidden="true"
                ></span>
              </button>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="w-12 shrink-0 pt-1.5 text-[11px] tracking-[0.12em] text-ink-500">级别</span>
            <div class="flex flex-wrap items-center gap-x-1 gap-y-1" role="group" aria-label="按级别筛选">
              <button
                v-for="option in levelOptions"
                :key="option"
                type="button"
                class="relative px-2.5 py-1.5 text-[12px] tracking-[0.06em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
                :class="filters.level === option ? 'text-ihred-600' : 'text-ink-500 hover:text-ink-900'"
                :aria-pressed="filters.level === option"
                @click="setFilter('level', option)"
              >
                {{ option }}
                <span
                  class="absolute inset-x-2 bottom-0 h-[2px] bg-ihred-500 transition-transform duration-300 ease-soft"
                  :class="filters.level === option ? 'scale-x-100' : 'scale-x-0'"
                  aria-hidden="true"
                ></span>
              </button>
            </div>
          </div>
          </div>
        </div>

        <div
          class="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-ink-900/8 pt-2 text-[11px] tracking-[0.06em] text-ink-500"
        >
          <span>
            当前筛选：{{ filtersSummary }}　·　{{ filtered.length }} 项，分布在
            {{ citiesWithItems }} 个地市
          </span>
          <span v-if="filtersActive" class="text-ink-500">
            灰色地市表示当前筛选下没有项目
          </span>
        </div>
      </section>

      <!-- 地图与列表 -->
      <div class="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_392px] lg:gap-7">
        <div
          class="h-[46svh] min-h-[300px]"
          :class="
            isHomeLayout
              ? 'lg:h-[calc(100svh-300px)] lg:min-h-[420px]'
              : 'lg:h-[calc(100svh-440px)] lg:min-h-[316px]'
          "
        >
          <GuangdongMap
            :city-stats="cityStats"
            :active-adcode="activeAdcode"
            :zone-filter="filters.zone"
            @select-city="selectCity"
            @expand-city="selectCity"
            @open-exhibit="openExhibit"
          />
        </div>

        <div
          class="h-[62svh] min-h-[360px]"
          :class="
            isHomeLayout
              ? 'lg:h-[calc(100svh-300px)] lg:min-h-[420px]'
              : 'lg:h-[calc(100svh-440px)] lg:min-h-[316px]'
          "
        >
          <CityPanel
            :active-adcode="activeAdcode"
            :city-stats="cityStats"
            :items="panelItems"
            :filters-active="filtersActive"
            :total-count="filtered.length"
            @clear-city="clearCity"
            @reset-filters="resetFilters"
          />
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p class="text-[10.5px] leading-5 tracking-[0.06em] text-ink-500">
          地图边界数据来源：阿里云 DataV.GeoAtlas，仅用于教学演示
        </p>
        <p class="text-[10.5px] tracking-[0.06em] text-ink-500">
          <span v-if="activeCityName">已选：{{ activeCityName }}</span>
          <span v-else>全省视图</span>
        </p>
      </div>
  </div>
</template>
