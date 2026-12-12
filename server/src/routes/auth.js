import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { one, query } from '../db/pool.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { badRequest, conflict, ok, publicUser, unauthorized } from '../utils/response.js'
import { auth } from '../middleware/auth.js'
import { loginLimiter, registerLimiter } from '../middleware/rateLimit.js'

export const authRouter = Router()

const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/
const issueToken = (user) => jwt.sign({ uid: user.id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpires })

async function writeLog({ userId, action, targetType, targetId, detail, ip }) {
  await query(
    'INSERT INTO audit_logs (user_id, action, target_type, target_id, detail, ip) VALUES (?, ?, ?, ?, ?, ?)',
    [userId || null, action, targetType || null, targetId || null, detail || null, ip || null],
  )
}

authRouter.post(
  '/register',
  registerLimiter,
  asyncHandler(async (req, res) => {
    const username = String(req.body?.username || '').trim()
    const password = String(req.body?.password || '')
    const nickname = String(req.body?.nickname || '').trim().slice(0, 32)

    if (!USERNAME_RE.test(username)) return res.status(400).json({ code: 40001, message: '用户名需 3—20 位字母、数字或下划线', data: null })
    if (password.length < 6 || password.length > 32) return res.status(400).json({ code: 40001, message: '密码需 6—32 位', data: null })

    const exists = await one('SELECT id FROM users WHERE username = ?', [username])
    if (exists) throw conflict('用户名已存在')

    const passwordHash = await bcrypt.hash(password, 10)
    const result = await query('INSERT INTO users (username, password_hash, nickname, role) VALUES (?, ?, ?, ?)', [
      username,
      passwordHash,
      nickname || username,
      'user',
    ])
    const user = await one('SELECT id, username, nickname, role, status FROM users WHERE id = ?', [result.insertId])
    await writeLog({ userId: user.id, action: 'create', targetType: 'user', targetId: String(user.id), detail: '注册', ip: req.ip })
    return ok(res, { token: issueToken(user), user: publicUser(user) })
  }),
)

authRouter.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const username = String(req.body?.username || '').trim()
    const password = String(req.body?.password || '')
    if (!username || !password) throw badRequest('请输入账号与密码')

    // 失败文案统一，不区分账号是否存在
    const user = await one('SELECT * FROM users WHERE username = ?', [username])
    const pass = user ? await bcrypt.compare(password, user.password_hash) : false
    if (!user || !pass) throw unauthorized('账号或密码不正确')
    if (user.status !== 1) throw unauthorized('账号已被停用')

    await writeLog({ userId: user.id, action: 'login', targetType: 'user', targetId: String(user.id), detail: '登录', ip: req.ip })
    return ok(res, { token: issueToken(user), user: publicUser(user) })
  }),
)

authRouter.get('/me', auth, (req, res) => ok(res, publicUser(req.user)))

authRouter.post(
  '/logout',
  auth,
  asyncHandler(async (req, res) => {
    await writeLog({ userId: req.user.id, action: 'logout', targetType: 'user', targetId: String(req.user.id), detail: '退出', ip: req.ip })
    return ok(res, null)
  }),
)
