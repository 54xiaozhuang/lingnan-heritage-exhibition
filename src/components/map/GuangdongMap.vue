<script setup>
/**
 * 广东省非遗地图 · 地图组件
 *
 * 图层分工：
 *   geo 组件        绘制 21 个地级市边界（填充、描边、悬浮、选中、市名标签）
 *   scatter 系列 1  46 件展品的主市项目点（含每市 4 个上限后的「+N」）
 *   scatter 系列 2  每市溢出数量的「+N」气泡
 *
 * 打点坐标由 geo 的质心 + 像素偏移换算，缩放前后间距恒定，不依赖手写经纬度。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import * as echarts from 'echarts/core'
import { ScatterChart } from 'echarts/charts'
import { GeoComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { exhibits } from '@/data/exhibits'
import {
  adcodeByName,
  cityList,
  cityMap,
  levelOf,
  totalOfCity,
  zonesOfCity,
} from '@/data/geo'

echarts.use([ScatterChart, GeoComponent, TooltipComponent, CanvasRenderer])

const props = defineProps({
  // buildCityStats() 的结果，页面在筛选后重算传入
  cityStats: { type: Object, required: true },
  activeAdcode: { type: Number, default: null },
  zoneFilter: { type: String, default: '全部' },
})

const emit = defineEmits(['select-city', 'open-exhibit', 'expand-city'])

const MAP_FONT = '"Noto Serif SC", "Source Han Serif SC", "Songti SC", SimSun, serif'
const SANS_FONT = '"Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif'

const RED = '#C8161D'
const RED_DEEP = '#8E1B1B'
const RED_LIGHT = '#FADDD9'
const PAPER = '#ECEBE7'
const PAPER_ZONE = '#F7F2EE'
const PAPER_EMPTY = '#DDDBD4'
const INK = '#23241F'
const INK_MUTED = '#8C877A'

const chartEl = ref(null)
const chart = shallowRef(null)
const loading = ref(true)
const failed = ref(false)
const a11yPositions = ref([])
const announcement = ref('')

const geoReady = ref(false)
const centroids = ref({})
const labelSet = ref(new Set())
const compact = ref(false)
const dense = ref(false)

const exhibitMap = new Map(exhibits.map((item) => [item.slug, item]))

// 390 只留选中市；1024 一档（容器 <640）隐去空市的市名，避免珠三角一带叠字
const labelVisible = (city) => {
  if (props.activeAdcode === city.adcode) return true
  if (compact.value) return false
  if (!city.count) return city.hasLabel && !dense.value
  return city.hasLabel
}

const syncCompact = () => {
  const width = chartEl.value?.clientWidth || 0
  compact.value = width < 480
  dense.value = width < 640
}

let resizeObserver = null
let layoutTimer = 0
let firstFrame = 0

/* ------------------------------ 几何工具 ------------------------------ */

// 多边形面积（平方度），用于「面积足够的地市才显示市名」的判定
const ringArea = (ring) => {
  let sum = 0
  for (let i = 0; i < ring.length - 1; i += 1) {
    sum += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
  }
  return Math.abs(sum / 2)
}

const featureArea = (feature) => {
  const geometry = feature.geometry
  if (!geometry) return 0
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  let area = 0
  polygons.forEach((polygon) => {
    area += ringArea(polygon[0])
    for (let i = 1; i < polygon.length; i += 1) area -= ringArea(polygon[i])
  })
  return area
}

/* ------------------------------ 加载底图 ------------------------------ */

