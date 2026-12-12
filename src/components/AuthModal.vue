<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { DEMO_ACCOUNT, useAuth } from '@/composables/useAuth'

const props = defineProps({
  open: { type: Boolean, default: false },
})
const emit = defineEmits(['close'])

const { login } = useAuth()

const dialog = ref(null)
const accountInput = ref(null)
const passwordInput = ref(null)
const submitButton = ref(null)

const account = ref('')
const password = ref('')
const showPassword = ref(false)
const error = ref('')
const submitting = ref(false)
const filled = ref(false)

let lastFocus = null
let locked = false

const getFocusable = () =>
  dialog.value
    ? [...dialog.value.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]')]
    : []

const close = () => {
  if (props.open) emit('close')
}

const onKeydown = (event) => {
  if (!props.open) return

  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }

  if (event.key !== 'Tab') return

  const focusable = getFocusable()
  if (!focusable.length) return

  const first = focusable[0]
  const last = focusable[focusable.length - 1]

  if (!focusable.includes(document.activeElement)) {
    event.preventDefault()
    first.focus()
    return
  }

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

const lockPage = () => {
  document.body.style.overflow = 'hidden'
  locked = true
}

const unlockPage = () => {
  if (!locked) return
  document.body.style.overflow = ''
  locked = false
}

const cleanup = () => {
  window.removeEventListener('keydown', onKeydown)
  unlockPage()
  if (lastFocus && document.contains(lastFocus)) {
    lastFocus.focus()
  } else {
    // 从移动端菜单打开时，触发按钮会随菜单收起，焦点回到账户入口
    document.querySelector('button[aria-label="登录观展账户"], button[aria-label="打开账户菜单"]')?.focus()
  }
  lastFocus = null
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      lastFocus = document.activeElement
      lockPage()
      window.addEventListener('keydown', onKeydown)

      account.value = ''
      password.value = ''
      showPassword.value = false
      error.value = ''
      submitting.value = false
      filled.value = false

      await nextTick()
      accountInput.value?.focus()
    } else {
      cleanup()
    }
  }
)

onBeforeUnmount(cleanup)

const fillDemo = async () => {
  account.value = DEMO_ACCOUNT.account
  password.value = DEMO_ACCOUNT.password
  showPassword.value = true
  error.value = ''
  filled.value = true

  await nextTick()
  submitButton.value?.focus()
}

