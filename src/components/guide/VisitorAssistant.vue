<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ASSISTANT_INTRO,
  answerQuestion,
  suggestedQuestions,
} from '@/data/assistantKnowledge'

const route = useRoute()

const props = defineProps({
  hideTrigger: {
    type: Boolean,
    default: false,
  },
})

const avatar = `${import.meta.env.BASE_URL}images/guide-avatar.webp`
const portrait = `${import.meta.env.BASE_URL}images/guide-avatar.webp`
const headVideo = `${import.meta.env.BASE_URL}video/guide-head.mp4`
const audioBase = `${import.meta.env.BASE_URL}audio/assistant`
const MUTE_KEY = 'lingnan-assistant-muted'

const open = ref(false)
const query = ref('')
const messages = ref([])
const typing = ref(false)

// 语音默认开启，与 3D 展馆同一音色（edge-tts zh-CN-XiaoyiNeural）；关闭后不再请求音频
const muted = ref(false)
const speaking = ref(false)
let audioEl = null
let audioFinish = null
let playToken = 0

const readMuted = () => {
  try {
    muted.value = window.localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    muted.value = false
  }
}

const stopSpeech = () => {
  playToken += 1
  const el = audioEl
  if (audioFinish) {
    const finish = audioFinish
    audioFinish = null
    finish(false)
  }
  if (el) {
    el.onended = null
    el.onerror = null
    el.pause()
    el.src = ''
    if (audioEl === el) audioEl = null
  }
  speaking.value = false
}

const playClip = (key) =>
  new Promise((resolve) => {
    const el = new Audio(`${audioBase}/${key}.mp3`)
    audioEl = el
    let settled = false
    const finish = (ok) => {
      if (settled) return
      settled = true
      if (audioFinish === finish) audioFinish = null
      el.onended = null
      el.onerror = null
      if (audioEl === el) audioEl = null
      resolve(ok)
    }
    audioFinish = finish
    el.onended = () => finish(true)
    el.onerror = () => finish(false)
    el.play().then(
      () => {},
      () => finish(false)
    )
  })

// 按 speech 数组顺序播放片段，两件对比就是「A 简介 + B 简介 + 问句」
const speak = async (keys) => {
  stopSpeech()
  if (muted.value || !Array.isArray(keys) || !keys.length) return

  const token = playToken
  speaking.value = true
  for (const key of keys) {
    if (token !== playToken || muted.value) return
    const ok = await playClip(key)
    if (!ok) break
  }
  if (token === playToken) speaking.value = false
}

const toggleMute = () => {
  muted.value = !muted.value
  try {
    window.localStorage.setItem(MUTE_KEY, muted.value ? '1' : '0')
  } catch {
    // 隐私模式下 localStorage 不可写时，仅本次会话生效
  }
  if (muted.value) stopSpeech()
}

const trigger = ref(null)
const panel = ref(null)
const inputEl = ref(null)
const scrollArea = ref(null)
const showTrigger = ref(true)

let lastFocus = null
let bodyLocked = false
let replyTimer = null
let nextId = 0