const loadGeo = async () => {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}geo/guangdong.json`)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const geoJson = await response.json()

    echarts.registerMap('guangdong', geoJson)

    const centers = {}
    const labels = new Set(['佛山市', '潮州市'])
    geoJson.features.forEach((feature) => {
      const properties = feature.properties || {}
      const center = properties.centroid || properties.center
      if (properties.adcode && center) centers[properties.adcode] = center
      // 0.46 平方度约合 5 200 平方公里，小市不标字以免叠字
      if (featureArea(feature) >= 0.46) labels.add(properties.name)
    })
    centroids.value = centers
    labelSet.value = labels
    geoReady.value = true

    await nextTick()
    initChart()
  } catch (error) {
    failed.value = true
    loading.value = false
  }
}

/* ------------------------------ 地市配色 ------------------------------ */

const buildRegions = () =>
  cityList.map((city) => {
    const stat = props.cityStats[city.adcode]
    const total = totalOfCity(stat)
    const isActive = props.activeAdcode === city.adcode
    const inZone =
      props.zoneFilter !== '全部' && zonesOfCity(city.adcode).includes(props.zoneFilter)

    if (isActive) {
      return {
        name: city.name,
        itemStyle: { areaColor: RED, borderColor: '#FFFFFF', borderWidth: 1, shadowBlur: 0 },
        emphasis: { itemStyle: { areaColor: '#A81418', borderColor: '#FFFFFF' } },
      }
    }

    if (!total) {
      return {
        name: city.name,
        itemStyle: { areaColor: PAPER_EMPTY, borderColor: '#FFFFFF', borderWidth: 1, shadowBlur: 0 },
        emphasis: { itemStyle: { areaColor: '#D2D0C7', borderColor: '#FFFFFF' } },
      }
    }

    return {
      name: city.name,
      itemStyle: {
        areaColor: inZone ? PAPER_ZONE : PAPER,
        borderColor: '#FFFFFF',
        borderWidth: 1,
        shadowBlur: 0,
      },
      emphasis: {
        itemStyle: { areaColor: RED_LIGHT, borderColor: RED, borderWidth: 1 },
      },
    }
  })

/* ------------------------------ tooltip ------------------------------ */

const tipShell = (title, body) => `
  <div style="min-width:150px;max-width:230px">
    <p style="margin:0;font-family:${MAP_FONT};font-size:14px;letter-spacing:0.08em;color:${INK}">${title}</p>
    ${body}
  </div>
