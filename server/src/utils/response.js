// 统一响应与业务错误
export const CODES = {
  OK: 0,
  BAD_REQUEST: 40001,
  UNAUTHORIZED: 40101,
  FORBIDDEN: 40301,
  NOT_FOUND: 40401,
  CONFLICT: 40901,
  RATE_LIMITED: 42901,
  SERVER_ERROR: 50001,
}

export class AppError extends Error {
  constructor(code, httpStatus, message) {
    super(message)
    this.code = code
    this.httpStatus = httpStatus
    this.expose = true
  }
}

export const badRequest = (message = '请求参数不正确') => new AppError(CODES.BAD_REQUEST, 400, message)
export const unauthorized = (message = '请先登录') => new AppError(CODES.UNAUTHORIZED, 401, message)
export const forbidden = (message = '没有操作权限') => new AppError(CODES.FORBIDDEN, 403, message)
export const notFound = (message = '内容不存在或已下架') => new AppError(CODES.NOT_FOUND, 404, message)
export const conflict = (message = '名称已存在') => new AppError(CODES.CONFLICT, 409, message)

export function ok(res, data = null, message = 'ok') {
  return res.json({ code: CODES.OK, message, data })
}

export function paged(list, total, page, pageSize) {
  return { list, total, page, pageSize }
}

// 把分页参数收进安全范围：page ≥ 1，pageSize 1—50
export function parsePaging(query) {
  const pageRaw = Number(query.page)
  const sizeRaw = Number(query.pageSize)
  const page = Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1
  let pageSize = Number.isInteger(sizeRaw) && sizeRaw >= 1 ? sizeRaw : 12
  if (pageSize > 50) pageSize = 50
  return { page, pageSize, offset: (page - 1) * pageSize }
}

export function escapeHtml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function publicUser(row) {
  return { id: row.id, username: row.username, nickname: row.nickname, role: row.role }
}
