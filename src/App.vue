<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppNavbar from '@/components/layout/AppNavbar.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import VisitorAssistant from '@/components/guide/VisitorAssistant.vue'
import { useAuth } from '@/composables/useAuth'

const route = useRoute()
const { refresh: refreshAuth } = useAuth()
// 3D 展馆为沉浸页：保留顶部导航，隐藏页脚、进度线与回顶按钮
const immersive = computed(() => route.name === 'hall3d')

const showTop = ref(false)
const readProgress = ref(0)
let frame = 0

// 滚动回调合并到一帧内，避免频繁触发布局计算
const measure = () => {
  const doc = document.documentElement
  const max = doc.scrollHeight - window.innerHeight
  readProgress.value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
  showTop.value = window.scrollY > 900
}

const onScroll = () => {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    measure()
  })
}

onMounted(() => {
  measure()
  // 本地 token 换回最新用户信息，失效则自动退出
  refreshAuth()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  if (frame) cancelAnimationFrame(frame)
})

const backToTop = () => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
}
</script>

<template>
  <a href="#main" class="skip-link">跳到主要内容</a>

  <!-- 阅读进度：一条极细的赭石线，标出观展位置 -->
  <div v-if="!immersive" class="pointer-events-none fixed inset-x-0 top-0 z-[60] h-px bg-transparent" aria-hidden="true">
    <div
      class="h-full origin-left bg-zheshi-500/55"
      data-read-progress
      :style="{ transform: `scaleX(${readProgress})`, transition: 'transform 0.12s linear' }"
    ></div>
  </div>

  <AppNavbar />

  <main id="main" tabindex="-1" class="min-h-screen focus:outline-none">
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </main>

  <AppFooter v-if="!immersive" />

  <!-- 右下角讲解员：3D 页隐藏悬浮按钮，由入口迎宾卡触发 -->
  <VisitorAssistant :hide-trigger="immersive" />

  <!-- 回到顶部：仅滚动一定距离后出现；位于问答入口上方 -->
  <button
    v-if="!immersive"
    type="button"
    class="fixed bottom-24 right-5 z-40 grid h-11 w-11 place-items-center rounded-full border border-ink-900/15 bg-miwhite-50/85 text-ink-700 shadow-[0_10px_30px_-16px_rgba(27,33,31,0.5)] backdrop-blur-sm transition-all duration-500 ease-soft hover:border-zheshi-500/40 hover:text-zheshi-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400 sm:bottom-5"
    :class="showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'"
    :tabindex="showTop ? 0 : -1"
    :aria-hidden="!showTop"
    aria-label="回到页面顶部"
    @click="backToTop"
  >
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 13V3.5M3.5 8L8 3.5l4.5 4.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="square" />
    </svg>
  </button>
</template>
