<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AuthModal from '@/components/common/AuthModal.vue'
import { useAuth } from '@/composables/useAuth'

const route = useRoute()
const { user, isLoggedIn, logout } = useAuth()
const roleLabel = computed(
  () => ({ admin: '管理员', editor: '内容编辑', user: '观展观众' }[user.value?.role] || '观展观众')
)
const scrolled = ref(false)
const menuOpen = ref(false)
const menuButton = ref(null)
const loginOpen = ref(false)
const accountOpen = ref(false)
const accountMenu = ref(null)
const userButton = ref(null)

const navItems = [
  { label: '首页', en: 'Home', to: '/', match: 'home' },
  { label: '展品展区', en: 'Collection', to: '/exhibits', match: ['exhibits', 'exhibit-detail'] },
  { label: '展陈脉络', en: 'Context', to: '/context', match: 'context' },
  { label: '3D展馆', en: '3D Hall', to: '/hall-3d', match: 'hall3d' },
  { label: '互动小游戏', en: 'Stitch', to: '/stitch', match: ['stitch', 'tea'] },
  { label: '关于非遗', en: 'About', to: '/about', match: 'about' },
]

const isHome = computed(() => route.name === 'home')
// 首页顶部透明，滚动或进入内页后转为白底；移动端菜单打开时也必须为实底
const navSolid = computed(() => !isHome.value || scrolled.value || menuOpen.value)

const isActive = (item) =>
  Array.isArray(item.match) ? item.match.includes(route.name) : route.name === item.match