const scrollToBottom = () => {
  nextTick(() => {
    const el = scrollArea.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

const lockBody = () => {
  if (bodyLocked) return
  document.body.style.overflow = 'hidden'
  bodyLocked = true
}

const unlockBody = () => {
  if (!bodyLocked) return
  document.body.style.overflow = ''
  bodyLocked = false
}

const openPanel = async () => {
  lastFocus = document.activeElement
  open.value = true
  lockBody()
  await nextTick()
  inputEl.value?.focus()
  scrollToBottom()
}

const closePanel = () => {
  if (!open.value) return
  stopSpeech()
  open.value = false
  unlockBody()
  const target = lastFocus
  lastFocus = null
  nextTick(() => {
    if (target && target.isConnected && target.getClientRects().length) target.focus()
    else if (trigger.value && trigger.value.isConnected && trigger.value.getClientRects().length) trigger.value.focus()
    else document.querySelector('[aria-label="展开小粤入口讲解"]')?.focus()
  })
}

const onKeydown = (event) => {
  if (!open.value) return

  if (event.key === 'Escape') {
    event.preventDefault()
    closePanel()
    return
  }

  if (event.key !== 'Tab' || !panel.value) return
  const focusable = [
    ...panel.value.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href]'
    ),
  ]
  if (!focusable.length) return

  const first = focusable[0]
  const last = focusable[focusable.length - 1]

  if (!focusable.includes(document.activeElement)) {
    event.preventDefault()
    first.focus()
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

const send = (preset) => {
  if (typing.value) return
  const text = (preset ?? query.value).trim()
  if (!text) return

  query.value = ''
  stopSpeech()
  messages.value.push({ id: `m${nextId++}`, role: 'user', text })
  typing.value = true
  scrollToBottom()

  replyTimer = window.setTimeout(() => {
    const result = answerQuestion(text)
    messages.value.push({
      id: `m${nextId++}`,
      role: 'assistant',
      text: result.text,
      isFallback: result.isFallback,
      speech: result.speech,
    })
    typing.value = false
    replyTimer = null
    scrollToBottom()
    speak(result.speech)
  }, 280)
}

const reset = () => {
  if (replyTimer) window.clearTimeout(replyTimer)
  replyTimer = null
  stopSpeech()
  typing.value = false
  messages.value = []
  query.value = ''
  nextTick(() => inputEl.value?.focus())
}

// 在很矮的手机首屏先收起入口，滚过首屏主按钮后再出现，避免挡住“进入展区/粤绣互动”
const syncTrigger = () => {
  if (open.value) return
  const shortHome =
    route.path === '/' &&
    window.innerWidth < 640 &&
    window.innerHeight < 700
  showTrigger.value = !shortHome || window.scrollY > 160
}

onMounted(() => {
  readMuted()
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('lingnan:open-assistant', openPanel)
  syncTrigger()
  window.addEventListener('scroll', syncTrigger, { passive: true })
  window.addEventListener('resize', syncTrigger)
})

watch(
  () => route.path,
  () => nextTick(syncTrigger)
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('lingnan:open-assistant', openPanel)
  window.removeEventListener('scroll', syncTrigger)
  window.removeEventListener('resize', syncTrigger)
  if (replyTimer) window.clearTimeout(replyTimer)
  stopSpeech()
  unlockBody()
})
</script>

<template>
  <Teleport to="body">
    <!-- 右下角入口：头像 + 一行小字，避免像普通客服按钮 -->
    <button
      v-if="!open && !props.hideTrigger"
      v-show="showTrigger"
      ref="trigger"
      type="button"
      class="group fixed bottom-3 right-4 z-[70] inline-flex items-center rounded-full border border-ink-900/15 bg-miwhite-100/95 p-0.5 text-left shadow-[0_18px_45px_-22px_rgba(27,33,31,0.55)] backdrop-blur-sm transition-colors duration-300 hover:border-zheshi-500/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400 focus-visible:ring-offset-2 focus-visible:ring-offset-miwhite-100 sm:bottom-20 sm:right-5 sm:gap-2.5 sm:py-1.5 sm:pl-1.5 sm:pr-4"
      aria-label="打开小粤讲解员"
      aria-controls="assistant-panel"
      :aria-expanded="open"
      @click="openPanel"
    >
      <span class="relative grid h-11 w-11 place-items-center overflow-hidden rounded-full border border-zheshi-500/30 bg-miwhite-100 sm:h-12 sm:w-12">
        <img
          :src="avatar"
          alt=""
          class="h-full w-full object-cover mix-blend-multiply transition-transform duration-500 ease-soft group-hover:scale-[1.03]"
          decoding="async"
        />
      </span>
      <span class="absolute right-0 top-0 grid h-4 w-4 place-items-center rounded-full bg-zheshi-600 text-[9px] leading-none text-miwhite-50 sm:hidden" aria-hidden="true">
        问
      </span>
      <span class="hidden pr-1 sm:block">
        <span class="block font-serif text-[12px] tracking-[0.16em] text-ink-800">小粤</span>
        <span class="mt-0.5 block text-[9px] tracking-[0.12em] text-ink-500">展馆讲解员</span>
      </span>
    </button>

    <!-- 对话抽屉：桌面右侧，手机全屏 -->
    <Transition name="assistant">
      <div v-if="open" class="fixed inset-0 z-[80]">
        <div
          class="absolute inset-0 bg-daiqing-950/20 backdrop-blur-[1px]"
          aria-hidden="true"
          @click="closePanel"
        ></div>

        <section
          id="assistant-panel"
          ref="panel"
          class="assistant-drawer absolute inset-y-0 right-0 flex w-full max-w-[400px] flex-col border-l border-ink-900/10 bg-miwhite-50 text-ink-800 shadow-[-24px_0_70px_-38px_rgba(27,33,31,0.65)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="assistant-title"
          tabindex="-1"
        >
          <header class="flex items-center justify-between gap-3 border-b border-ink-900/10 px-5 py-4">
            <div class="flex min-w-0 items-center gap-3">
              <span class="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-zheshi-500/30 bg-miwhite-100">
                <video
                  class="h-full w-full object-cover"
                  :src="headVideo"
                  :poster="avatar"
                  autoplay
                  muted
                  loop
                  playsinline
                  preload="metadata"
                  aria-hidden="true"
                ></video>
              </span>
              <div class="min-w-0">
                <p id="assistant-title" class="truncate font-serif text-[16px] tracking-[0.1em] text-ink-900">
                  小粤
                </p>
                <p class="mt-1 truncate text-[10px] tracking-[0.12em] text-ink-500">
                  {{ speaking && !muted ? '正在朗读…' : '展馆讲解员 · 只答展品' }}
                </p>
              </div>
            </div>

            <div class="flex shrink-0 items-center gap-1">
              <button
                v-if="messages.length"
                type="button"
                class="px-2 py-1.5 text-[10px] tracking-[0.1em] text-ink-500 transition-colors hover:text-zheshi-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400"
                @click="reset"
              >
                新对话
              </button>
              <button
                type="button"
                class="grid h-9 w-9 place-items-center text-ink-500 transition-colors hover:text-zheshi-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400"
                aria-label="关闭问答助手"
                @click="closePanel"
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="m3 3 10 10M13 3 3 13" stroke="currentColor" stroke-width="1.1" stroke-linecap="square" />
                </svg>
              </button>
            </div>
          </header>

          <div ref="scrollArea" class="flex-1 overflow-y-auto px-5 py-5">
            <!-- 首次进入：角色欢迎卡 + 快捷问题 -->
            <div v-if="!messages.length">
              <div class="border border-ink-900/10 bg-miwhite-100 p-4">
                <div class="flex gap-4">
                  <div class="w-20 shrink-0 self-start overflow-hidden rounded-[4px] border border-ink-900/10 bg-miwhite-100 sm:w-24">
                    <img
                      :src="portrait"
                      alt="小粤头像"
                      class="h-28 w-full object-cover object-top mix-blend-multiply sm:h-32"
                      decoding="async"
                    />
                  </div>
                  <div class="min-w-0 pt-1">
                    <p class="font-serif text-[16px] tracking-[0.08em] text-ink-900">你好，我是小粤</p>
                    <p class="mt-2 text-[12px] leading-[1.9] text-ink-500">
                      {{ ASSISTANT_INTRO }}
                    </p>
                  </div>
                </div>

                <div class="mt-4 flex flex-wrap gap-2">
                  <button
                    v-for="question in suggestedQuestions"
                    :key="question"
                    type="button"
                    class="rounded-full border border-zheshi-500/25 bg-miwhite-50 px-3 py-1.5 text-left text-[10.5px] leading-[1.55] text-ink-700 transition-colors duration-300 hover:border-zheshi-500/55 hover:text-zheshi-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400"
                    @click="send(question)"
                  >
                    {{ question }}
                  </button>
                </div>
              </div>

              <p class="mt-4 text-[10px] leading-[1.8] tracking-[0.06em] text-ink-500">
                我只回答展馆里的展品与手工艺；门票、路线、餐饮等问题暂不解答。
              </p>
            </div>

            <!-- 对话记录 -->
            <div v-else class="space-y-4" role="log" aria-live="polite" aria-relevant="additions">
              <div
                v-for="message in messages"
                :key="message.id"
                class="flex items-start gap-2.5"
                :class="message.role === 'user' ? 'justify-end' : ''"
              >
                <span
                  v-if="message.role === 'assistant'"
                  class="mt-0.5 grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full border border-zheshi-500/25 bg-miwhite-100"
                >
                  <img :src="avatar" alt="" class="h-full w-full object-cover mix-blend-multiply" />
                </span>
                <p
                  class="max-w-[86%] px-3.5 py-2.5 text-[12px] leading-[1.9]"
                  :class="
                    message.role === 'user'
                      ? 'rounded-[6px_2px_6px_6px] bg-zheshi-600 text-miwhite-50'
                      : message.isFallback
                        ? 'rounded-[2px_6px_6px_6px] border border-zheshi-500/20 bg-miwhite-100 text-ink-600'
                        : 'rounded-[2px_6px_6px_6px] border border-ink-900/10 bg-miwhite-100 text-ink-700'
                  "
                >
                  {{ message.text }}
                </p>
              </div>

              <div v-if="typing" class="flex items-center gap-2.5 text-[11px] tracking-[0.08em] text-ink-500">
                <span class="grid h-7 w-7 place-items-center overflow-hidden rounded-full border border-zheshi-500/25 bg-miwhite-100">
                  <img :src="avatar" alt="" class="h-full w-full object-cover mix-blend-multiply" />
                </span>
                正在整理…
              </div>
            </div>
          </div>

          <form class="border-t border-ink-900/10 px-5 pb-4 pt-3" @submit.prevent="send()">
            <div class="flex items-center gap-2 border border-ink-900/20 bg-miwhite-50 px-3 transition-colors focus-within:border-zheshi-500">
              <input
                ref="inputEl"
                v-model="query"
                type="text"
                maxlength="120"
                enterkeyhint="send"
                class="min-w-0 flex-1 bg-transparent py-3 text-[12.5px] text-ink-800 outline-none placeholder:text-ink-500/60"
                placeholder="问问粤绣、通花瓷、醒狮…"
                aria-label="输入展品问题"
              />
              <button
                type="submit"
                class="shrink-0 border border-zheshi-600 bg-zheshi-600 px-3 py-1.5 text-[10px] tracking-[0.12em] text-miwhite-50 transition-colors hover:bg-zheshi-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400 disabled:cursor-default disabled:opacity-40"
                :disabled="!query.trim() || typing"
              >
                发送
              </button>
            </div>
            <div class="mt-2 flex items-center justify-between gap-3 text-[9.5px] leading-relaxed tracking-[0.06em] text-ink-500">
              <p>本地知识库 · 不联网 · 小粤只答展馆展品</p>
              <button
                type="button"
                class="inline-flex shrink-0 items-center gap-1 border border-ink-900/15 bg-miwhite-100 px-2 py-1 tracking-[0.08em] transition-colors hover:border-zheshi-500/45 hover:text-zheshi-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400"
                :aria-pressed="muted"
                :aria-label="muted ? '开启语音朗读' : '关闭语音朗读'"
                @click="toggleMute"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M2 6h3l4-3v10l-4-3H2z" stroke="currentColor" stroke-width="1.1" />
                  <path
                    v-if="!muted"
                    d="M11.2 5.4c1.2 1.3 1.2 4 0 5.2M13.2 3.4c2.3 2.4 2.3 6.8 0 9.2"
                    stroke="currentColor"
                    stroke-width="1.1"
                    stroke-linecap="round"
                  />
                  <path
                    v-else
                    d="m11 5 4 6M15 5l-4 6"
                    stroke="currentColor"
                    stroke-width="1.1"
                    stroke-linecap="round"
                  />
                </svg>
                {{ muted ? '开启声音' : '关闭声音' }}
              </button>
            </div>
          </form>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.assistant-enter-active,
.assistant-leave-active {
  transition: opacity 0.28s ease;
}
.assistant-enter-from,
.assistant-leave-to {
  opacity: 0;
}
.assistant-enter-active .assistant-drawer,
.assistant-leave-active .assistant-drawer {
  transition: transform 0.32s ease;
}
.assistant-enter-from .assistant-drawer,
.assistant-leave-to .assistant-drawer {
  transform: translateX(100%);
}

@media (prefers-reduced-motion: reduce) {
  .assistant-enter-active,
  .assistant-leave-active,
  .assistant-enter-active .assistant-drawer,
  .assistant-leave-active .assistant-drawer {
    transition: none;
  }
}
</style>
