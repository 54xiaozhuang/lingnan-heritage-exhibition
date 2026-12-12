import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { one } from '../db/pool.js'
import { forbidden, unauthorized } from '../utils/response.js'

async function loadUser(uid) {
  return one('SELECT id, username, nickname, role, status FROM users WHERE id = ?', [uid])
}

function readToken(req) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ')) return null
  return header.slice(7).trim()
}

export async function auth(req, res, next) {
  const token = readToken(req)
  if (!token) return next(unauthorized())
  try {
    const payload = jwt.verify(token, env.jwtSecret)
    const user = await loadUser(payload.uid)
    if (!user || user.status !== 1) return next(unauthorized())
    req.user = user
    return next()
  } catch {
    return next(unauthorized())
  }
}

export async function optionalAuth(req, res, next) {
  const token = readToken(req)
  if (!token) return next()
  try {
    const payload = jwt.verify(token, env.jwtSecret)
    const user = await loadUser(payload.uid)
    if (user && user.status === 1) req.user = user
  } catch {
    /* 游客继续 */
  }
  return next()
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(unauthorized())
    if (!roles.includes(req.user.role)) return next(forbidden())
    return next()
  }
}
