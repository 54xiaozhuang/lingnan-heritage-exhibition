const BASE = '/api'

/**
 * 统一请求封装：成功返回 data，失败抛出带 message 的 Error。
 * 业务码 0 视为成功；HTTP 非 2xx 或 code 非 0 均走 reject。
 */
export function request(path, { method = 'GET', data, token } = {}) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE}${path}`,
      method,
      data,
      timeout: 12000,
      header: token ? { Authorization: `Bearer ${token}` } : {},
      success: (res) => {
        const body = res.data
        if (res.statusCode >= 200 && res.statusCode < 300 && body && body.code === 0) {
          resolve(body.data)
        } else {
          const msg = (body && body.message) || `请求失败（${res.statusCode}）`
          reject(new Error(msg))
        }
      },
      fail: (err) => reject(new Error(err.errMsg || '网络异常，请稍后再试')),
    })
  })
}
