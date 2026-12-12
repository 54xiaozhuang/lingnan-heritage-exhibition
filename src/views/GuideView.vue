<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { guideChapters, guideTotalLabel } from '@/data/guideChapters'
import { exhibits } from '@/data/exhibits'

const chapters = guideChapters
const activeIndex = ref(0)
const activeChapter = computed(() => chapters[activeIndex.value])
const audioRef = ref(null)
const videoRef = ref(null)
const isPlaying = ref(false)
const videoPaused = ref(true)
const audioCurrent = ref(0)
const audioDuration = ref(0)
const audioError = ref(false)

const displayDuration = computed(
  () => audioDuration.value || activeChapter.value.durationSeconds || 0
)
const progress = computed(() => {
  if (!displayDuration.value) return 0
  return Math.min(100, Math.max(0, (audioCurrent.value / displayDuration.value) * 100))
})

const relatedExhibits = computed(() =>
  (activeChapter.value.related || [])
    .map((slug) => exhibits.find((item) => item.slug === slug))
    .filter(Boolean)
)

const formatTime = (value) => {
  const seconds = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

const loadChapter = async (index, autoplay = true) => {
  const audio = audioRef.value
  if (!audio) return
  const nextIndex = Math.max(0, Math.min(chapters.length - 1, index))
  const same = nextIndex === activeIndex.value

  if (!same) {
    activeIndex.value = nextIndex
    audioCurrent.value = 0
    audioDuration.value = 0
    audioError.value = false
    await nextTick()
    audio.load()
  }

  if (autoplay) {
    try {
      await audio.play()
    } catch {
      isPlaying.value = false
    }
  }
}

const playChapter = (index) => {
  const audio = audioRef.value
  if (index === activeIndex.value && audio && !audio.paused) {
    audio.pause()
    return
  }
  loadChapter(index, true)
}

const togglePlay = async () => {
  const audio = audioRef.value
  if (!audio) return
  if (audio.paused) {
    if (audio.ended || (audio.duration && audio.currentTime >= audio.duration - 0.05)) {
      audio.currentTime = 0
    }
    try {
      await audio.play()
    } catch {
      isPlaying.value = false
    }
  } else {
    audio.pause()
  }
}

const seek = (event) => {
  const audio = audioRef.value
  if (!audio) return
  const next = Number(event.target.value)
  audio.currentTime = next
  audioCurrent.value = next
}

const goPrev = () => {
  if (activeIndex.value > 0) loadChapter(activeIndex.value - 1)
}

const goNext = () => {
  if (activeIndex.value < chapters.length - 1) loadChapter(activeIndex.value + 1)
}

const onTimeUpdate = () => {
  audioCurrent.value = audioRef.value?.currentTime || 0
}

const onLoadedMetadata = () => {
  audioDuration.value = audioRef.value?.duration || 0
}

const onEnded = () => {
  isPlaying.value = false
  audioCurrent.value = displayDuration.value
  if (activeIndex.value < chapters.length - 1) {
    loadChapter(activeIndex.value + 1)
  }
}

const toggleVideo = async () => {
  const video = videoRef.value
  if (!video) return
  if (video.paused) {
    try {
      await video.play()
      videoPaused.value = false
    } catch {
      videoPaused.value = true
    }
  } else {
    video.pause()
    videoPaused.value = true
  }
}

onMounted(async () => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    videoPaused.value = true
    return
  }
  try {
    await videoRef.value?.play()
    videoPaused.value = false
  } catch {
    videoPaused.value = true
  }
})

onBeforeUnmount(() => {
  audioRef.value?.pause()
  videoRef.value?.pause()
})
</script>

