import { reactive } from 'vue'

const TOKEN_KEY = 'ln_mobile_token'
const USER_KEY = 'ln_mobile_user'

export const session = reactive({
  token: uni.getStorageSync(TOKEN_KEY) || '',
  user: uni.getStorageSync(USER_KEY) || null,
})

export function setSession(token, user) {
  session.token = token
  session.user = user
  uni.setStorageSync(TOKEN_KEY, token)
  uni.setStorageSync(USER_KEY, user)
}

export function clearSession() {
  session.token = ''
  session.user = null
  uni.removeStorageSync(TOKEN_KEY)
  uni.removeStorageSync(USER_KEY)
}
