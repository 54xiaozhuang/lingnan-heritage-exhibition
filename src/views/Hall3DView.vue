<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import HallGuideWelcome from '@/components/guide/HallGuideWelcome.vue'
import { hallGuideSlots } from '@/data/hallGuide'

// 3D 展馆独立页面：用 iframe 保留用户提供的单文件 Three.js 展厅。
// 讲解只由点击触发：点展厅里的展台或墙上画框，iframe 发 lingnan:hall-select，小粤据此讲解；
// 气泡里的「查看详情」再转回 iframe，打开「左三维 / 右文字」或「照片 / 文字」的详情窗口。
const hallSrc = `${import.meta.env.BASE_URL}hall-3d/index.html`
const hallFrame = ref(null)
const guideContext = ref(null)
const detailOpen = ref(false)

const onHallMessage = (event) => {
  if (event.origin !== window.location.origin) return
  if (event.source !== hallFrame.value?.contentWindow) return
  const data = event.data
  if (!data || typeof data.type !== 'string') return

  if (data.type === 'lingnan:hall-detail-open') {
    detailOpen.value = true
    // 不清空 guideContext：气泡缩成小卡留在详情之上，小粤与语音继续
    return
  }

  if (data.type === 'lingnan:hall-detail-close') {
    detailOpen.value = false
    return
  }

  // 只响应点击选中；走近 / 离开的旧信号一律忽略。
  // 详情态也接收：点击会先开详情，再发 select，小粤在详情上层继续讲，气泡保持收起
  if (data.type !== 'lingnan:hall-select') return

  const info = hallGuideSlots[data.slot]
  if (!info) return
  const apply = () => {
    guideContext.value = { ...info, slot: data.slot, source: 'click' }
  }
  // 详情已开时等一帧，让 compact 先生效，气泡不会先以全尺寸闪出来
  if (detailOpen.value) nextTick(apply)
  else apply()
}

const onOpenDetail = (event) => {
  const slot = event.detail?.slot
  if (!slot || !hallFrame.value?.contentWindow) return
  hallFrame.value.contentWindow.postMessage(
    { type: 'lingnan:hall-open-detail', slot },
    window.location.origin,
  )
}

onMounted(() => {
  window.addEventListener('message', onHallMessage)
  window.addEventListener('lingnan:hall-open-detail', onOpenDetail)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', onHallMessage)
  window.removeEventListener('lingnan:hall-open-detail', onOpenDetail)
})
</script>

<template>
  <section class="relative overflow-hidden bg-daiqing-950 pt-16 lg:pt-[112px]" aria-labelledby="hall-title">
    <h1 id="hall-title" class="sr-only">3D 展馆 · 岭南非遗展厅</h1>

    <div class="relative h-[calc(100svh-4rem)] w-full overflow-hidden lg:h-[calc(100svh-112px)]">
      <iframe
        ref="hallFrame"
        :src="hallSrc"
        title="岭南非遗 3D 展厅"
        class="absolute inset-0 h-full w-full border-0"
        loading="eager"
        allow="fullscreen"
        allowfullscreen
      ></iframe>

      <!-- 详情页打开时气泡缩成小卡（仍显示讲解字幕），数字人继续留在详情页上层 -->
      <HallGuideWelcome :compact="detailOpen" :context="guideContext" />

      <a
        v-if="!detailOpen"
        :href="hallSrc"
        target="_blank"
        rel="noopener"
        class="absolute right-3 top-3 z-10 inline-flex items-center gap-2 border border-miwhite-200/20 bg-daiqing-950/55 px-3 py-2 text-[11px] tracking-[0.12em] text-miwhite-100/80 backdrop-blur-sm transition-colors duration-300 hover:border-zheshi-400/60 hover:text-miwhite-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300/70 md:right-5 md:top-5"
      >
        全屏打开
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M4 1h7v7M11 1 5.5 6.5M9 8v3H1V3h3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
        </svg>
      </a>
    </div>
  </section>
</template>
