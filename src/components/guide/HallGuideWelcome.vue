<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { hallGuideWelcome } from '@/data/hallGuide'
import { xiaoyueTiming } from '@/data/xiaoyueTiming'

const props = defineProps({
  context: {
    type: Object,
    default: null,
  },
  // 详情页打开时气泡缩成小卡（保留最新讲解字幕），数字人继续留在详情页上层
  compact: {
    type: Boolean,
    default: false,
  },
})

const bubbleOpen = ref(false)
const mode = ref('welcome')
const title = ref('小粤 · 展馆讲解员')
const tag = ref('3D HALL · 入口')
const text = ref(hallGuideWelcome)
const visibleCount = ref(0)
const speaking = ref(false)
const canSpeak = ref(false)
const voiceOn = ref(true)
const reduced = ref(false)
const guideVideo = ref(null)
const videoFailed = ref(false)
const videoChecked = ref(false)
let videoLoadTimer = 0

const chars = computed(() => Array.from(text.value))
// 讲解进行中才让视频动：音频在播、文字还没出完，或自动播放被拦时的兜底计时都算；结束后回落到首帧静态
const motionHold = ref(false)
const performing = computed(() => bubbleOpen.value && (speaking.value || motionHold.value))
const lastContext = ref(null)
let revealTimer = 0
let closeTimer = 0
let guardTimer = 0
let runId = 0
let audio = null
let rafId = 0
let currentClip = 'welcome'

const clearReveal = () => {
  if (revealTimer) {
    window.clearInterval(revealTimer)
    revealTimer = 0
  }
}

const AUDIO_BASE = '/audio/xiaoyue/'

// 欢迎语与四个展台各有一句预生成音频，按 slot 取文件
const clipKeyFor = (payload) => payload?.slot || 'welcome'

const clearGuard = () => {
  if (guardTimer) {
    window.clearTimeout(guardTimer)
    guardTimer = 0
  }
}

const clearMotion = () => {
  motionHold.value = false
}

const stopTicker = () => {
  if (rafId) {
    window.cancelAnimationFrame(rafId)
    rafId = 0
  }
}

const estimateDuration = () => Math.max(2800, chars.value.length * 210)

const clipSpanMs = () => {
  const known = xiaoyueTiming[currentClip]?.duration
  return known ? known * 1000 : estimateDuration()
}

// 逐词时间轴来自离线生成（edge-tts 的 WordBoundary），念到哪个词，字就出到哪
const revealedAt = (ms) => {
  const words = xiaoyueTiming[currentClip]?.words
  if (words && words.length) {
    let shown = 0
    for (let i = 0; i < words.length; i += 1) {
      if (words[i][0] > ms) break
      shown = words[i][1]
    }
    return shown
  }
  return Math.floor((ms / clipSpanMs()) * chars.value.length)
}

const postReveal = (shown) => {
  if (shown > visibleCount.value) visibleCount.value = Math.min(chars.value.length, shown)
}

// 读到哪里，字就出到哪里：用音频播放进度推进逐字渐显
const startTicker = () => {
  stopTicker()
  const loop = () => {
    rafId = 0
    if (!audio) return
    // 等音频真的走起来了再让人物动，避免人物先动、声音后到
    if (audio.currentTime > 0.02) speaking.value = true
    postReveal(revealedAt(audio.currentTime * 1000))
    if (!audio.paused && !audio.ended) rafId = window.requestAnimationFrame(loop)
  }
  rafId = window.requestAnimationFrame(loop)
}

// 没有音频时（欢迎语静默开场、自动播放被拦、浏览器不支持）按同一份时间轴走计时器
const startRevealFallback = () => {
  clearReveal()
  clearMotion()
  clearGuard()
  motionHold.value = true
  const total = chars.value.length
  const started = performance.now()
  revealTimer = window.setInterval(() => {
    postReveal(revealedAt(performance.now() - started))
    if (visibleCount.value >= total) {
      clearReveal()
      clearMotion()
    }
  }, 60)
}

