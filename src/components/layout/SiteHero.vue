<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { exhibitionInfo } from '@/data/exhibits'

// 极轻的视差：背景比页面慢 0.12 倍，最多位移 72px，不做缩放与模糊
const bgRef = ref(null)
let frame = 0
let enabled = false

const update = () => {
  frame = 0
  const y = window.scrollY
  if (bgRef.value) {
    const offset = Math.min(y * 0.12, 72)
    bgRef.value.style.transform = `translate3d(0, ${offset}px, 0)`
  }
}

const onScroll = () => {
  if (frame) return
  frame = requestAnimationFrame(update)
}

onMounted(() => {
  enabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!enabled) return
  window.addEventListener('scroll', onScroll, { passive: true })
  update()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  if (frame) cancelAnimationFrame(frame)
})
</script>

<template>
  <section
    class="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-daiqing-950"
    aria-label="展览首屏"
  >
    <!-- 全屏背景：香云纱晒莨场，压暗降饱和，保持展馆的沉静 -->
    <div class="absolute inset-x-0 -top-[8%] h-[116%] will-change-transform" aria-hidden="true">
      <img
        ref="bgRef"
        src="/images/hero-field.webp"
        alt=""
        aria-hidden="true"
        fetchpriority="high"
        class="h-full w-full object-cover object-center [filter:saturate(0.4)_brightness(0.62)_contrast(1.06)]"
      />
    </div>
    <div class="absolute inset-0 bg-gradient-to-b from-daiqing-950/80 via-daiqing-950/60 to-daiqing-950/90" aria-hidden="true"></div>
    <div
      class="absolute inset-0 bg-[radial-gradient(ellipse_62%_54%_at_50%_50%,rgba(19,24,22,0.82)_0%,rgba(19,24,22,0.45)_56%,rgba(19,24,22,0)_84%)]"
      aria-hidden="true"
    ></div>
    <div class="absolute inset-0 vignette" aria-hidden="true"></div>

    <!-- 内容 -->
    <div class="hero-glow relative z-10 w-full px-5 pb-32 pt-32 text-center md:pb-36 md:pt-40">
      <div class="mx-auto max-w-3xl">
        <p class="animate-rise font-serif text-[15px] tracking-[0.42em] text-white/90 [animation-delay:60ms] sm:text-[17px]">
          岭南非物质文化遗产数字展
        </p>
        <p class="mt-2 animate-rise text-[10px] uppercase tracking-[0.34em] text-white/55 [animation-delay:120ms]">
          Lingnan Intangible Heritage
        </p>

        <h1
          class="mt-8 animate-rise font-serif text-[46px] leading-[1.25] tracking-[0.3em] text-white [animation-delay:200ms] sm:text-[62px] md:mt-10 md:text-[78px]"
        >
          物以载道
        </h1>

        <p class="mt-5 animate-rise font-serif text-[13px] tracking-[0.34em] text-white/75 [animation-delay:280ms] sm:text-[15px]">
          技以传心 · 岭南工巧
        </p>
        <p class="mt-2 animate-rise text-[10px] uppercase tracking-[0.3em] text-white/45 [animation-delay:320ms]">
          Memory of Lingnan Crafts
        </p>

        <!-- 朱砂方印：仿官网专题页的印章 -->
        <div class="mt-8 flex animate-rise justify-center [animation-delay:380ms]">
          <span
            class="grid h-14 w-14 grid-cols-2 place-items-center rounded-[2px] bg-ihred-500 p-1 font-serif text-[13px] leading-none text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.55)]"
            aria-hidden="true"
          >
            <span>岭</span><span>南</span><span>非</span><span>遗</span>
          </span>
        </div>

        <div
          class="mt-9 flex animate-rise flex-col items-center justify-center gap-4 [animation-delay:460ms] sm:flex-row sm:gap-6"
        >
          <RouterLink to="/exhibits" class="ih-pill w-full sm:w-auto">进入</RouterLink>
          <RouterLink
            to="/#map"
            class="inline-flex items-center gap-2 text-[13px] tracking-[0.2em] text-white/80 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            按地图看展
            <svg width="15" height="8" viewBox="0 0 15 8" fill="none" aria-hidden="true">
              <path d="M0 4h13M10 1l3 3-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
            </svg>
          </RouterLink>
          <RouterLink
            to="/stitch"
            class="inline-flex items-center gap-2 text-[13px] tracking-[0.2em] text-white/80 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            粤绣互动
            <svg width="15" height="8" viewBox="0 0 15 8" fill="none" aria-hidden="true">
              <path d="M0 4h13M10 1l3 3-3 3" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
            </svg>
          </RouterLink>
        </div>
      </div>
    </div>

    <!-- 底部：菱形页码点 + 展览信息 -->
    <div class="absolute inset-x-0 bottom-0 z-10">
      <div class="flex items-center justify-center gap-4 pb-5" aria-hidden="true">
        <span class="h-2.5 w-2.5 rotate-45 border border-white/45"></span>
        <span class="h-2.5 w-2.5 rotate-45 border border-white/45"></span>
        <span class="h-2.5 w-2.5 rotate-45 bg-white"></span>
        <span class="h-2.5 w-2.5 rotate-45 border border-white/45"></span>
        <span class="h-2.5 w-2.5 rotate-45 border border-white/45"></span>
      </div>
      <div class="hidden border-t border-white/10 sm:block">
        <div class="container-museum flex items-center justify-between py-4">
          <span class="text-[10px] tracking-[0.18em] text-white/60">{{ exhibitionInfo.edition }}</span>
          <span class="hidden text-[10px] tracking-[0.18em] text-white/60 sm:block">
            {{ exhibitionInfo.period }}
          </span>
          <a
            href="#preface"
            class="group inline-flex items-center gap-2 text-[10px] tracking-[0.18em] text-white/60 transition-colors duration-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            向下浏览
            <span class="block h-5 w-px bg-white/25 transition-colors duration-300 group-hover:bg-white/70" aria-hidden="true"></span>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
