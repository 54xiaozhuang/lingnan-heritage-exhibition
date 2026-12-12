import { AppError, CODES } from '../utils/response.js'

export function requestId(req, res, next) {
  req.id = crypto.randomUUID()
  res.setHeader('X-Request-Id', req.id)
  next()
}

export function notFoundHandler(req, res, next) {
  next(new AppError(CODES.NOT_FOUND, 404, '接口不存在'))
}

// 对外只返回统一错误码与安全文案；SQL、堆栈、路径只写服务端日志
export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.httpStatus).json({ code: err.code, message: err.message, data: null })
  }

  if (err?.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? '图片超过大小限制' : '上传参数不正确'
    return res.status(400).json({ code: CODES.BAD_REQUEST, message, data: null })
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ code: CODES.BAD_REQUEST, message: '请求参数不正确', data: null })
  }

  if (err?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ code: CODES.CONFLICT, message: '名称已存在', data: null })
  }

  console.error(`[error][${req.id}]`, err)
  return res.status(500).json({ code: CODES.SERVER_ERROR, message: '服务器开小差了', data: null })
}
