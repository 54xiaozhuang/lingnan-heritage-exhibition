<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const GRID = 25
const CENTER = 12
const GOLD = '#AD8B55'
const STORAGE_KEY = 'lingnan-stitch-v1'
const MODE_KEY = 'lingnan-stitch-mode-v1'

const palette = [
  { name: '藕荷', hex: '#B08D8B' },
  { name: '绛红', hex: '#8E4F45' },
  { name: '黛青', hex: '#41565C' },
  { name: '金褐', hex: '#AD8B55' },
]

/**
 * 绣样：五瓣莲
 * 以极坐标生成花瓣轮廓，花心另作标记，共 25 × 25 格
 */
function buildCells() {
  const list = []
  for (let row = 0; row < GRID; row++) {
    for (let col = 0; col < GRID; col++) {
      const dx = col - CENTER
      const dy = row - CENTER
      const dist = Math.hypot(dx, dy)
      const angle = Math.atan2(dy, dx)
      const petalEdge = 6.6 + 3.6 * Math.cos(5 * angle)

      let type = 0 // 0 空白 1 花瓣 2 花心
      if (dist <= 2.2) type = 2
      else if (dist >= 3 && dist <= petalEdge) type = 1

      list.push({ id: row * GRID + col, row, col, type, color: null })
    }
  }
  return list
}

const cells = ref(buildCells())
const activeColor = ref(palette[0])
const mode = ref('flat') // flat 平针铺色 | outline 钉金勾边
const cursor = ref(CENTER * GRID + CENTER)
const gridRef = ref(null)
const dragging = ref(false)
const isDemoing = ref(false)
const saving = ref(false)
let demoTimer = null

const targetCells = computed(() => cells.value.filter((cell) => cell.type > 0))

// 轮廓格：与空白相邻的花瓣格，用于「钉金勾边」
const edgeIds = computed(() => {
  const ids = new Set()
  for (let row = 0; row < GRID; row++) {
    for (let col = 0; col < GRID; col++) {
      const cell = cells.value[row * GRID + col]
      if (cell.type === 0) continue
      let isEdge = false
      for (let dr = -1; dr <= 1 && !isEdge; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue
          const r = row + dr
          const c = col + dc
          if (r < 0 || c < 0 || r >= GRID || c >= GRID || cells.value[r * GRID + c].type === 0) {
            isEdge = true
            break
          }
        }
      }
      if (isEdge) ids.add(cell.id)
    }
  }
  return ids
})

// 当前针法的目标格：平针为整片花瓣，钉金只取轮廓
const goalCells = computed(() =>
  mode.value === 'outline' ? targetCells.value.filter((cell) => edgeIds.value.has(cell.id)) : targetCells.value
)
const stitchedCount = computed(() => goalCells.value.filter((cell) => cell.color).length)
const progress = computed(() =>
  Math.round((stitchedCount.value / Math.max(1, goalCells.value.length)) * 100)
)
const isComplete = computed(() => stitchedCount.value === goalCells.value.length)

const modeHint = computed(() =>
  mode.value === 'flat'
    ? '平针铺色：花瓣与花心都可落针，适合整片填色。'
    : '钉金勾边：只取花瓣轮廓，沿边缘落针即可完成勾边。'
)

// 配色评语：按花瓣实际用色数给出，不追求高低分
const usedColors = computed(() => {
  const used = new Set()
  targetCells.value.forEach((cell) => {
    if (cell.color && cell.type === 1) used.add(cell.color)
  })
  return [...used]
})

const rating = computed(() => {
  const count = usedColors.value.length
  const outline = mode.value === 'outline'
  if (count <= 1) {
    return {
      tier: '素净',
      text: outline ? '单色勾边，轮廓清楚；浅底留白，气息安静。' : '一色平铺，接近素绣一路；留白多，气息安静。',
    }
  }
  if (count === 2) {
    return {
      tier: '雅致',
      text: outline ? '二色勾边，冷暖相衬；线到轮廓，花形自现。' : '二色相衬，深浅之间留有余地，是广绣常见的含蓄配法。',
    }
  }
  if (count === 3) {
    return {
      tier: '繁丽',
      text: outline ? '三色勾边，层次渐显；仍以轮廓为主，不事铺陈。' : '三色交错，花瓣层次渐显，近于广绣铺色的习惯。',
    }
  }
  return {
    tier: '重彩',
    text: outline ? '四色勾边，色线交错；轮廓饱满，近于盘金一路。' : '四色并用，色面较满，更接近潮绣的浓丽一路。',
  }
})

