<script setup>
/**
 * 城市展品列表：桌面在右栏，移动端在地图下方
 * 只负责呈现，筛选与归属判断在 MapView / geo.js 中完成
 */
import { computed, ref, watch } from 'vue'
import ExhibitImage from '@/components/exhibit/ExhibitImage.vue'
import { ZONE_LABELS, cityMap, totalOfCity } from '@/data/geo'

const props = defineProps({
  activeAdcode: { type: Number, default: null },
  cityStats: { type: Object, required: true },
  // [{ exhibit, secondary, from }]，由 MapView 组装
  items: { type: Array, default: () => [] },
  filtersActive: { type: Boolean, default: false },
  // 当前筛选下的总项目数
  totalCount: { type: Number, default: 0 },
})

const emit = defineEmits(['reset-filters', 'clear-city'])

const scrollEl = ref(null)

const city = computed(() => (props.activeAdcode ? cityMap[props.activeAdcode] : null))
const count = computed(() =>
  city.value ? totalOfCity(props.cityStats[city.value.adcode]) : props.totalCount
)

const zoneTags = computed(() => {
  if (!city.value) return []
  return [city.value.cultureZone, city.value.cultureZoneSecondary]
    .filter(Boolean)
    .map((zone) => ZONE_LABELS[zone] || zone)
})

const heading = computed(() => (city.value ? city.value.name : '岭南四十六件'))
const subheading = computed(() =>
  city.value ? '该市申报项目' : '全部展品 · 按申报地市排列'
)

const secondaryNote = (item) =>
  item.secondary && item.from ? `副市 · 主市为${cityMap[item.from]?.short || ''}` : ''

watch(
  () => props.activeAdcode,
  () => {
    if (scrollEl.value) scrollEl.value.scrollTop = 0
  }
)
</script>

<template>
  <section
    class="ih-card-static flex h-full min-h-0 flex-col"
    aria-labelledby="city-panel-title"
  >
    <header class="border-b border-ink-900/10 px-5 pb-4 pt-5">
      <p class="text-[10px] tracking-[0.22em] text-ihred-600">{{ subheading }}</p>
      <div class="mt-2 flex items-end justify-between gap-3">
        <h2
          id="city-panel-title"
          class="font-serif text-[24px] leading-none tracking-[0.12em] text-ink-900"
        >
          {{ heading }}
        </h2>
        <span class="pb-0.5 text-[12px] tracking-[0.08em] text-ink-500">{{ count }} 项</span>
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          v-for="tag in zoneTags"
          :key="tag"
          class="border border-ihred-500/25 px-2 py-1 text-[10px] tracking-[0.1em] text-ihred-600"
        >
          {{ tag }}
        </span>
        <button
          v-if="city"
          type="button"
          class="text-[11px] tracking-[0.1em] text-ink-500 underline decoration-ink-900/20 underline-offset-4 transition-colors hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
          @click="emit('clear-city')"
        >
          返回全省
        </button>
      </div>
    </header>

    <div ref="scrollEl" class="min-h-0 flex-1 overflow-y-auto px-5">
      <ul v-if="items.length">
        <li v-for="item in items" :key="`${item.exhibit.slug}-${activeAdcode || 'all'}`">
          <RouterLink
            :to="`/exhibits/${item.exhibit.slug}`"
            class="group flex gap-3 border-b border-ink-900/8 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
            :aria-label="`查看展品：${item.exhibit.name}，${item.exhibit.category}`"
          >
            <div class="w-[74px] shrink-0">
              <ExhibitImage
                :src="item.exhibit.cover"
                :alt="item.exhibit.coverAlt"
                :label="item.exhibit.name"
                ratio="4/3"
              />
            </div>

            <div class="min-w-0 flex-1">
              <p class="text-[10px] tracking-[0.14em] text-ihred-600">
                {{ item.exhibit.category }}
              </p>
              <h3
                class="mt-1 truncate font-serif text-[16px] leading-tight tracking-[0.06em] text-ink-900 transition-colors duration-300 group-hover:text-ihred-600"
              >
                {{ item.exhibit.name }}
              </h3>
              <p class="mt-1 flex flex-wrap items-center gap-x-2 text-[10.5px] text-ink-500">
                <span
                  class="border px-1.5 py-0.5 tracking-[0.08em]"
                  :class="
                    item.exhibit.level.startsWith('国家级')
                      ? 'border-ihred-500/40 text-ihred-600'
                      : 'border-ink-900/25 text-ink-700'
                  "
                >
                  {{ item.exhibit.level.startsWith('国家级') ? '国家级' : '省级' }}
                </span>
                <span class="truncate">{{ item.exhibit.region }}</span>
              </p>
              <p v-if="secondaryNote(item)" class="mt-1 text-[10px] tracking-[0.06em] text-ink-500">
                {{ secondaryNote(item) }}
              </p>
            </div>

            <svg
              width="14"
              height="8"
              viewBox="0 0 14 8"
              fill="none"
              class="mt-6 shrink-0 self-start text-ihred-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              aria-hidden="true"
            >
              <path d="M0 4h12.5M9.5 1l3 3-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
            </svg>
          </RouterLink>
        </li>
      </ul>

      <div v-else class="flex h-full min-h-[220px] flex-col items-center justify-center gap-4 px-6 text-center">
        <span class="h-px w-10 bg-ihred-500/30" aria-hidden="true"></span>
        <p class="font-serif text-[16px] tracking-[0.1em] text-ink-800">
          {{ city ? '该市在此筛选下暂无项目' : '当前筛选下暂无展品' }}
        </p>
        <p class="text-[12px] leading-6 text-ink-500">
          {{ city ? '可放宽门类、文化区或级别条件，或返回全省浏览。' : '请调整门类、文化区或级别条件。' }}
        </p>
        <button
          type="button"
          class="mt-1 border border-ink-900/15 px-4 py-2 text-[11px] tracking-[0.14em] text-ink-700 transition-colors hover:border-ihred-500/50 hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
          @click="emit('reset-filters')"
        >
          清除全部筛选
        </button>
      </div>
    </div>

    <footer
      v-if="items.length"
      class="border-t border-ink-900/10 px-5 py-3 text-[10.5px] leading-5 tracking-[0.06em] text-ink-500"
    >
      点击任一条目进入展品详情；副市条目表示同一项目的其他申报地区。
    </footer>
  </section>
</template>