const stopAudio = () => {
  stopTicker()
  clearGuard()
  clearMotion()
  speaking.value = false
  if (audio) {
    try {
      audio.pause()
      audio.currentTime = 0
    } catch {
      // 音频还没完成 metadata 时不能 seek，忽略即可
    }
  }
}

const playClip = (key) => {
  currentClip = key
  if (!audio) {
    startRevealFallback()
    return
  }
  const currentRun = runId
  audio.muted = !voiceOn.value
  audio.src = `${AUDIO_BASE}${key}.mp3`
  try {
    audio.currentTime = 0
  } catch {
    // 同上
  }
  // 兜底：3.6 秒内既没开播也没把字出完，就按计时器继续，别让画面僵住
  clearGuard()
  guardTimer = window.setTimeout(() => {
    guardTimer = 0
    if (currentRun !== runId) return
    if (!speaking.value && visibleCount.value < chars.value.length) startRevealFallback()
  }, 3600)
  const attempt = audio.play()
  if (attempt && typeof attempt.then === 'function') {
    attempt
      .then(() => {
        if (currentRun !== runId) return
        clearGuard()
        startTicker()
      })
      .catch(() => {
        if (currentRun !== runId) return
        startRevealFallback()
      })
  } else {
    startTicker()
  }
}

const finishReveal = () => {
  clearReveal()
  visibleCount.value = chars.value.length
}

const playGuideVideo = () => {
  const video = guideVideo.value
  if (!video || videoFailed.value) return
  video.play().catch(() => {
    // 自动播放可能被浏览器拦截；海报首帧仍保持静止
  })
}

const stopGuideVideo = () => {
  const video = guideVideo.value
  if (!video) return
  try {
    video.pause()
    if (video.readyState >= 1 && video.currentTime !== 0) video.currentTime = 0
  } catch {
    // 视频尚未完成 metadata 时无法 seek，保留 poster
  }
}

const syncGuideVideo = () => {
  if (performing.value) playGuideVideo()
  else stopGuideVideo()
}

// Safari 等不支持透明 WebM 时，视频可能退化成黑底；读一帧左上角 Alpha 做兜底
const verifyVideoAlpha = () => {
  if (videoChecked.value) return
  videoChecked.value = true
  if (videoLoadTimer) {
    window.clearTimeout(videoLoadTimer)
    videoLoadTimer = 0
  }
  const video = guideVideo.value
  if (!video || !video.videoWidth) return
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 2
    canvas.height = 2
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return
    context.drawImage(video, 0, 0, 2, 2)
    const alpha = context.getImageData(0, 0, 1, 1).data[3]
    if (alpha > 250) videoFailed.value = true
  } catch {
    // 无法检测时保留视频，由 error 事件兜底
  }
}

const onVideoError = () => {
  if (videoLoadTimer) {
    window.clearTimeout(videoLoadTimer)
    videoLoadTimer = 0
  }
  videoFailed.value = true
}

const onVideoLoaded = () => {
  verifyVideoAlpha()
  syncGuideVideo()
}

const start = (payload, { speak: shouldSpeak = true } = {}) => {
  clearTimers()
  stopAudio()
  runId += 1
  bubbleOpen.value = true
  mode.value = payload.mode || 'exhibit'
  title.value = payload.title || '小粤 · 展馆讲解员'
  tag.value = payload.tag || '展馆讲解员'
  text.value = payload.text || hallGuideWelcome
  visibleCount.value = 0
  currentClip = clipKeyFor(payload)

  if (reduced.value) visibleCount.value = chars.value.length

  if (!shouldSpeak || !canSpeak.value) {
    if (!reduced.value) startRevealFallback()
    return
  }
  playClip(clipKeyFor(payload))
}

const clearTimers = () => {
  clearReveal()
  if (closeTimer) {
    window.clearTimeout(closeTimer)
    closeTimer = 0
  }
}

const closeBubble = () => {
  clearTimers()
  stopAudio()
  bubbleOpen.value = false
  mode.value = 'idle'
}