`

const cityTooltip = (city) => {
  const stat = props.cityStats[city.adcode]
  const total = totalOfCity(stat)
  if (!total) {
    return tipShell(
      city.name,
      `<p style="margin:6px 0 0;font-size:11px;line-height:1.7;color:${INK_MUTED}">本期未收录项目</p>`
    )
  }

  const names = []
  stat.primary.forEach((slug) => {
    if (names.length < 3) {
      const exhibit = exhibitMap.get(slug)
      if (exhibit) names.push(exhibit.name)
    }
  })
  stat.secondary.forEach((item) => {
    if (names.length < 3) {
      const exhibit = exhibitMap.get(item.slug)
      if (exhibit) names.push(exhibit.name)
    }
  })

  const rest = total - names.length
  return tipShell(
    `${city.name}　${total} 个项目`,
    `<p style="margin:6px 0 0;font-size:11px;line-height:1.7;color:#45443D">${names.join('、')}${
      rest > 0 ? ` 等 ${total} 项` : ''
    }</p>
     <p style="margin:4px 0 0;font-size:10px;letter-spacing:0.06em;color:${INK_MUTED}">点击查看该市展品</p>`
  )
}

const markerTooltip = (params) => {
  const data = params.data
  const exhibit = exhibitMap.get(data.slug)
  if (!exhibit) return ''
  const level = levelOf(exhibit)
  const extra = data.secondary
    ? `<p style="margin:4px 0 0;font-size:10px;color:${INK_MUTED}">副市申报地　主市为${
        cityMap[data.from]?.short || ''
      }</p>`
    : ''
  return tipShell(
    exhibit.name,
    `<p style="margin:5px 0 0;font-size:11px;line-height:1.7;color:#45443D">${exhibit.category}　${level}</p>
     <p style="margin:2px 0 0;font-size:10px;color:${INK_MUTED}">${exhibit.region}</p>${extra}
     <p style="margin:4px 0 0;font-size:10px;color:${RED}">点击进入展品详情</p>`
  )
}

const bubbleTooltip = (params) =>
  tipShell(
    params.data.name,
    `<p style="margin:5px 0 0;font-size:11px;line-height:1.7;color:#45443D">该市项目超出 4 个，点击展开全部列表</p>`
  )

/* ------------------------------ 图表配置 ------------------------------ */

const formatTip = (params) => {
  if (params.componentType === 'geo') {
    const city = cityList.find((item) => item.name === params.name)
    return city ? cityTooltip(city) : ''
  }
  if (params.seriesId === 'bubbles') return bubbleTooltip(params)
  return markerTooltip(params)
}

const buildOption = () => ({
  animationDuration: 520,
  animationEasing: 'cubicOut',
  textStyle: { fontFamily: SANS_FONT },
  tooltip: {
    trigger: 'item',
    confine: true,
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(35,36,31,0.14)',
    borderWidth: 1,
    padding: [10, 12],
    extraCssText: 'border-radius:2px;box-shadow:none;',
    textStyle: { color: INK, fontSize: 12, lineHeight: 18 },
    formatter: formatTip,
  },
  geo: {
    map: 'guangdong',
    roam: true,
    zoom: 1,
    scaleLimit: { min: 0.85, max: 4 },
    selectedMode: false,
    // geo 组件默认不挂 tooltip，显式打开，hover 市域时展示该市项目摘要
    tooltip: { show: true, trigger: 'item', formatter: formatTip },
    // 广东跨纬度约 3.4°，默认 aspectScale 0.75 会把经度压窄，取 cos(23°) 接近真实比例
    aspectScale: 0.92,
    // 显式铺满容器，避免默认 box 布局只用到约七成宽度
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    itemStyle: { areaColor: PAPER, borderColor: '#FFFFFF', borderWidth: 1, shadowBlur: 0 },
    emphasis: {
      itemStyle: { areaColor: RED_LIGHT, borderColor: RED, borderWidth: 1 },
      // 市名由 DOM 标签层承担，geo 的 emphasis 标签关掉，避免hover时多出一个白框
      label: { show: false },
    },
    label: {
      show: false,
      color: '#3C3B33',
      fontSize: 11,
      fontFamily: MAP_FONT,
      letterSpacing: 0.5,
    },
    regions: buildRegions(),
  },
  series: [
    {
      id: 'projects',
      type: 'scatter',
      coordinateSystem: 'geo',
      geoIndex: 0,
      z: 10,
      symbol: 'circle',
      symbolSize: (value, params) => params.data?.size || 11,
      itemStyle: { borderColor: '#FFFFFF', borderWidth: 1.5 },
      label: { show: false },
      emphasis: {
        scale: 1.15,
        label: {
          show: true,
          position: 'right',
          distance: 7,
          formatter: (params) => params.data?.name || '',
          color: INK,
          fontSize: 11,
          fontFamily: SANS_FONT,
          backgroundColor: 'rgba(255,255,255,0.94)',
          borderColor: 'rgba(35,36,31,0.12)',
          borderWidth: 1,
          padding: [3, 6],
        },
      },
      data: [],
    },
    {
      id: 'bubbles',
      type: 'scatter',
      coordinateSystem: 'geo',
      geoIndex: 0,
      z: 11,
      symbol: 'roundRect',
      symbolSize: [30, 18],
      itemStyle: { color: '#FFFFFF', borderColor: RED, borderWidth: 1 },
      label: {
        show: true,
        position: 'inside',
        formatter: (params) => `+${params.data?.count || 0}`,
        color: RED,
        fontSize: 10,
        fontWeight: 600,
        fontFamily: SANS_FONT,
      },
      emphasis: { scale: 1.08, itemStyle: { color: RED_LIGHT, borderColor: RED } },
      data: [],
    },
  ],
})

/* ------------------------------ 打点布局 ------------------------------ */

// 把像素偏移换算成经纬度偏移，保证各档宽度下的环形间距恒定
const offsetCoord = (centroid, pixel, dx, dy) => {
  if (!centroid) return null
  if (!dx && !dy) return centroid
  if (!pixel) return centroid
  const coord = chart.value?.convertFromPixel({ geoIndex: 0 }, [pixel[0] + dx, pixel[1] + dy])
  return coord || centroid
}

const ringRadius = (count) => {
  if (count <= 1) return 0
  if (count === 2) return 11
  if (count === 3) return 12
  if (count === 4) return 13
  return 13
}

const layoutMarkers = () => {
  const instance = chart.value
  if (!instance || !geoReady.value) return

  const points = []
  const bubbles = []
  const positions = []

  cityList.forEach((city) => {
    const stat = props.cityStats[city.adcode] || { primary: [], secondary: [] }
    const centroid = centroids.value[city.adcode]
    if (!centroid) return

    const shown = stat.primary.slice(0, 4)
    const hidden = Math.max(0, stat.primary.length - 4)
    const markerCount = shown.length + (hidden > 0 ? 1 : 0)

    const pixel = instance.convertToPixel({ geoIndex: 0 }, centroid)
    positions.push({
      adcode: city.adcode,
      name: city.name,
      short: city.short,
      count: totalOfCity(stat),
      hasLabel: labelSet.value.has(city.name),
      labelOffset: markerCount > 0 ? ringRadius(markerCount) + 14 : 4,
      left: pixel ? pixel[0] : 0,
      top: pixel ? pixel[1] : 0,
    })

    const radius = ringRadius(markerCount)
    const step = markerCount > 0 ? (Math.PI * 2) / markerCount : 0
    const start = -Math.PI / 2

    shown.forEach((slug, index) => {
      const exhibit = exhibitMap.get(slug)
      if (!exhibit) return
      const angle = start + step * index
      const coordinate = offsetCoord(
        centroid,
        pixel,
        Math.cos(angle) * radius,
        Math.sin(angle) * radius
      )
      const level = levelOf(exhibit)
      points.push({
        name: exhibit.name,
        value: coordinate,
        slug,
        level,
        size: level === '国家级' ? 11 : 8,
        itemStyle: {
          color: level === '国家级' ? RED : RED_DEEP,
          borderColor: '#FFFFFF',
          borderWidth: 1.5,
        },
      })
    })

    if (hidden > 0) {
      const angle = start + step * shown.length
      const coordinate = offsetCoord(
        centroid,
        pixel,
        Math.cos(angle) * radius,
        Math.sin(angle) * radius
      )
      bubbles.push({
        name: `${city.name}另有 ${hidden} 项`,
        value: coordinate,
        adcode: city.adcode,
        count: hidden,
      })
    }

    // 副市空心点：落在主环之外，避免与项目点重叠
    stat.secondary.forEach((item, index) => {
      const exhibit = exhibitMap.get(item.slug)
      if (!exhibit) return
      // 副市空心点落在主环下方，避开居中的市名
      const angle = (96 + index * 16) * (Math.PI / 180)
      const distance = 34 + index * 9
      const coordinate = offsetCoord(
        centroid,
        pixel,
        Math.cos(angle) * distance,
        Math.sin(angle) * distance
      )
      points.push({
        name: `${exhibit.name}（副市）`,
        value: coordinate,
        slug: item.slug,
        level: levelOf(exhibit),
        size: 9,
        secondary: true,
        from: item.from,
        itemStyle: {
          color: '#FFFFFF',
          borderColor: RED,
          borderWidth: 1.2,
        },
      })
    })
  })

  a11yPositions.value = positions
  instance.setOption({
    series: [{ id: 'projects', data: points }, { id: 'bubbles', data: bubbles }],
  })
}

const scheduleLayout = () => {
  window.clearTimeout(layoutTimer)
  layoutTimer = window.setTimeout(layoutMarkers, 140)
}

/* ------------------------------ 图表生命周期 ------------------------------ */

const onClick = (params) => {
  if (params.componentType === 'geo') {
    const adcode = adcodeByName(params.name)
    if (adcode) emit('select-city', adcode)
    return
  }
  if (params.seriesId === 'bubbles') {
    emit('expand-city', params.data.adcode)
    return
  }
  if (params.data?.slug) emit('open-exhibit', params.data.slug)
}

const initChart = () => {
  if (!chartEl.value || chart.value) return
  chart.value = echarts.init(chartEl.value, null, { renderer: 'canvas' })
  chart.value.setOption(buildOption())
  chart.value.on('click', onClick)
  chart.value.on('georoam', scheduleLayout)

  resizeObserver = new ResizeObserver(() => {
    chart.value?.resize()
    syncCompact()
    scheduleLayout()
  })
  resizeObserver.observe(chartEl.value)
  syncCompact()

  // 首帧布局：等待 geo 完成首次渲染，否则 convertToPixel 取不到像素
  firstFrame = window.requestAnimationFrame(() => {
    layoutMarkers()
    loading.value = false
    window.setTimeout(layoutMarkers, 320)
  })
}

const resetView = () => {
  if (!chart.value) return
  chart.value.setOption(buildOption(), { notMerge: true })
  layoutMarkers()
  window.setTimeout(layoutMarkers, 160)
  announcement.value = '视图已重置为全省概览'
}

/* ------------------------------ 响应式同步 ------------------------------ */

watch(
  () => [props.activeAdcode, props.zoneFilter, JSON.stringify(props.cityStats)],
  () => {
    chart.value?.setOption({ geo: { regions: buildRegions() } })
    scheduleLayout()
  }
)

const activeCity = computed(() => (props.activeAdcode ? cityMap[props.activeAdcode] : null))
const screenReaderHint = computed(() =>
  activeCity.value
    ? `已选择${activeCity.value.name}，${totalOfCity(props.cityStats[activeCity.value.adcode])} 个项目`
    : '当前为全省视图'
)

watch(screenReaderHint, (value) => {
  announcement.value = value
})

onMounted(loadGeo)

onBeforeUnmount(() => {
  window.cancelAnimationFrame(firstFrame)
  window.clearTimeout(layoutTimer)
  if (resizeObserver) resizeObserver.disconnect()
  chart.value?.off('click', onClick)
  chart.value?.dispose()
  chart.value = null
})
</script>

<template>
  <div class="relative h-full w-full overflow-hidden border border-ink-900/10 bg-[#F7F7F5]">
    <div
      ref="chartEl"
      class="h-full w-full"
      role="img"
      aria-label="广东省非遗地图，21 个地级市，点位为 46 件展品的申报地区"
    ></div>

    <!-- 键盘可达的市名标签：文字同时承担视觉标签与焦点代理，鼠标事件透传给地图 -->
    <div class="pointer-events-none absolute inset-0">
      <button
        v-for="city in a11yPositions"
        :key="city.adcode"
        type="button"
        class="map-city-label"
        :class="{
          'is-active': props.activeAdcode === city.adcode,
          'is-empty': !city.count,
          'is-text-hidden': !labelVisible(city),
        }"
        :style="{
          left: `${city.left}px`,
          top: `${city.top - city.labelOffset}px`,
        }"
        :aria-label="`${city.name}，${city.count} 个项目`"
        :aria-pressed="props.activeAdcode === city.adcode"
        @click="emit('select-city', city.adcode)"
      >
        {{ city.short }}
      </button>
    </div>

    <!-- 状态层 -->
    <div
      v-if="loading"
      class="absolute inset-0 grid place-items-center bg-[#F7F7F5]"
      aria-live="polite"
    >
      <p class="font-serif text-[13px] tracking-[0.16em] text-ink-500">正在载入广东地图…</p>
    </div>
    <div
      v-else-if="failed"
      class="absolute inset-0 grid place-items-center bg-[#F7F7F5] px-6 text-center"
      role="alert"
    >
      <div>
        <p class="font-serif text-[15px] tracking-[0.1em] text-ink-800">地图数据未能载入</p>
        <p class="mt-2 text-[12px] leading-6 text-ink-500">
          请确认 public/geo/guangdong.json 存在，且以本地服务方式访问页面。
        </p>
      </div>
    </div>

    <!-- 图例：级别不只用颜色区分，文字随图标注 -->
    <div
      v-if="!loading && !failed"
      class="pointer-events-none absolute left-2 top-2 z-10 flex flex-wrap items-center gap-x-4 gap-y-1 border border-ink-900/10 bg-white/90 px-2.5 py-1.5 text-[10px] tracking-[0.04em] text-ink-700"
    >
      <span class="inline-flex items-center gap-1.5">
        <span class="h-2.5 w-2.5 rounded-full bg-ihred-500 ring-1 ring-white" aria-hidden="true"></span>
        国家级
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="h-2 w-2 rounded-full bg-ihred-700 ring-1 ring-white" aria-hidden="true"></span>
        省级
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="h-2 w-2 rounded-full border border-ihred-500 bg-white" aria-hidden="true"></span>
        副市申报地
      </span>
    </div>

    <!-- 重置视图 -->
    <button
      v-if="!loading && !failed"
      type="button"
      class="absolute right-3 top-3 z-10 border border-ink-900/15 bg-white/95 px-3 py-1.5 text-[11px] tracking-[0.12em] text-ink-700 transition-colors duration-300 hover:border-ihred-500/50 hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
      @click="resetView"
    >
      重置视图
    </button>

    <p class="sr-only" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<style scoped>
.map-city-label {
  position: absolute;
  transform: translate(-50%, -100%);
  padding: 1px 3px 2px;
  border: 0;
  background: transparent;
  font-family: 'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', SimSun, serif;
  font-size: 11px;
  line-height: 1.15;
  letter-spacing: 0.04em;
  color: #3c3b33;
  white-space: nowrap;
  cursor: pointer;
  /* 鼠标交给 canvas，键盘照样能聚焦 */
  pointer-events: none;
}

.map-city-label.is-empty {
  color: #8c877a;
}

.map-city-label.is-active {
  color: #ffffff;
  font-weight: 500;
}

.map-city-label.is-text-hidden {
  opacity: 0;
}

.map-city-label:focus-visible {
  opacity: 1;
  outline: 2px solid #c8161d;
  outline-offset: 2px;
  background: rgba(255, 255, 255, 0.94);
  color: #23241f;
}
</style>
