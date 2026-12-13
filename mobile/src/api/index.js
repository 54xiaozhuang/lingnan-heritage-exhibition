import { session } from '../stores/session'
import { request } from './request'

function qs(params = {}) {
  const parts = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
  return parts.length ? `?${parts.join('&')}` : ''
}

export const api = {
  login: (data) => request('/auth/login', { method: 'POST', data }),
  register: (data) => request('/auth/register', { method: 'POST', data }),
  me: () => request('/auth/me', { token: session.token }),

  categories: () => request('/categories'),
  exhibits: (params) => request(`/exhibits${qs(params)}`),
  exhibit: (slug) => request(`/exhibits/${slug}`, { token: session.token }),

  comments: (slug, params) => request(`/exhibits/${slug}/comments${qs(params)}`, { token: session.token }),
  postComment: (slug, content) =>
    request(`/exhibits/${slug}/comments`, { method: 'POST', data: { content }, token: session.token }),

  favorites: (params) => request(`/favorites${qs(params)}`, { token: session.token }),
  addFavorite: (exhibitId) =>
    request('/favorites', { method: 'POST', data: { exhibitId }, token: session.token }),
  removeFavorite: (exhibitId) =>
    request(`/favorites/${exhibitId}`, { method: 'DELETE', token: session.token }),
}