const cursorInfo = computed(() => {
  const cell = cells.value[cursor.value]
  const state = cell.color ? (cell.type === 2 ? '花心已落针' : '花瓣已落针') : '尚未落针'
  return `第 ${cell.row + 1} 行，第 ${cell.col + 1} 列，${state}`
})
const liveMessage = computed(() => (isComplete.value ? '绣样已完成，五瓣莲已绣成' : cursorInfo.value))

const cellStyle = (cell) => {
  if (!cell.color) return {}
  return {
    backgroundColor: cell.color,
    backgroundImage:
      'linear-gradient(135deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 42%, rgba(0,0,0,0.10) 100%)',
    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.16)',
  }
}

function stitch(cell) {
  if (!cell || isDemoing.value) return
  // 只在底稿的花瓣与花心落针，避免在空白格上随意涂色
  if (cell.type === 0) return
  // 钉金模式只接受轮廓格
  if (mode.value === 'outline' && !edgeIds.value.has(cell.id)) return
  cell.color = cell.type === 2 ? GOLD : activeColor.value.hex
}

function onPointerDown(cell, event) {
  if (event.pointerType === 'mouse' && event.button !== 0) return
  dragging.value = true
  cursor.value = cell.id
  stitch(cell)
}

function onPointerEnter(cell) {
  if (dragging.value) stitch(cell)
}

// 触屏拖动时浏览器会隐式捕获指针，改用坐标命中，桌面与手机都能连续落针
function onGridMove(event) {
  if (!dragging.value || isDemoing.value) return
  const el = document.elementFromPoint(event.clientX, event.clientY)
  const cellEl = el && el.closest ? el.closest('[data-cell-id]') : null
  if (!cellEl || !gridRef.value || !gridRef.value.contains(cellEl)) return
  const cell = cells.value[Number(cellEl.dataset.cellId)]
  if (!cell) return
  cursor.value = cell.id
  stitch(cell)
}

function stopDrag() {
  dragging.value = false
}

function moveCursor(rowStep, colStep) {
  const row = Math.min(GRID - 1, Math.max(0, Math.floor(cursor.value / GRID) + rowStep))
  const col = Math.min(GRID - 1, Math.max(0, (cursor.value % GRID) + colStep))
  cursor.value = row * GRID + col
}

function onGridKeydown(event) {
  const handled = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' ']
  if (!handled.includes(event.key)) return
  event.preventDefault()

  if (event.key === 'ArrowUp') moveCursor(-1, 0)
  else if (event.key === 'ArrowDown') moveCursor(1, 0)
  else if (event.key === 'ArrowLeft') moveCursor(0, -1)
  else if (event.key === 'ArrowRight') moveCursor(0, 1)
  else stitch(cells.value[cursor.value])
}

function stopDemo() {
  if (demoTimer) clearInterval(demoTimer)
  demoTimer = null
  isDemoing.value = false
}

function reset() {
  stopDemo()
  cells.value.forEach((cell) => {
    cell.color = null
  })
  cursor.value = CENTER * GRID + CENTER
  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(MODE_KEY)
  } catch {}
}

/* ---------- 进度保存：以 625 位字符记录每格丝线编号 ---------- */
function encodeCells() {
  return cells.value
    .map((cell) => {
      if (!cell.color) return '0'
      if (cell.color === GOLD) return '9'
      const index = palette.findIndex((color) => color.hex.toLowerCase() === cell.color.toLowerCase())
      return index >= 0 ? String(index + 1) : '0'
    })
    .join('')
}

