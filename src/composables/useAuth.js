import { computed, ref } from 'vue'

const STORAGE_KEY = 'lingnan-auth-v1'

// 课程演示账号：仅用于本地演示，不连接后端
export const DEMO_ACCOUNT = Object.freeze({
  account: 'demo',
  password: 'feiyi2026',
  name: '演示观众',
})

const readStoredUser = () => {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.account && parsed.name && parsed.initial) return parsed
  } catch (e) {
    // 本地存储不可用时保持未登录，不影响浏览
  }
  return null
}

const user = ref(readStoredUser())
const isLoggedIn = computed(() => Boolean(user.value))

const login = async (account, password) => {
  // 模拟一个很短的网络请求，让按钮状态可见
  await new Promise((resolve) => setTimeout(resolve, 420))

  if (account.trim() !== DEMO_ACCOUNT.account || password !== DEMO_ACCOUNT.password) {
    throw new Error('账号或密码不正确，请使用下方演示账号')
  }

  const nextUser = {
    account: DEMO_ACCOUNT.account,
    name: DEMO_ACCOUNT.name,
    initial: DEMO_ACCOUNT.name.slice(0, 1),
  }
  user.value = nextUser

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser))
  } catch (e) {
    // 忽略隐私模式下的存储失败
  }

  return nextUser
}

const logout = () => {
  user.value = null
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch (e) {
    // 忽略
  }
}

export function useAuth() {
  return { user, isLoggedIn, login, logout }
}
