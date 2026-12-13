// PC 展示端接口封装：与管理端、移动端共用同一套 Express 接口
const BASE = import.meta.env.VITE_API_BASE || '/api'
const TOKEN_KEY = 'lingnan-token-v1'

export class ApiError extends Error {
  constructor(message, { code = null, status = 0 } = {}) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

export function getToken() {
  if (typeof window === 'undefined') return ''
  try {
    return window.localStorage.getItem(TOKEN_KEY) || ''
  } catch (e) {
    return ''
  }
}

export function setToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token)
    else window.localStorage.removeItem(TOKEN_KEY)
  } catch (e) {
    // 隐私模式下忽略存储失败
  }
}

export function clearToken() {
  setToken('')
}

function qs(params = {}) {
  const parts = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
  return parts.length ? `?${parts.join('&')}` : ''
}

export async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {}
  const bearer = token === undefined ? getToken() : token
  if (bearer) headers.Authorization = `Bearer ${bearer}`

  let payload
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(`${BASE}${path}`, { method, headers, body: payload })
  } catch (e) {
    throw new ApiError('无法连接后端服务，请先启动 server（端口 3000）')
  }

  let json = null
  try {
    json = await response.json()
  } catch (e) {
    json = null
  }

  if (!response.ok || !json || json.code !== 0) {
    throw new ApiError(json?.message || `请求失败（${response.status}）`, {
      code: json?.code ?? null,
      status: response.status,
    })
  }
  return json.data
}

export const api = {
  login: (payload) => request('/auth/login', { method: 'POST', body: payload, token: '' }),
  register: (payload) => request('/auth/register', { method: 'POST', body: payload, token: '' }),
  me: () => request('/auth/me'),
  logout: (token) => request('/auth/logout', { method: 'POST', token }),

  exhibit: (slug) => request(`/exhibits/${encodeURIComponent(slug)}`),
  comments: (slug, params) => request(`/exhibits/${encodeURIComponent(slug)}/comments${qs(params)}`),
  postComment: (slug, content) =>
    request(`/exhibits/${encodeURIComponent(slug)}/comments`, { method: 'POST', body: { content } }),

  favorites: (params) => request(`/favorites${qs(params)}`),
  addFavorite: (exhibitId) => request('/favorites', { method: 'POST', body: { exhibitId } }),
  removeFavorite: (exhibitId) => request(`/favorites/${exhibitId}`, { method: 'DELETE' }),
}

export default api
