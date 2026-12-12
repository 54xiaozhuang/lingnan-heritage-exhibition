import rateLimit from 'express-rate-limit'
import { CODES } from '../utils/response.js'

const handler = (req, res) => {
  res.status(429).json({ code: CODES.RATE_LIMITED, message: '操作过于频繁，请稍后再试', data: null })
}

const base = {
  standardHeaders: true,
  legacyHeaders: false,
  handler,
}

// 全局兜底：每 IP 每分钟 120 次，够页面正常翻页与筛选
export const globalLimiter = rateLimit({ ...base, windowMs: 60 * 1000, limit: 120 })

// 登录：每 IP 每分钟 5 次，防撞库
export const loginLimiter = rateLimit({ ...base, windowMs: 60 * 1000, limit: 5 })

// 注册：每 IP 每分钟 10 次
export const registerLimiter = rateLimit({ ...base, windowMs: 60 * 1000, limit: 10 })

// 发表评论：每 IP 每分钟 10 次（业务层再按用户限 1 分钟 1 条）
export const commentLimiter = rateLimit({ ...base, windowMs: 60 * 1000, limit: 10 })