const startWelcome = (shouldSpeak = false) => {
  start(
    {
      title: '小粤 · 展馆讲解员',
      tag: '3D HALL · 入口',
      text: hallGuideWelcome,
      mode: 'welcome',
    },
    { speak: shouldSpeak },
  )
}

const onCharacterClick = () => {
  if (bubbleOpen.value && mode.value === 'exhibit' && lastContext.value) {
    start(lastContext.value)
    return
  }
  if (bubbleOpen.value) {
    closeBubble()
    return
  }
  if (lastContext.value) start(lastContext.value)
  else startWelcome(true)
}

// 静音只关人物的声音：音频继续静默播放，文字和视频节奏都不受影响
const toggleVoice = () => {
  if (!canSpeak.value) return
  voiceOn.value = !voiceOn.value
  if (audio) audio.muted = !voiceOn.value
}

const openAssistant = () => {
  closeBubble()
  window.dispatchEvent(new CustomEvent('lingnan:open-assistant'))
}

// 讲解条目带 detail 时（4 个展台 + 42 幅挂画都有），气泡底部给一个「查看详情」入口
const detailSlot = computed(() => (props.context?.detail ? props.context.slot : ''))
const openDetail = () => {
  if (!detailSlot.value) return
  window.dispatchEvent(
    new CustomEvent('lingnan:hall-open-detail', { detail: { slot: detailSlot.value } }),
  )
}

watch(
  () => props.context,
  (next) => {
    clearTimers()
    if (!next) {
      if (mode.value === 'exhibit') {
        closeTimer = window.setTimeout(() => {
          if (!props.context) closeBubble()
        }, 2400)
      }
      return
    }
    lastContext.value = next
    start(next, { speak: true })
  },
)

watch(performing, () => syncGuideVideo())

onMounted(() => {
  reduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  canSpeak.value = typeof window !== 'undefined' && typeof Audio !== 'undefined'
  audio = new Audio()
  audio.preload = 'auto'
  // speaking 由逐帧检查当前播放位置来置位，不用 play 事件，免得声音还没出人物就先动了
  audio.addEventListener('pause', () => {
    speaking.value = false
  })
  audio.addEventListener('ended', () => {
    stopTicker()
    finishReveal()
    speaking.value = false
  })
  syncGuideVideo()
  videoLoadTimer = window.setTimeout(() => {
    if (videoChecked.value) return
    const video = guideVideo.value
    if (!video || video.readyState < 2 || !video.videoWidth) videoFailed.value = true
  }, 3200)
  window.setTimeout(() => {
    if (!props.context && !bubbleOpen.value) startWelcome(false)
  }, 420)
})

onBeforeUnmount(() => {
  clearTimers()
  stopAudio()
  if (videoLoadTimer) window.clearTimeout(videoLoadTimer)
  audio = null
})
</script>

