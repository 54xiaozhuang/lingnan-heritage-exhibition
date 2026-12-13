import { computed, ref } from 'vue'
import { api, clearToken, getToken, setToken } from '@/api/http'

const USER_KEY = 'lingnan-auth-v2'

// 课程演示账号：后端 seed 内置，点击自动填入
export const DEMO_ACCOUNT = Object.freeze({
  account: 'demo',
  password: 'feiyi2026',
  name: '演示观众',
})

const toClientUser = (raw) => {
  const username = raw?.username || ''
  const nickname = raw?.nickname || username || '观展观众'
  return {
    id: raw?.id || 0,
    username,
    account: username,
    nickname,
    name: nickname,
    role: raw?.role || 'user',
    initial: nickname.slice(0, 1),
  }
}

const readStoredUser = () => {
  if (typeof window === 'undefined' || !getToken()) return null
  try {
    const raw = window.localStorage.getItem(USER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.username) return parsed
  } catch (e) {
    // 本地存储不可用时保持未登录，不影响浏览
  }
  return null
}

const user = ref(readStoredUser())
const isLoggedIn = computed(() => Boolean(user.value))
const isStaff = computed(() => ['editor', 'admin'].includes(user.value?.role))

const persist = (next) => {
  user.value = next
  try {
    window.localStorage.setItem(USER_KEY, JSON.stringify(next))
  } catch (e) {
    // 忽略隐私模式下的存储失败
  }
}

const clear = () => {
  user.value = null
  clearToken()
  try {
    window.localStorage.removeItem(USER_KEY)
  } catch (e) {
    // 忽略
  }
}

const adopt = ({ token, user: raw }) => {
  setToken(token)
  const next = toClientUser(raw)
  persist(next)
  return next
}

const login = async (account, password) => {
  const data = await api.login({ username: String(account || '').trim(), password })
  return adopt(data)
}

const register = async ({ username, password, nickname }) => {
  const data = await api.register({
    username: String(username || '').trim(),
    password,
    nickname: String(nickname || '').trim(),
  })
  return adopt(data)
}

const logout = () => {
  const token = getToken()
  clear()
  // 通知后端记一条退出日志，失败不影响本地退出
  if (token) api.logout(token).catch(() => {})
}

// 用本地 token 换回最新用户信息；token 失效时自动退出
const refresh = async () => {
  if (!getToken()) return null
  try {
    const raw = await api.me()
    const next = toClientUser(raw)
    persist(next)
    return next
  } catch (e) {
    if (e?.status === 401) clear()
    return null
  }
}

export function useAuth() {
  return { user, isLoggedIn, isStaff, login, register, logout, refresh }
}
