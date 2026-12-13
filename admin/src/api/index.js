import axios from 'axios'
import { ElMessage } from 'element-plus'

const http = axios.create({ baseURL: '/api', timeout: 15000 })

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('ln_admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (res) => {
    const body = res.data
    if (body && body.code === 0) return body.data
    return Promise.reject(new Error(body?.message || '请求失败'))
  },
  (err) => {
    const status = err.response?.status
    const message = err.response?.data?.message || '网络异常，请检查后端是否启动'
    if (status === 401) {
      localStorage.removeItem('ln_admin_token')
      localStorage.removeItem('ln_admin_user')
      if (!location.hash.includes('/login')) location.hash = '#/login'
    }
    ElMessage.error(message)
    return Promise.reject(new Error(message))
  },
)

export const api = {
  login: (payload) => http.post('/auth/login', payload),
  me: () => http.get('/auth/me'),
  stats: () => http.get('/admin/stats'),

  categories: () => http.get('/categories'),
  cities: () => http.get('/cities'),

  exhibits: (params) => http.get('/exhibits', { params }),
  exhibit: (slug) => http.get(`/exhibits/${slug}`),
  createExhibit: (payload) => http.post('/exhibits', payload),
  updateExhibit: (id, payload) => http.put(`/exhibits/${id}`, payload),
  removeExhibit: (id) => http.delete(`/exhibits/${id}`),
  uploadImages: (id, formData) => http.post(`/exhibits/${id}/images`, formData),
  removeImage: (id) => http.delete(`/images/${id}`),
  moveImage: (id, sort) => http.patch(`/images/${id}`, { sort }),

  comments: (params) => http.get('/admin/comments', { params }),
  auditComment: (id, status) => http.patch(`/admin/comments/${id}`, { status }),

  users: (params) => http.get('/admin/users', { params }),
  updateUser: (id, payload) => http.patch(`/admin/users/${id}`, payload),
}

export default http