<template>
  <div
    class="guide-shell pointer-events-none absolute bottom-10 right-3 z-30 flex w-[min(340px,calc(100%_-_1.5rem))] flex-col items-end md:bottom-12 md:right-5"
    :class="{ 'is-compact': compact }"
    aria-label="3D 展馆讲解员小粤"
  >
    <Transition name="guide-bubble" :duration="compact ? 160 : 280">
      <section
        v-if="bubbleOpen"
        class="guide-bubble pointer-events-auto relative mb-3 w-full border border-[#8a9a95]/35 bg-[#dfe4e1] text-[#22312e] shadow-[0_24px_70px_-32px_rgba(34,49,46,0.45)]"
        :class="{ 'is-compact': compact }"
        role="status"
        aria-live="polite"
      >
        <span class="absolute -bottom-[7px] right-11 h-3 w-3 rotate-45 border-b border-r border-[#8a9a95]/35 bg-[#dfe4e1]" aria-hidden="true"></span>

        <div class="flex items-start gap-2 border-b border-[#6f7f7a]/20" :class="compact ? 'px-3 py-2' : 'px-4 py-3'">
          <span class="guide-avatar relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-zheshi-300/30 bg-miwhite-100" :class="compact ? 'h-5 w-5' : 'mt-0.5 h-7 w-7'">
            <img :src="'/images/guide-avatar.webp'" alt="" class="h-full w-full object-cover" />
            <span class="absolute bottom-0 right-0 h-1.5 w-1.5 rounded-full border border-[#dfe4e1] bg-[#9fb996]" aria-hidden="true"></span>
          </span>
          <div class="min-w-0 flex-1">
            <p v-if="!compact" class="text-[8px] uppercase tracking-[0.2em] text-[#5f6f6a]">
              {{ mode === 'welcome' ? '3D HALL · 入口' : '小粤 · 正在讲解' }}
            </p>
            <p class="truncate font-serif tracking-[0.08em] text-[#22312e]" :class="compact ? 'text-[12px]' : 'mt-1 text-[14px]'">{{ title }}</p>
          </div>
          <button
            type="button"
            class="grid shrink-0 place-items-center text-[#5f6f6a] transition-colors hover:text-[#1e2c29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6f7f7a]"
            :class="compact ? 'h-5 w-5' : 'h-7 w-7'"
            aria-label="关闭讲解气泡"
            @click="closeBubble"
          >
            <svg width="11" height="11" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="m3 3 8 8M11 3 3 11" stroke="currentColor" stroke-width="1.1" stroke-linecap="square" />
            </svg>
          </button>
        </div>

        <div :class="compact ? 'px-3 py-2' : 'px-4 py-3'">
          <p class="sr-only">{{ text }}</p>
          <!-- 详情态：直接给静态前两行，不等逐字动画（详情页才是主角，小气泡只报进度） -->
          <p v-if="compact" class="guide-copy text-[10.5px] leading-[1.7] text-[#32423d]">{{ text }}</p>
          <p v-else class="guide-copy text-[11.5px] leading-[1.95] text-[#32423d] sm:text-[12px]" aria-hidden="true">
            <span
              v-for="(char, index) in chars"
              :key="`${index}-${char}`"
              class="guide-char"
              :class="{ 'is-in': index < visibleCount }"
            >{{ char }}</span>
            <span class="guide-caret" :class="{ 'is-on': visibleCount < chars.length }" aria-hidden="true"></span>
          </p>
        </div>

        <div v-if="!compact" class="flex items-center justify-between gap-3 border-t border-[#6f7f7a]/20 px-4 py-2.5">
          <div class="flex min-w-0 items-center gap-3">
            <button
              v-if="canSpeak"
              type="button"
              class="inline-flex items-center gap-1.5 text-[9px] tracking-[0.12em] text-[#546660] transition-colors hover:text-[#1e2c29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6f7f7a]"
              :aria-pressed="voiceOn"
              :aria-label="voiceOn ? '关闭朗读' : '开启朗读'"
              @click="toggleVoice"
            >
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M2 4.5h2L6.5 2v8L4 7.5H2v-3Z" stroke="currentColor" stroke-width="1" stroke-linejoin="round" />
                <path v-if="voiceOn" d="M8 4.2c.7.5 1 1 1 1.8s-.3 1.3-1 1.8M9.5 2.8c1.2.8 1.8 1.9 1.8 3.2s-.6 2.4-1.8 3.2" stroke="currentColor" stroke-width="1" stroke-linecap="round" />
                <path v-else d="m8.5 4 3 4M11.5 4l-3 4" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
              </svg>
              {{ voiceOn ? (speaking ? '朗读中' : '朗读') : '已静音' }}
            </button>
            <span v-else class="text-[9px] tracking-[0.1em] text-[#5f6f6a]/70">图文讲解</span>
            <span class="truncate text-[9px] tracking-[0.08em] text-[#5f6f6a]/60">{{ tag }}</span>
          </div>
          <div class="flex shrink-0 items-center gap-3">
            <button
              v-if="detailSlot"
              type="button"
              class="shrink-0 border-b border-[#2d5a50]/35 pb-px text-[9px] tracking-[0.12em] text-[#2d5a50] transition-colors hover:border-[#1e2c29] hover:text-[#1e2c29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6f7f7a]"
              @click="openDetail"
            >
              查看详情 →
            </button>
            <button
              type="button"
              class="shrink-0 text-[9px] tracking-[0.12em] text-[#2d5a50] transition-colors hover:text-[#1e2c29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6f7f7a]"
              @click="openAssistant"
            >
              问小粤 →
            </button>
          </div>
        </div>
      </section>
    </Transition>

    <div class="relative pointer-events-auto flex flex-col items-center">
      <button
        type="button"
        class="guide-character-button group relative block w-[150px] cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300/80 md:w-[210px]"
        :class="{ 'is-compact': compact }"
        aria-label="小粤，3D 展馆讲解员。点击听讲解"
        @click="onCharacterClick"
      >
        <span class="guide-ground-shadow" aria-hidden="true"></span>
        <video
          v-if="!videoFailed"
          ref="guideVideo"
          class="guide-character guide-character-video block w-full select-none"
          :class="{ 'is-speaking': performing, 'is-idle': !performing }"
          poster="/images/guide-loop-start-silver.webp"
          muted
          loop
          playsinline
          preload="auto"
          aria-hidden="true"
          @error="onVideoError"
          @loadeddata="onVideoLoaded"
          @canplay="syncGuideVideo"
        >
          <source src="/video/guide-loop-silver.webm" type="video/webm; codecs=vp9" />
        </video>
        <img
          v-else
          src="/images/guide-loop-start-silver.webp"
          alt="小粤全身像"
          class="guide-character block w-full select-none"
          :class="{ 'is-speaking': performing, 'is-idle': !performing }"
          decoding="async"
          draggable="false"
        />
      </button>

      <button
        v-if="canSpeak"
        type="button"
        class="guide-audio-toggle"
        :class="{ 'is-muted': !voiceOn }"
        :aria-pressed="voiceOn"
        :aria-label="voiceOn ? '静音讲解' : '开启讲解声音'"
        :title="voiceOn ? '静音讲解' : '开启讲解声音'"
        @click.stop="toggleVoice"
      >
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M2.4 5.3h2.1L7 3.1v7.8L4.5 8.7H2.4V5.3Z" stroke="currentColor" stroke-width="1.05" stroke-linejoin="round" />
          <g v-if="voiceOn">
            <path d="M9.1 4.8c.7.5 1.1 1.1 1.1 1.9s-.4 1.4-1.1 1.9M10.9 3.1c1.2.8 1.9 2 1.9 3.6s-.7 2.8-1.9 3.6" stroke="currentColor" stroke-width="1" stroke-linecap="round" />
          </g>
          <path v-else d="m9.4 5 3.2 4M12.6 5l-3.2 4" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
        </svg>
      </button>

      <div v-if="!compact" class="guide-nameplate pointer-events-auto -mt-1 inline-flex items-center gap-2 border border-miwhite-200/15 bg-daiqing-950/70 px-2.5 py-1.5 text-miwhite-100 backdrop-blur-sm">
        <span class="font-serif text-[10px] tracking-[0.12em]">小粤 · 讲解员</span>
        <span class="h-2.5 w-px bg-miwhite-200/20" aria-hidden="true"></span>
        <button
          type="button"
          class="text-[9px] tracking-[0.1em] text-zheshi-200/80 transition-colors hover:text-zheshi-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300"
          @click="openAssistant"
        >
          问小粤
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.guide-character-button.is-compact {
  width: 96px;
}