<template>
  <div class="min-h-screen bg-daiqing-950 pb-20 pt-24 text-miwhite-100 md:pb-28 md:pt-28">
    <div class="container-museum">
      <nav class="text-[10px] tracking-[0.16em] text-miwhite-200/55" aria-label="面包屑">
        <RouterLink to="/" class="transition-colors hover:text-miwhite-50">首页</RouterLink>
        <span class="mx-2 text-miwhite-200/25" aria-hidden="true">/</span>
        <span class="text-miwhite-200/80">数字人讲解</span>
      </nav>

      <!-- 页首 -->
      <div class="mt-8 grid gap-8 md:mt-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
        <div v-reveal>
          <p class="eyebrow-light">Digital Guide · 数字讲解</p>
          <h1 class="mt-5 font-serif text-[34px] leading-[1.35] tracking-widecn text-miwhite-50 md:text-[50px]">
            跟着小粤，慢慢看展
          </h1>
          <p class="mt-5 max-w-xl text-[14px] leading-[2.05] text-miwhite-200/70 md:text-[15px]">
            一个会动的小讲解员，用四段短讲带你认识粤绣、枫溪通花瓷和醒狮。画面循环，声音可以随时暂停；想细看哪一件，再回到展品里。
          </p>
        </div>

        <dl class="grid grid-cols-3 gap-4 border-t border-miwhite-200/15 pt-6 lg:mb-1">
          <div>
            <dt class="font-serif text-[26px] leading-none text-zheshi-200">14</dt>
            <dd class="mt-2 text-[10px] tracking-[0.12em] text-miwhite-200/55">件展品</dd>
          </div>
          <div>
            <dt class="font-serif text-[26px] leading-none text-zheshi-200">04</dt>
            <dd class="mt-2 text-[10px] tracking-[0.12em] text-miwhite-200/55">节短讲</dd>
          </div>
          <div>
            <dt class="font-serif text-[26px] leading-none text-zheshi-200">01:26</dt>
            <dd class="mt-2 text-[10px] tracking-[0.12em] text-miwhite-200/55">总时长</dd>
          </div>
        </dl>
      </div>

      <!-- 讲解主体：左侧循环画面，右侧章节与讲稿 -->
      <div class="mt-12 grid gap-10 md:mt-16 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-16">
        <section aria-label="数字讲解员小粤的循环动画" class="lg:sticky lg:top-28 lg:self-start">
          <div class="relative mx-auto w-full max-w-[560px]">
            <div class="pointer-events-none absolute -inset-3 border border-miwhite-200/10" aria-hidden="true"></div>

            <div class="relative border border-miwhite-200/20 bg-miwhite-100 p-2.5 shadow-[0_30px_80px_-36px_rgba(0,0,0,0.75)] md:p-3">
              <div class="relative aspect-square overflow-hidden bg-miwhite-200">
                <video
                  ref="videoRef"
                  class="h-full w-full object-cover"
                  src="/video/digital-guide.mp4"
                  poster="/images/digital-guide-poster.jpg"
                  autoplay
                  muted
                  loop
                  playsinline
                  preload="metadata"
                  aria-label="数字讲解员小粤的循环动画"
                  @play="videoPaused = false"
                  @pause="videoPaused = true"
                ></video>

                <div class="pointer-events-none absolute inset-0 vignette opacity-60" aria-hidden="true"></div>

                <div class="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
                  <span class="border border-daiqing-950/10 bg-miwhite-50/85 px-2.5 py-1.5 text-[9px] tracking-[0.14em] text-ink-700 backdrop-blur-sm whitespace-nowrap md:text-[10px]">
                    数字讲解员 · 小粤
                  </span>
                  <span class="border border-miwhite-50/20 bg-daiqing-950/65 px-2.5 py-1.5 font-serif text-[9px] tracking-[0.16em] text-miwhite-100 backdrop-blur-sm whitespace-nowrap">
                    LOOP · 00:05
                  </span>
                </div>

                <button
                  v-if="videoPaused"
                  type="button"
                  class="absolute inset-0 grid place-items-center bg-daiqing-950/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zheshi-300"
                  aria-label="播放数字讲解员循环画面"
                  @click="toggleVideo"
                >
                  <span class="grid h-16 w-16 place-items-center rounded-full border border-miwhite-50/50 bg-daiqing-950/55 text-miwhite-50 backdrop-blur-sm">
                    <svg width="18" height="20" viewBox="0 0 18 20" fill="none" aria-hidden="true">
                      <path d="M3 2.5 15.5 10 3 17.5V2.5Z" fill="currentColor" />
                    </svg>
                  </span>
                </button>

                <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-daiqing-950/80 via-daiqing-950/35 to-transparent p-4 pt-16">
                  <div class="flex items-end justify-between gap-4">
                    <div class="min-w-0">
                      <p class="text-[9px] uppercase tracking-[0.2em] text-miwhite-200/60">
                        {{ videoPaused ? '画面已暂停' : '循环画面 · 讲解中' }}
                      </p>
                      <p class="mt-1 truncate font-serif text-[15px] tracking-[0.06em] text-miwhite-50">
                        {{ activeChapter.title }}
                      </p>
                    </div>
                    <button
                      type="button"
                      class="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-miwhite-200/30 bg-daiqing-950/35 text-miwhite-100 backdrop-blur-sm transition-colors hover:border-miwhite-100/60 hover:bg-daiqing-950/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300"
                      :aria-label="videoPaused ? '播放循环画面' : '暂停循环画面'"
                      @click="toggleVideo"
                    >
                      <svg v-if="videoPaused" width="11" height="13" viewBox="0 0 11 13" fill="none" aria-hidden="true">
                        <path d="M1.5 1.5 9.5 6.5 1.5 11.5V1.5Z" fill="currentColor" />
                      </svg>
                      <svg v-else width="11" height="13" viewBox="0 0 11 13" fill="none" aria-hidden="true">
                        <rect x="1.5" y="1.5" width="2.5" height="10" fill="currentColor" />
                        <rect x="7" y="1.5" width="2.5" height="10" fill="currentColor" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p class="mx-auto mt-5 max-w-[560px] text-[10px] leading-[1.9] tracking-[0.08em] text-miwhite-200/45">
            5 秒循环画面已做首尾淡化；讲解声音为合成语音，正式展出可替换为长版实拍或录音。
          </p>
        </section>

        <section aria-labelledby="guide-chapters-title" class="min-w-0">
          <div class="flex items-end justify-between gap-4 border-b border-miwhite-200/15 pb-3">
            <div>
              <p class="text-[10px] uppercase tracking-[0.22em] text-miwhite-200/45">Chapters</p>
              <h2 id="guide-chapters-title" class="mt-2 font-serif text-[24px] tracking-widecn text-miwhite-50 md:text-[28px]">
                讲解章节
              </h2>
            </div>
            <span class="shrink-0 text-[10px] tracking-[0.12em] text-miwhite-200/45">{{ guideTotalLabel }}</span>
          </div>

          <ol class="mt-2">
            <li v-for="(chapter, index) in chapters" :key="chapter.id">
              <button
                type="button"
                class="group flex w-full items-center gap-4 border-b border-miwhite-200/10 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zheshi-300"
                :class="index === activeIndex ? 'text-miwhite-50' : 'text-miwhite-200/70 hover:text-miwhite-100'"
                :aria-current="index === activeIndex ? 'true' : undefined"
                :aria-label="`播放第 ${index + 1} 节：${chapter.title}`"
                @click="playChapter(index)"
              >
                <span
                  class="w-6 shrink-0 font-serif text-[11px] tracking-[0.08em]"
                  :class="index === activeIndex ? 'text-zheshi-200' : 'text-miwhite-200/35'"
                >
                  {{ chapter.no }}
                </span>
                <span class="min-w-0 flex-1">
                  <span class="flex items-center gap-2">
                    <span class="line-clamp-2 font-serif text-[17px] leading-snug tracking-[0.05em]">{{ chapter.title }}</span>
                    <span
                      v-if="index === activeIndex && isPlaying"
                      class="inline-flex h-3 shrink-0 items-end gap-[2px]"
                      aria-label="正在播放"
                    >
                      <span class="sound-bar h-1.5 w-[2px] bg-zheshi-300"></span>
                      <span class="sound-bar h-2.5 w-[2px] bg-zheshi-300 [animation-delay:120ms]"></span>
                      <span class="sound-bar h-2 w-[2px] bg-zheshi-300 [animation-delay:240ms]"></span>
                    </span>
                  </span>
                  <span class="mt-1 block text-[10.5px] leading-relaxed tracking-[0.04em] text-miwhite-200/45">{{ chapter.summary }}</span>
                </span>
                <span class="shrink-0 text-[10px] tabular-nums tracking-[0.08em] text-miwhite-200/35">{{ chapter.duration }}</span>
                <span
                  class="grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-colors"
                  :class="index === activeIndex ? 'border-zheshi-300/60 text-zheshi-200' : 'border-miwhite-200/15 text-miwhite-200/35 group-hover:border-miwhite-200/35'"
                  aria-hidden="true"
                >
                  <svg v-if="index === activeIndex && isPlaying" width="8" height="9" viewBox="0 0 8 9" fill="none">
                    <rect x="1" y="1" width="1.6" height="7" fill="currentColor" />
                    <rect x="5.4" y="1" width="1.6" height="7" fill="currentColor" />
                  </svg>
                  <svg v-else width="8" height="9" viewBox="0 0 8 9" fill="none">
                    <path d="M1 1.2 7 4.5 1 7.8V1.2Z" fill="currentColor" />
                  </svg>
                </span>
              </button>
            </li>
          </ol>

          <!-- 当前讲稿与播放控制 -->
          <div class="mt-7 border border-miwhite-200/15 bg-miwhite-100/[0.045] p-5 md:p-6">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-[9px] uppercase tracking-[0.2em] text-zheshi-200/65">Transcript · 本节讲解</p>
                <p class="mt-2 font-serif text-[18px] tracking-[0.05em] text-miwhite-50">{{ activeChapter.title }}</p>
              </div>
              <button
                type="button"
                class="inline-flex items-center gap-2 border border-zheshi-300/45 px-4 py-2 text-[11px] tracking-[0.14em] text-zheshi-100 transition-colors hover:border-zheshi-200 hover:bg-zheshi-300/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300"
                @click="togglePlay"
              >
                <svg v-if="isPlaying" width="9" height="10" viewBox="0 0 9 10" fill="none" aria-hidden="true">
                  <rect x="1" y="1" width="2" height="8" fill="currentColor" />
                  <rect x="6" y="1" width="2" height="8" fill="currentColor" />
                </svg>
                <svg v-else width="9" height="10" viewBox="0 0 9 10" fill="none" aria-hidden="true">
                  <path d="M1 1.2 8 5 1 8.8V1.2Z" fill="currentColor" />
                </svg>
                {{ isPlaying ? '暂停' : '播放本节' }}
              </button>
            </div>

            <p class="mt-4 text-[13.5px] leading-[2.05] text-miwhite-200/80" aria-live="polite">
              {{ activeChapter.text }}
            </p>

            <div class="mt-5">
              <div class="relative h-px bg-miwhite-200/15" aria-hidden="true">
                <span class="absolute inset-y-0 left-0 bg-zheshi-300/80" :style="{ width: `${progress}%` }"></span>
              </div>
              <input
                type="range"
                class="guide-range mt-3 w-full"
                min="0"
                :max="displayDuration || 0"
                step="0.1"
                :value="audioCurrent"
                aria-label="讲解音频进度"
                @input="seek"
              />
              <div class="flex items-center justify-between text-[10px] tabular-nums tracking-[0.08em] text-miwhite-200/40">
                <span>{{ formatTime(audioCurrent) }}</span>
                <span>{{ formatTime(displayDuration) }}</span>
              </div>
            </div>

            <div class="mt-4 flex items-center gap-4 border-t border-miwhite-200/10 pt-4">
              <button
                type="button"
                class="text-[11px] tracking-[0.12em] text-miwhite-200/55 transition-colors hover:text-miwhite-50 disabled:cursor-not-allowed disabled:opacity-30"
                :disabled="activeIndex === 0"
                @click="goPrev"
              >
                ← 上一节
              </button>
              <span class="h-3 w-px bg-miwhite-200/15" aria-hidden="true"></span>
              <button
                type="button"
                class="text-[11px] tracking-[0.12em] text-miwhite-200/55 transition-colors hover:text-miwhite-50 disabled:cursor-not-allowed disabled:opacity-30"
                :disabled="activeIndex === chapters.length - 1"
                @click="goNext"
              >
                下一节 →
              </button>
              <span v-if="audioError" class="ml-auto text-[10px] text-zheshi-200/70">音频暂未加载</span>
            </div>
          </div>

          <div v-if="relatedExhibits.length" class="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] tracking-[0.1em] text-miwhite-200/45">
            <span>对应展品</span>
            <RouterLink
              v-for="item in relatedExhibits"
              :key="item.slug"
              :to="`/exhibits/${item.slug}`"
              class="border-b border-miwhite-200/20 pb-0.5 text-miwhite-200/70 transition-colors hover:border-zheshi-300/60 hover:text-zheshi-200"
            >
              {{ item.name }}
            </RouterLink>
          </div>
        </section>
      </div>

      <!-- 讲解之外 -->
      <section class="mt-20 border-t border-miwhite-200/15 pt-8 md:mt-24">
        <div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p class="text-[10px] uppercase tracking-[0.22em] text-miwhite-200/45">Keep Looking · 继续观展</p>
            <p class="mt-3 max-w-xl font-serif text-[20px] leading-[1.6] tracking-[0.04em] text-miwhite-100 md:text-[24px]">
              讲解只是入口，真正的细节还在展品里。
            </p>
          </div>
          <div class="flex flex-wrap gap-3">
            <RouterLink
              to="/exhibits"
              class="inline-flex items-center gap-2 border border-miwhite-200/25 px-5 py-3 text-[11px] tracking-[0.14em] text-miwhite-100 transition-colors hover:border-miwhite-100/60 hover:bg-miwhite-100/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300"
            >
              继续看展品
              <span aria-hidden="true">→</span>
            </RouterLink>
            <RouterLink
              to="/hall-3d"
              class="inline-flex items-center gap-2 border border-miwhite-200/15 px-5 py-3 text-[11px] tracking-[0.14em] text-miwhite-200/65 transition-colors hover:border-miwhite-200/40 hover:text-miwhite-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-300"
            >
              进入 3D 展馆
            </RouterLink>
          </div>
        </div>
      </section>

      <p class="mt-12 max-w-3xl border-t border-miwhite-200/10 pt-5 text-[10px] leading-[1.9] tracking-[0.06em] text-miwhite-200/35">
        演示版说明：人物画面来自 5 秒素材，已转成 720p 无声循环并做首尾淡化；讲解稿与语音用于课程演示，不替代馆方正式讲解。正式展出时建议替换为 30–75 秒一节的实拍或长版视频。
      </p>
    </div>

    <audio
      ref="audioRef"
      :src="activeChapter.audio"
      preload="metadata"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onLoadedMetadata"
      @play="isPlaying = true; audioError = false"
      @pause="isPlaying = false"
      @ended="onEnded"
      @error="audioError = true; isPlaying = false"
    ></audio>
  </div>