// 右上角日期：仿官网的「2026-12-09 星期三」
const today = ref('')
const weekday = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
const updateDate = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  today.value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${weekday[d.getDay()]}`
}

const onScroll = () => {
  scrolled.value = window.scrollY > 16
}

const closeMenu = () => {
  menuOpen.value = false
  menuButton.value?.focus()
}

const onKeydown = (event) => {
  if (event.key === 'Escape' && accountOpen.value) {
    accountOpen.value = false
    userButton.value?.focus()
    return
  }
  if (event.key === 'Escape' && menuOpen.value) closeMenu()
}

const openLogin = () => {
  menuOpen.value = false
  accountOpen.value = false
  loginOpen.value = true
}

const signOut = () => {
  logout()
  accountOpen.value = false
  loginOpen.value = false
  nextTick(() => document.querySelector('button[aria-label="登录观展账户"]')?.focus())
}

const onDocumentClick = (event) => {
  if (!accountOpen.value) return
  if (accountMenu.value?.contains(event.target) || userButton.value?.contains(event.target)) return
  accountOpen.value = false
}

onMounted(() => {
  onScroll()
  updateDate()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
  document.addEventListener('click', onDocumentClick)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
  document.removeEventListener('click', onDocumentClick)
  document.body.style.overflow = ''
})

// 菜单打开时锁定页面滚动
watch(menuOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

// 跳转后自动收起菜单
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
    accountOpen.value = false
  }
)
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-colors duration-500 ease-soft"
    :class="
      navSolid
        ? 'border-b border-ink-900/10 bg-white text-ink-900 shadow-[0_1px_24px_-16px_rgba(0,0,0,0.45)]'
        : 'border-b border-transparent bg-gradient-to-b from-black/70 via-black/35 to-transparent text-white'
    "
  >
    <!-- 第一行：馆标 + 日期与账户 -->
    <div class="container-museum">
      <div class="flex h-16 items-center justify-between gap-6">
        <RouterLink
          to="/"
          class="group flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
          aria-label="岭南非遗馆 · 返回首页"
        >
          <!-- 红色圆徽：仿官网徽标 -->
          <span
            class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ihred-500 font-serif text-[16px] leading-none text-white shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.9),inset_0_0_0_4px_#C8161D]"
            aria-hidden="true"
          >
            粤
          </span>
          <span class="flex flex-col">
            <span class="font-serif text-[18px] leading-tight tracking-[0.14em] md:text-[20px]">
              岭南非遗馆
            </span>
            <span
              class="mt-1 text-[9px] uppercase tracking-[0.24em]"
              :class="navSolid ? 'text-ink-500' : 'text-white/70'"
            >
              Lingnan Heritage
            </span>
          </span>
        </RouterLink>

        <div class="flex items-center gap-3 md:gap-5">
          <span
            class="hidden text-[12px] tracking-[0.06em] xl:inline"
            :class="navSolid ? 'text-ink-500' : 'text-white/75'"
          >
            {{ today }}
          </span>

          <!-- 账户入口 -->
          <div class="relative">
            <button
              v-if="!isLoggedIn"
              type="button"
              class="inline-flex h-10 w-10 items-center justify-center gap-2 border transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400 sm:w-auto sm:px-3.5"
              :class="
                navSolid
                  ? 'border-ink-900/15 text-ink-700 hover:border-ihred-500/50 hover:text-ihred-600'
                  : 'border-white/30 text-white/90 hover:border-white/70 hover:text-white'
              "
              aria-label="登录观展账户"
              @click="openLogin"
            >
              <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="9" cy="5.6" r="2.7" stroke="currentColor" stroke-width="1.1" />
                <path d="M3.6 15c.5-3 2.6-4.5 5.4-4.5s4.9 1.5 5.4 4.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="square" />
              </svg>
              <span class="hidden text-[12px] tracking-[0.12em] sm:inline">登录</span>
            </button>

            <button
              v-else
              ref="userButton"
              type="button"
              class="inline-flex h-10 items-center gap-2 border px-1.5 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400 lg:px-2"
              :class="
                navSolid
                  ? 'border-ink-900/15 text-ink-700 hover:border-ihred-500/50'
                  : 'border-white/30 text-white/90 hover:border-white/70'
              "
              :aria-expanded="accountOpen"
              aria-haspopup="menu"
              aria-label="打开账户菜单"
              @click.stop="accountOpen = !accountOpen"
            >
              <span
                class="grid h-7 w-7 shrink-0 place-items-center rounded-full font-serif text-[12px]"
                :class="navSolid ? 'bg-ihred-500/10 text-ihred-600' : 'bg-white/15 text-white'"
              >
                {{ user.initial }}
              </span>
              <span class="hidden max-w-[6.5rem] truncate text-[12px] tracking-[0.1em] lg:inline">
                {{ user.name }}
              </span>
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none" class="hidden lg:block" aria-hidden="true">
                <path d="m1 1 4 4 4-4" stroke="currentColor" stroke-width="1" stroke-linecap="square" />
              </svg>
            </button>

            <Transition name="account">
              <div
                v-if="accountOpen && isLoggedIn"
                ref="accountMenu"
                class="absolute right-0 top-full z-50 mt-3 w-60 border border-ink-900/10 bg-white p-4 text-ink-800 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.55)]"
                role="menu"
                aria-label="观展账户菜单"
              >
                <p class="text-[10px] tracking-[0.18em] text-ink-500">观展账户</p>
                <p class="mt-2 font-serif text-[18px] tracking-[0.08em] text-ink-900">{{ user.name }}</p>
                <p class="mt-1 text-[11px] tracking-[0.08em] text-ink-500">{{ user.account }} · {{ roleLabel }}</p>
                <div class="my-4 h-px bg-ink-900/10" aria-hidden="true"></div>
                <p class="text-[10.5px] leading-relaxed text-ink-500">评论留言与展品收藏已开启</p>
                <RouterLink
                  to="/favorites"
                  class="mt-3 flex items-center justify-between border border-ink-900/15 px-3 py-2 text-[11px] tracking-[0.14em] text-ink-700 transition-colors duration-300 hover:border-ihred-500/50 hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
                  role="menuitem"
                  @click="accountOpen = false"
                >
                  <span>我的收藏</span>
                  <span aria-hidden="true">→</span>
                </RouterLink>
                <button
                  type="button"
                  class="mt-4 w-full border border-ink-900/15 px-3 py-2 text-[11px] tracking-[0.14em] text-ink-700 transition-colors duration-300 hover:border-ihred-500/50 hover:text-ihred-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
                  role="menuitem"
                  @click="signOut"
                >
                  退出登录
                </button>
              </div>
            </Transition>
          </div>

          <!-- 汉堡按钮：lg 以下折叠 -->
          <button
            ref="menuButton"
            type="button"
            class="relative -mr-1.5 flex h-11 w-11 items-center justify-center rounded-sm transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400 lg:hidden"
            :aria-expanded="menuOpen"
            aria-controls="mobile-menu"
            :aria-label="menuOpen ? '关闭菜单' : '打开菜单'"
            @click="menuOpen = !menuOpen"
          >
            <span class="relative block h-3.5 w-5">
              <span
                class="absolute left-0 top-0 h-px w-full transition-all duration-300 ease-soft"
                :class="[menuOpen ? 'translate-y-[7px] rotate-45' : '', navSolid ? 'bg-ink-800' : 'bg-white']"
              ></span>
              <span
                class="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 transition-opacity duration-300"
                :class="[menuOpen ? 'opacity-0' : 'opacity-100', navSolid ? 'bg-ink-800' : 'bg-white']"
              ></span>
              <span
                class="absolute bottom-0 left-0 h-px w-full transition-all duration-300 ease-soft"
                :class="[menuOpen ? '-translate-y-[7px] -rotate-45' : '', navSolid ? 'bg-ink-800' : 'bg-white']"
              ></span>
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- 第二行：居中主导航，当前项红色下划线 -->
    <nav
      class="hidden border-t lg:block"
      :class="navSolid ? 'border-ink-900/8' : 'border-white/15'"
      aria-label="主导航"
    >
      <div class="container-museum flex h-12 items-center justify-center gap-2">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="ih-nav-link"
          :class="[
            isActive(item) ? 'is-active' : '',
            navSolid
              ? isActive(item)
                ? 'text-ihred-500'
                : 'text-ink-900 hover:text-ihred-500'
              : isActive(item)
                ? 'text-white'
                : 'text-white/85 hover:text-white',
          ]"
          :aria-current="isActive(item) ? 'page' : undefined"
        >
          {{ item.label }}
        </RouterLink>
      </div>
    </nav>

    <!-- 移动端折叠菜单 -->
    <Transition name="menu">
      <div
        v-if="menuOpen"
        id="mobile-menu"
        class="absolute inset-x-0 top-full max-h-[calc(100svh-4rem)] overflow-y-auto border-y border-ink-900/10 bg-white lg:hidden"
      >
        <nav class="container-museum py-4" aria-label="移动端导航">
          <RouterLink
            v-for="(item, index) in navItems"
            :key="item.to"
            :to="item.to"
            class="group flex items-baseline justify-between border-b border-ink-900/[0.08] py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
            :aria-current="isActive(item) ? 'page' : undefined"
          >
            <span class="flex items-baseline gap-4">
              <span class="font-serif text-[11px] text-ihred-500">0{{ index + 1 }}</span>
              <span class="font-serif text-[19px] tracking-[0.12em] text-ink-800">{{ item.label }}</span>
            </span>
            <span class="text-[10px] uppercase tracking-[0.2em] text-ink-500">{{ item.en }}</span>
          </RouterLink>

          <div class="mt-5 flex items-center justify-between border-t border-ink-900/10 pt-4 text-[11px] tracking-[0.14em] text-ink-500">
            <template v-if="!isLoggedIn">
              <span>登录后可评论与收藏</span>
              <button
                type="button"
                class="text-ihred-600 transition-colors hover:text-ihred-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
                @click="openLogin"
              >
                登录 →
              </button>
            </template>
            <template v-else>
              <span>{{ user.name }} · 已登录</span>
              <span class="flex items-center gap-4">
                <RouterLink
                  to="/favorites"
                  class="text-ihred-600 transition-colors hover:text-ihred-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
                  @click="menuOpen = false"
                >
                  我的收藏
                </RouterLink>
                <button
                  type="button"
                  class="text-ihred-600 transition-colors hover:text-ihred-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihred-400"
                  @click="signOut(); menuOpen = false"
                >
                  退出
                </button>
              </span>
            </template>
          </div>

          <div class="mt-4 flex items-center justify-between text-[11px] tracking-[0.14em] text-ink-500">
            <span>{{ today }}</span>
            <span class="font-serif text-ihred-600">物以载道</span>
          </div>
        </nav>
      </div>
    </Transition>
  </header>

  <AuthModal :open="loginOpen" @close="loginOpen = false" />
</template>

<style scoped>
.menu-enter-active,
.menu-leave-active {
  transition:
    opacity 0.28s ease,
    transform 0.28s ease;
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.account-enter-active,
.account-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}
.account-enter-from,
.account-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