@media (min-width: 768px) {
  .guide-character-button.is-compact {
    width: 132px;
  }
}

/* 详情打开：气泡缩成小卡（保留最新一句字幕），数字人仍压在详情页上层 */
.guide-shell.is-compact {
  width: 216px;
}

.guide-bubble.is-compact .guide-copy {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  min-height: 0;
}

@media (max-width: 767px) {
  .guide-shell.is-compact {
    width: 168px;
  }

  /* 手机上只留标题条，避免小气泡压住详情正文 */
  .guide-bubble.is-compact .guide-copy {
    display: none;
  }

  .guide-bubble.is-compact .guide-avatar {
    display: none;
  }
}

.guide-bubble {
  transform-origin: 82% 100%;
}

.guide-bubble-enter-active,
.guide-bubble-leave-active {
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.guide-bubble-enter-from,
.guide-bubble-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.985);
}

.guide-copy {
  min-height: 3.9em;
  white-space: pre-wrap;
  word-break: break-word;
}

.guide-char {
  display: inline-block;
  opacity: 0;
  transform: translateY(3px);
  transition: opacity 0.42s ease, transform 0.42s ease;
}

.guide-char.is-in {
  opacity: 1;
  transform: translateY(0);
}

.guide-caret {
  display: inline-block;
  width: 1px;
  height: 1.05em;
  margin-left: 2px;
  vertical-align: -0.16em;
  background: rgba(38, 56, 52, 0.55);
  opacity: 0;
}