function restoreCells() {
  try {
    const savedMode = localStorage.getItem(MODE_KEY)
    if (savedMode === 'flat' || savedMode === 'outline') mode.value = savedMode
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw || raw.length !== GRID * GRID) return
    for (let i = 0; i < raw.length; i++) {
      const value = Number(raw[i])
      const cell = cells.value[i]
      if (!cell || cell.type === 0) continue
      if (value === 9) cell.color = GOLD
      else if (value >= 1 && value <= palette.length) cell.color = palette[value - 1].hex
    }
  } catch {}
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, encodeCells())
    localStorage.setItem(MODE_KEY, mode.value)
  } catch {}
}

let saveTimer = null
watch(
  cells,
  () => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(persist, 320)
  },
  { deep: true }
)
// 针法切换也记住，刷新后仍停在同一种针法
watch(mode, persist)

/* ---------- 保存绣样图：把绣格重绘到 1080 × 1350 的画布 ---------- */
async function saveImage() {
  if (!isComplete.value || saving.value) return
  saving.value = true
  try {
    if (document.fonts && document.fonts.ready) await document.fonts.ready

    const W = 1080
    const H = 1350
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H

    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#F6F2E9'
    ctx.fillRect(0, 0, W, H)

    // 外框
    ctx.strokeStyle = 'rgba(35,36,31,0.18)'
    ctx.lineWidth = 2
    ctx.strokeRect(46, 46, W - 92, H - 92)

    // 标题
    ctx.textAlign = 'center'
    ctx.fillStyle = '#23241F'
    ctx.font = '500 54px "Noto Serif SC", "Songti SC", "SimSun", serif'
    ctx.fillText('绣样 · 五瓣莲', W / 2, 152)

    ctx.fillStyle = '#6E6B61'
    ctx.font = '400 22px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.fillText('粤绣平针铺色 · 二十五乘二十五绣格', W / 2, 198)

    ctx.strokeStyle = 'rgba(150,112,79,0.45)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(W / 2 - 34, 230)
    ctx.lineTo(W / 2 + 34, 230)
    ctx.stroke()

    // 绣格
    const cellSize = 30
    const gridSize = cellSize * GRID
    const gx = (W - gridSize) / 2
    const gy = 280

    ctx.fillStyle = '#EFE5D2'
    ctx.fillRect(gx - 14, gy - 14, gridSize + 28, gridSize + 28)

    cells.value.forEach((cell) => {
      const x = gx + cell.col * cellSize
      const y = gy + cell.row * cellSize
      if (cell.color) ctx.fillStyle = cell.color
      else if (cell.type === 2) ctx.fillStyle = '#E7D3B0'
      else if (cell.type === 1) ctx.fillStyle = '#EEDFCE'
      else ctx.fillStyle = '#F8F2E5'
      ctx.fillRect(x, y, cellSize - 1, cellSize - 1)
    })

    // 绣成印
    ctx.save()
    ctx.translate(gx + gridSize - 44, gy - 34)
    ctx.rotate(-0.1)
    ctx.strokeStyle = 'rgba(156,74,60,0.7)'
    ctx.lineWidth = 3
    ctx.strokeRect(-42, -30, 84, 60)
    ctx.fillStyle = 'rgba(156,74,60,0.85)'
    ctx.font = '500 26px "Noto Serif SC", "Songti SC", serif'
    ctx.textAlign = 'center'
    ctx.fillText('绣 成', 0, 10)
    ctx.restore()

    // 配色图例
    const legendY = gy + gridSize + 82
    const legendWidth = 150
    const legendStart = W / 2 - legendWidth * (usedColors.value.length - 1) / 2
    usedColors.value.forEach((hex, index) => {
      const name = palette.find((color) => color.hex === hex)?.name || '丝线'
      const cx = legendStart + index * legendWidth
      ctx.fillStyle = hex
      ctx.beginPath()
      ctx.arc(cx - 26, legendY, 7, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#45443D'
      ctx.font = '400 19px "Noto Sans SC", "PingFang SC", sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(name, cx - 12, legendY + 7)
    })

    // 评语与落款
    ctx.textAlign = 'center'
    ctx.fillStyle = '#7E5C41'
    ctx.font = '500 24px "Noto Serif SC", "Songti SC", serif'
    ctx.fillText(`配色 · ${rating.value.tier}`, W / 2, legendY + 62)

    ctx.fillStyle = '#6E6B61'
    ctx.font = '400 18px "Noto Sans SC", "PingFang SC", sans-serif'
    ctx.fillText(`共 ${goalCells.value.length} 针 · 花瓣用色 ${usedColors.value.length} 种`, W / 2, legendY + 94)

    ctx.strokeStyle = 'rgba(35,36,31,0.12)'
    ctx.beginPath()
    ctx.moveTo(120, H - 112)
    ctx.lineTo(W - 120, H - 112)
    ctx.stroke()

    ctx.fillStyle = '#6E6B61'
    ctx.font = '400 17px "Noto Sans SC", "PingFang SC", sans-serif'
    ctx.fillText('岭南非遗数字展 · 粤绣绣坊 · 课程演示', W / 2, H - 74)

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const now = new Date()
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    link.href = url
    link.download = `五瓣莲绣样-${date}.png`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } finally {
    saving.value = false
  }
}

// 一键演示：逐格落针，便于答辩时快速展示完成态
function runDemo() {
  if (cells.value.some((cell) => cell.color) && !window.confirm('一键演示会清空当前绣样并重新落针，确定继续？')) return
  reset()
  isDemoing.value = true
  const queue = goalCells.value
  let index = 0

  demoTimer = setInterval(() => {
    if (index >= queue.length) {
      stopDemo()
      return
    }
    const cell = queue[index++]
    cell.color = cell.type === 2 ? GOLD : palette[0].hex
  }, 32)
}

onMounted(() => {
  restoreCells()
  window.addEventListener('pointerup', stopDrag)
  window.addEventListener('pointercancel', stopDrag)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerup', stopDrag)
  window.removeEventListener('pointercancel', stopDrag)
  clearTimeout(saveTimer)
  persist()
  stopDemo()
})
</script>

<template>
  <div class="grid gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start lg:gap-14">
    <!-- 绣绷 -->
    <div>
      <div class="mb-3 flex items-center justify-between text-[10px] tracking-[0.16em] text-ink-500">
        <span>绣绷 · 五瓣莲</span>
        <span>{{ GRID }} × {{ GRID }}</span>
      </div>

      <div class="rounded-[3px] border border-[#D5C6AB] bg-[#EFE5D2] p-2 shadow-[0_24px_50px_-32px_rgba(70,55,35,0.55)]">
        <div
          ref="gridRef"
          class="relative cursor-crosshair touch-none select-none rounded-[2px] border border-[#D6C6A9] bg-[#DED2BC] p-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-500"
          role="group"
          tabindex="0"
          aria-label="粤绣绣样绘制区：五瓣莲。使用方向键移动针位，回车或空格落针"
          aria-describedby="stitch-help"
          @keydown="onGridKeydown"
          @pointermove="onGridMove"
        >
          <div
            class="grid"
            :style="{ gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))`, gap: '1px' }"
            aria-hidden="true"
          >
            <div
              v-for="cell in cells"
              :key="cell.id"
              :data-cell-id="cell.id"
              class="relative aspect-square transition-colors duration-200"
              :class="[
                cell.color
                  ? ''
                  : cell.type === 2
                    ? 'bg-[#E7D3B0]'
                    : cell.type === 1
                      ? 'bg-[#EEDFCE]'
                      : 'bg-[#F8F2E5]',
                cursor === cell.id ? 'z-10 outline outline-1 outline-offset-0 outline-zheshi-500/85' : '',
              ]"
              :style="cellStyle(cell)"
              @pointerdown="onPointerDown(cell, $event)"
              @pointerenter="onPointerEnter(cell)"
            >
              <span
                v-if="!cell.color"
                class="absolute left-1/2 top-1/2 h-[2px] w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                :class="cell.type === 0 ? 'bg-[#C3B194]/60' : cell.type === 2 ? 'bg-[#A98650]' : 'bg-[#B3926A]'"
              ></span>
            </div>
          </div>

          <!-- 完成印 -->
          <Transition name="seal">
            <div
              v-if="isComplete"
              class="pointer-events-none absolute right-3 top-3 rotate-[-6deg] border-2 border-[#9C4A3C]/70 bg-[#F6EFE1]/95 px-3 py-1.5 font-serif text-[15px] tracking-[0.2em] text-[#9C4A3C]/85 outline outline-1 outline-offset-2 outline-[#9C4A3C]/25"
              aria-hidden="true"
            >
              绣成
            </div>
          </Transition>
        </div>
      </div>

      <p id="stitch-help" class="mt-4 text-[11px] leading-[1.9] text-ink-500">
        浅色格为绣样底稿，留白格不可落针；钉金模式只落轮廓。按住鼠标或手指拖动可连续落针；键盘操作：方向键移动针位，回车 / 空格落一针。
      </p>

      <p v-if="isComplete" class="mt-2 text-[11px] tracking-[0.12em] text-zheshi-600" role="status">
        {{ mode === 'outline' ? '勾边已完成 · 五瓣莲' : '绣样已完成 · 五瓣莲' }}
      </p>

      <p class="sr-only" aria-live="polite">{{ liveMessage }}</p>
    </div>

    <!-- 操作面板 -->
    <div class="lg:pt-2">
      <div class="hidden lg:block">
        <p class="eyebrow">Stitch Practice</p>
        <h2 class="mt-3 font-serif text-[26px] tracking-[0.08em] text-ink-900 md:text-[30px]">
          绣样 · 五瓣莲
        </h2>
        <p class="mt-4 text-[13.5px] leading-[1.95] text-ink-500">
          以平针铺色，花心以金褐收针。选择一线颜色，在绣格上落针，观察丝线如何在规矩的格子里生成一朵花。
        </p>
      </div>

      <div class="mt-7 border-t border-ink-900/10 pt-6">
        <p class="text-[10px] tracking-[0.18em] text-ink-500">针法</p>
        <div class="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="选择针法">
          <button
            v-for="item in [
              { key: 'flat', name: '平针铺色', note: '整片填色' },
              { key: 'outline', name: '钉金勾边', note: '只落轮廓' },
            ]"
            :key="item.key"
            type="button"
            class="border px-3 py-2.5 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400"
            :class="
              mode === item.key
                ? 'border-zheshi-500 bg-miwhite-50 text-zheshi-700'
                : 'border-ink-900/10 bg-miwhite-50/60 text-ink-500 hover:border-ink-900/25'
            "
            :aria-pressed="mode === item.key"
            :disabled="isDemoing"
            @click="mode = item.key"
          >
            <span class="block font-serif text-[13px] tracking-[0.06em]">{{ item.name }}</span>
            <span class="mt-0.5 block text-[10px] tracking-[0.1em] text-ink-500">{{ item.note }}</span>
          </button>
        </div>
        <p class="mt-2.5 text-[10px] leading-[1.8] text-ink-500">{{ modeHint }}</p>
      </div>

      <div class="mt-6">
        <p class="text-[10px] tracking-[0.18em] text-ink-500">丝线颜色</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <button
            v-for="color in palette"
            :key="color.name"
            type="button"
            class="inline-flex items-center gap-2 border px-3 py-2 text-[11px] tracking-[0.1em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400"
            :class="
              activeColor.name === color.name
                ? 'border-zheshi-500 bg-miwhite-50 text-zheshi-700'
                : 'border-ink-900/10 bg-miwhite-50/60 text-ink-500 hover:border-ink-900/25'
            "
            :aria-pressed="activeColor.name === color.name"
            :disabled="isDemoing"
            @click="activeColor = color"
          >
            <span
              class="h-3 w-3 shrink-0 rounded-full ring-1 ring-inset ring-ink-900/15"
              :style="{ backgroundColor: color.hex }"
              aria-hidden="true"
            ></span>
            {{ color.name }}
          </button>
        </div>
        <p class="mt-2.5 text-[10px] text-ink-500">花心固定用金褐收针</p>
      </div>

      <div class="mt-7">
        <div class="flex items-baseline justify-between">
          <p class="text-[10px] tracking-[0.18em] text-ink-500">落针进度</p>
          <p class="font-serif text-[24px] leading-none text-zheshi-600">
            {{ progress }}<span class="ml-0.5 text-[11px] text-ink-500">%</span>
          </p>
        </div>
        <div class="mt-3 h-[3px] w-full bg-ink-900/10" role="progressbar" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100" aria-label="绣样完成进度">
          <div class="h-full bg-zheshi-500 transition-[width] duration-500 ease-soft" :style="{ width: `${progress}%` }"></div>
        </div>
        <p class="mt-2.5 text-[10.5px] text-ink-500">已落 {{ stitchedCount }} 针，共需 {{ goalCells.length }} 针</p>
      </div>

      <div class="mt-7 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          class="silk-button flex-1 disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="isDemoing"
          @click="runDemo"
        >
          {{ isDemoing ? '正在演示…' : '一键演示' }}
        </button>
        <button
          type="button"
          class="inline-flex flex-1 items-center justify-center rounded-[2px] border border-ink-900/20 px-4 py-3.5 text-[12px] tracking-[0.16em] text-ink-700 transition-colors duration-300 hover:border-ink-900/40 hover:bg-miwhite-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400 disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="isDemoing"
          @click="reset"
        >
          重新起绣
        </button>
      </div>

      <!-- 完成后的配色评语与保存 -->
      <Transition name="seal">
        <div v-if="isComplete" class="mt-6 border border-zheshi-500/30 bg-miwhite-50 px-4 py-4">
          <p class="text-[10px] tracking-[0.18em] text-ink-500">配色评语</p>
          <p class="mt-2 font-serif text-[19px] tracking-[0.08em] text-zheshi-700">{{ rating.tier }}</p>
          <p class="mt-1.5 text-[11.5px] leading-[1.85] text-ink-500">{{ rating.text }}</p>
          <p class="mt-2 text-[10px] text-ink-500">花瓣用色 {{ usedColors.length }} 种 · 共 {{ goalCells.length }} 针</p>
          <button
            type="button"
            class="mt-4 inline-flex w-full items-center justify-center gap-2 border border-ink-900/20 px-4 py-2.5 text-[11px] tracking-[0.16em] text-ink-700 transition-colors duration-300 hover:border-zheshi-500/40 hover:text-zheshi-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400 disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="saving"
            @click="saveImage"
          >
            {{ saving ? '正在生成…' : '保存绣样图' }}
            <svg width="13" height="10" viewBox="0 0 13 10" fill="none" aria-hidden="true">
              <path d="M1 5h10M8 2l3 3-3 3M6 1v8" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
            </svg>
          </button>
        </div>
      </Transition>

      <dl class="mt-7 grid gap-4 border-t border-ink-900/10 pt-6 text-[11.5px] leading-[1.85] text-ink-500">
        <div>
          <dt class="text-[10px] tracking-[0.16em] text-ink-500">配色说明</dt>
          <dd class="mt-1">藕荷、绛红、黛青、金褐四色，取自展馆的低饱和色板，不追求传统粤绣的高对比用色。</dd>
        </div>
        <div>
          <dt class="text-[10px] tracking-[0.16em] text-ink-500">针法示意</dt>
          <dd class="mt-1">平针铺色对应整片填色，钉金勾边只落轮廓；每一格代表一针。真实广绣需按丝理走向排针，此处作了简化。</dd>
        </div>
      </dl>
    </div>
  </div>
</template>

<style scoped>
.seal-enter-active,
.seal-leave-active {
  transition:
    opacity 0.4s ease,
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.seal-enter-from,
.seal-leave-to {
  opacity: 0;
  transform: rotate(-6deg) scale(0.92);
}
</style>