const submit = async () => {
  error.value = ''
  const name = account.value.trim()

  if (!name || !password.value) {
    error.value = '请填写账号和密码'
    accountInput.value?.focus()
    return
  }

  submitting.value = true
  try {
    await login(name, password.value)
    emit('close')
  } catch (e) {
    error.value = e instanceof Error ? e.message : '登录失败，请稍后再试'
    accountInput.value?.focus()
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="auth">
      <div
        v-if="open"
        class="fixed inset-0 z-[90] flex items-center justify-center bg-daiqing-950/70 p-4 backdrop-blur-sm"
        @click.self="close"
      >
        <div
          ref="dialog"
          class="relative max-h-[90svh] w-full max-w-[420px] overflow-y-auto border border-ink-900/10 bg-miwhite-50 p-6 text-ink-800 shadow-[0_36px_90px_-32px_rgba(0,0,0,0.6)] md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-title"
          aria-describedby="auth-desc"
          tabindex="-1"
        >
          <button
            type="button"
            class="absolute right-4 top-4 grid h-9 w-9 place-items-center text-ink-500 transition-colors duration-300 hover:text-zheshi-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400"
            aria-label="关闭登录窗口"
            @click="close"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="m3 3 10 10M13 3 3 13" stroke="currentColor" stroke-width="1.1" stroke-linecap="square" />
            </svg>
          </button>

          <p class="eyebrow">Account · 观展账户</p>
          <h2 id="auth-title" class="mt-4 font-serif text-[30px] leading-tight tracking-[0.12em] text-ink-900">
            登录
          </h2>
          <p id="auth-desc" class="mt-4 text-[12.5px] leading-[1.95] text-ink-500">
            <span class="block">登录后可参与评论留言。</span>
            <span class="block">评论区暂未开放，当前仅作账户界面演示。</span>
          </p>
          <div class="mt-5 h-px w-12 bg-zheshi-500/40" aria-hidden="true"></div>

          <form class="mt-7 space-y-5" novalidate @submit.prevent="submit">
            <label class="block">
              <span class="text-[11px] tracking-[0.16em] text-ink-500">账号</span>
              <input
                ref="accountInput"
                v-model="account"
                type="text"
                autocomplete="username"
                placeholder="请输入账号"
                class="mt-2 w-full border border-ink-900/20 bg-miwhite-50 px-3.5 py-3 text-[14px] text-ink-900 placeholder:text-ink-500/60 focus:border-zheshi-500 focus:outline-none focus:ring-1 focus:ring-zheshi-500/40"
                :aria-invalid="Boolean(error)"
                @input="error = ''"
              />
            </label>

            <label class="block">
              <span class="text-[11px] tracking-[0.16em] text-ink-500">密码</span>
              <span class="relative mt-2 block">
                <input
                  ref="passwordInput"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  placeholder="请输入密码"
                  class="w-full border border-ink-900/20 bg-miwhite-50 py-3 pl-3.5 pr-14 text-[14px] text-ink-900 placeholder:text-ink-500/60 focus:border-zheshi-500 focus:outline-none focus:ring-1 focus:ring-zheshi-500/40"
                  :aria-invalid="Boolean(error)"
                  @input="error = ''"
                />
                <button
                  type="button"
                  class="absolute inset-y-0 right-0 px-3 text-[11px] tracking-[0.1em] text-ink-500 transition-colors hover:text-zheshi-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400"
                  :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                  @click="showPassword = !showPassword"
                >
                  {{ showPassword ? '隐藏' : '显示' }}
                </button>
              </span>
            </label>

            <p v-if="error" class="text-[12px] leading-relaxed text-[#8E4F45]" role="alert">
              {{ error }}
            </p>

            <button
              ref="submitButton"
              type="submit"
              class="w-full border border-zheshi-600 bg-zheshi-600 px-4 py-3 text-[12px] tracking-[0.18em] text-miwhite-50 transition-colors duration-300 hover:bg-zheshi-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400 focus-visible:ring-offset-2 focus-visible:ring-offset-miwhite-50 disabled:cursor-wait disabled:opacity-60"
              :disabled="submitting"
            >
              {{ submitting ? '正在登录…' : '登录' }}
            </button>
          </form>

          <!-- 演示账号：点击自动填入，不连接后端 -->
          <button
            type="button"
            class="group mt-5 w-full border border-dashed border-zheshi-500/40 bg-miwhite-100/70 p-4 text-left transition-colors duration-300 hover:border-zheshi-500/70 hover:bg-miwhite-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zheshi-400"
            @click="fillDemo"
          >
            <span class="flex items-center justify-between gap-3">
              <span class="text-[10px] tracking-[0.18em] text-zheshi-600">演示账号</span>
              <span class="text-[10px] tracking-[0.12em] text-ink-500 group-hover:text-zheshi-600">
                点击自动填入 →
              </span>
            </span>
            <span class="mt-2 block font-serif text-[16px] tracking-[0.08em] text-ink-800">
              demo <span class="mx-1 text-ink-500/50">/</span> feiyi2026
            </span>
            <span v-if="filled" class="mt-1 block text-[10px] tracking-[0.1em] text-zheshi-600">
              已填入账号与密码，可直接点击登录
            </span>
          </button>

          <p class="mt-4 text-center text-[10px] leading-relaxed tracking-[0.08em] text-ink-500">
            仅用于课程演示，不会上传任何账号信息
          </p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.auth-enter-active,
.auth-leave-active {
  transition: opacity 0.28s ease;
}
.auth-enter-from,
.auth-leave-to {
  opacity: 0;
}
.auth-enter-active > div,
.auth-leave-active > div {
  transition: transform 0.28s ease, opacity 0.28s ease;
}
.auth-enter-from > div,
.auth-leave-to > div {
  opacity: 0;
  transform: translateY(8px) scale(0.992);
}

@media (prefers-reduced-motion: reduce) {
  .auth-enter-active,
  .auth-leave-active,
  .auth-enter-active > div,
  .auth-leave-active > div {
    transition: none;
  }
}
</style>