</template>

<style scoped>
.sound-bar {
  animation: sound-wave 0.9s ease-in-out infinite alternate;
  transform-origin: bottom;
}

.sound-bar:nth-child(2) {
  animation-delay: 120ms;
}

.sound-bar:nth-child(3) {
  animation-delay: 240ms;
}

@keyframes sound-wave {
  from {
    transform: scaleY(0.45);
  }
  to {
    transform: scaleY(1);
  }
}

.guide-range {
  height: 16px;
  cursor: pointer;
  appearance: none;
  background: transparent;
}

.guide-range::-webkit-slider-runnable-track {
  height: 1px;
  background: rgba(239, 233, 220, 0.18);
}

.guide-range::-webkit-slider-thumb {
  width: 11px;
  height: 11px;
  margin-top: -5px;
  appearance: none;
  border-radius: 9999px;
  background: #d9c0a3;
  box-shadow: 0 0 0 4px rgba(217, 192, 163, 0.12);
}

.guide-range::-moz-range-track {
  height: 1px;
  background: rgba(239, 233, 220, 0.18);
}

.guide-range::-moz-range-thumb {
  width: 11px;
  height: 11px;
  border: 0;
  border-radius: 9999px;
  background: #d9c0a3;
}

@media (prefers-reduced-motion: reduce) {
  .sound-bar {
    animation: none;
  }
}
</style>
