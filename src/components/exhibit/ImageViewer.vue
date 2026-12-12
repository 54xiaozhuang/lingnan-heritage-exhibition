<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  images: { type: Array, required: true },
  index: { type: Number, default: 0 },
})
const emit = defineEmits(['close', 'update:index'])

const current = computed(() => props.images[props.index] || props.images[0] || null)
const zoomed = ref(false)
const origin = ref('50% 50%')
const closeButton = ref(null)
const dialogRef = ref(null)
let lastFocus = null

const step = (delta) => {
  const total = props.images.length
  if (!total) return
  zoomed.value = false
  origin.value = '50% 50%'
  emit('update:index', (props.index + delta + total) % total)
}

const onKeydown = (event) => {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    step(-1)
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    step(1)
  } else if (event.key === 'Tab') {
    // 焦点锁在灯箱内，避免 Tab 走到背后的页面
    const nodes = dialogRef.value
      ? [...dialogRef.value.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')].filter(
          (el) => !el.disabled && el.offsetParent !== null
        )
      : []
    if (!nodes.length) return
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }
}

const toggleZoom = () => {
  zoomed.value = !zoomed.value
  if (!zoomed.value) origin.value = '50% 50%'
}

// 放大后以指针位置为原点看细节，松开即回到中心
const onMove = (event) => {
  if (!zoomed.value) return
  const rect = event.currentTarget.getBoundingClientRect()
  const x = ((event.clientX - rect.left) / rect.width) * 100
  const y = ((event.clientY - rect.top) / rect.height) * 100
  origin.value = `${Math.min(100, Math.max(0, x))}% ${Math.min(100, Math.max(0, y))}%`
}

onMounted(async () => {
  lastFocus = document.activeElement
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', onKeydown)
  await nextTick()
  closeButton.value?.focus()
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
  if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="viewer" appear>
      <div
        ref="dialogRef"
        class="fixed inset-0 z-[80] flex flex-col bg-daiqing-950 text-miwhite-100"
        role="dialog"
        aria-modal="true"
        :aria-label="`展品影像：${current ? current.caption : ''}`"
      >
        <!-- 顶栏 -->
        <div class="flex shrink-0 items-center justify-between border-b border-miwhite-200/10 px-5 py-3.5 md:px-8">
          <p class="text-[10px] tracking-[0.2em] text-miwhite-200/70">
            展品影像
            <span class="mx-2 text-miwhite-200/30" aria-hidden="true">·</span>
            {{ index + 1 }} / {{ images.length }}
          </p>
          <button
            ref="closeButton"
            type="button"
            class="inline-flex items-center gap-2 px-2 py-1 text-[11px] tracking-[0.16em] text-miwhite-200/80 transition-colors duration-300 hover:text-miwhite-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300/70"
            @click="emit('close')"
          >
            关闭
            <span class="hidden text-[10px] text-miwhite-200/45 sm:inline">Esc</span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" stroke-width="1.1" />
            </svg>
          </button>
        </div>

        <!-- 图像区 -->
        <div class="relative flex min-h-0 flex-1 items-center justify-center px-4 py-4 md:px-16" @click.self="emit('close')">
          <button
            v-if="images.length > 1"
            type="button"
            class="absolute left-2 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-miwhite-200/20 text-miwhite-200/80 transition-colors duration-300 hover:border-miwhite-200/45 hover:text-miwhite-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300/70 md:left-5"
            aria-label="上一张"
            @click="step(-1)"
          >
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true">
              <path d="M15 5H1M5 1L1 5l4 4" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
            </svg>
          </button>

          <figure
            class="flex h-full max-h-full max-w-full flex-col items-center justify-center"
            @click.stop
          >
            <div
              class="relative overflow-hidden"
              :class="zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'"
              @click="toggleZoom"
              @mousemove="onMove"
            >
              <img
                v-if="current"
                :src="current.src"
                :alt="current.alt"
                class="block max-h-[calc(100svh-13rem)] w-auto max-w-full select-none object-contain shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] transition-transform duration-500 ease-soft"
                :style="{ transform: zoomed ? 'scale(1.9)' : 'scale(1)', transformOrigin: origin }"
                draggable="false"
              />
            </div>
          </figure>

          <button
            v-if="images.length > 1"
            type="button"
            class="absolute right-2 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-miwhite-200/20 text-miwhite-200/80 transition-colors duration-300 hover:border-miwhite-200/45 hover:text-miwhite-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300/70 md:right-5"
            aria-label="下一张"
            @click="step(1)"
          >
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true">
              <path d="M1 5h14M11 1l4 4-4 4" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
            </svg>
          </button>
        </div>

        <!-- 底部说明 -->
        <div class="shrink-0 border-t border-miwhite-200/10 px-5 py-5 md:px-8">
          <div class="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="text-[12.5px] leading-[1.9] text-miwhite-200/85">{{ current ? current.caption : '' }}</p>
              <p class="mt-1 text-[10px] tracking-[0.12em] text-miwhite-200/45">
                影像取自公开资料，仅作课程演示 · 点击图像可放大查看细节
              </p>
            </div>
            <button
              type="button"
              class="inline-flex shrink-0 items-center gap-2 self-start border border-miwhite-200/25 px-3.5 py-2 text-[10px] tracking-[0.14em] text-miwhite-200/80 transition-colors duration-300 hover:border-miwhite-200/50 hover:text-miwhite-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300/70 sm:self-auto"
              :aria-pressed="zoomed"
              @click="toggleZoom"
            >
              {{ zoomed ? '复原' : '放大细部' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.viewer-enter-active,
.viewer-leave-active {
  transition: opacity 0.32s ease;
}
.viewer-enter-from,
.viewer-leave-to {
  opacity: 0;
}
</style>