.guide-caret.is-on {
  opacity: 1;
  animation: guide-caret 1.15s steps(2, end) infinite;
}

.guide-character {
  position: relative;
  transform-origin: 50% 100%;
  filter: drop-shadow(0 16px 13px rgba(0, 0, 0, 0.34)) drop-shadow(0 2px 2px rgba(0, 0, 0, 0.26));
  animation: guide-breathe 6.2s ease-in-out infinite;
  transition: filter 0.4s ease;
}

.guide-character-video {
  object-fit: contain;
  background: transparent;
}

.guide-character.is-speaking {
  animation: guide-speak 2.1s ease-in-out infinite;
}

.guide-character.is-idle {
  animation: none;
}

.guide-character-button:hover .guide-character {
  filter: drop-shadow(0 19px 16px rgba(0, 0, 0, 0.38)) drop-shadow(0 2px 2px rgba(0, 0, 0, 0.3));
}

.guide-ground-shadow {
  position: absolute;
  bottom: 4px;
  left: 50%;
  width: 64%;
  height: 16px;
  border-radius: 999px;
  background: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0) 72%);
  filter: blur(3px);
  transform: translateX(-50%);
  pointer-events: none;
}

.guide-audio-toggle {
  position: absolute;
  left: -15px;
  top: 34%;
  z-index: 4;
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 1px solid rgba(239, 230, 214, 0.28);
  border-radius: 999px;
  background: rgba(31, 45, 43, 0.82);
  color: #f1ece1;
  box-shadow: 0 7px 18px -7px rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(8px);
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.guide-audio-toggle:hover {
  transform: translateY(-1px);
  background: rgba(31, 45, 43, 0.95);
}

.guide-audio-toggle.is-muted {
  color: #d8b7a8;
  border-color: rgba(216, 183, 168, 0.32);
}

.guide-nameplate {
  box-shadow: 0 12px 28px -18px rgba(0, 0, 0, 0.8);
}

@keyframes guide-breathe {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-3px) scale(1.004); }
}

@keyframes guide-speak {
  0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
  35% { transform: translateY(-2px) rotate(-0.25deg) scale(1.005); }
  70% { transform: translateY(-1px) rotate(0.2deg) scale(1.003); }
}

@keyframes guide-caret {
  0%, 45% { opacity: 1; }
  46%, 100% { opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .guide-character,
  .guide-character.is-speaking,
  .guide-caret.is-on {
    animation: none;
  }

  .guide-bubble-enter-active,
  .guide-bubble-leave-active,
  .guide-char {
    transition: none;
  }
}

/* 矮屏手机：保证欢迎气泡完整露出，同时给 3D 工具条让位 */
@media (max-width: 480px) and (max-height: 700px) {
  .guide-character-button {
    width: 122px !important;
  }

  .guide-nameplate {
    display: none;
  }

  .guide-copy {
    min-height: 3.4em;
  }

  .guide-shell {
    bottom: 2.5rem;
  }
}
</style>
