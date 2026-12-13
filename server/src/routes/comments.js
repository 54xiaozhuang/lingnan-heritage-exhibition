import { Router } from 'express'
import { one, query } from '../db/pool.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { badRequest, escapeHtml, notFound, ok, paged, parsePaging } from '../utils/response.js'
import { auth, optionalAuth, requireRole } from '../middleware/auth.js'
import { commentLimiter } from '../middleware/rateLimit.js'

export const commentsRouter = Router()
export const adminCommentsRouter = Router()

commentsRouter.get(
  '/exhibits/:slug/comments',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const exhibit = await one('SELECT id FROM exhibits WHERE slug = ? AND status = 1', [req.params.slug])
    if (!exhibit) throw notFound()
    const { page, pageSize, offset } = parsePaging(req.query)

    // 游客只看审核通过；登录用户额外看到自己待审的留言
    const mine = req.user?.id || 0
    const where = mine
      ? "(cm.status = 'approved' OR (cm.user_id = ? AND cm.status = 'pending'))"
      : "cm.status = 'approved'"
    const whereParams = mine ? [exhibit.id, mine] : [exhibit.id]

    const totalRow = await one(
      `SELECT COUNT(*) AS n FROM comments cm WHERE cm.exhibit_id = ? AND ${where}`,
      whereParams,
    )
    const rows = await query(
      `SELECT cm.id, cm.content, cm.status, cm.created_at AS createdAt, u.nickname, u.username
       FROM comments cm JOIN users u ON u.id = cm.user_id
       WHERE cm.exhibit_id = ? AND ${where}
       ORDER BY cm.created_at DESC
       LIMIT ? OFFSET ?`,
      [...whereParams, pageSize, offset],
    )
    return ok(res, paged(rows, Number(totalRow.n), page, pageSize))
  }),
)

commentsRouter.post(
  '/exhibits/:slug/comments',
  auth,
  commentLimiter,
  asyncHandler(async (req, res) => {
    const content = String(req.body?.content || '').trim()
    if (content.length < 1 || content.length > 500) throw badRequest('评论需 1—500 字')

    const exhibit = await one('SELECT id FROM exhibits WHERE slug = ? AND status = 1', [req.params.slug])
    if (!exhibit) throw notFound()

    const recent = await one(
      'SELECT id FROM comments WHERE user_id = ? AND exhibit_id = ? AND created_at > (NOW() - INTERVAL 1 MINUTE) LIMIT 1',
      [req.user.id, exhibit.id],
    )
    if (recent) throw badRequest('同一展品 1 分钟内只能发表 1 条')

    const result = await query('INSERT INTO comments (exhibit_id, user_id, content, status) VALUES (?, ?, ?, ?)', [
      exhibit.id,
      req.user.id,
      escapeHtml(content),
      'pending',
    ])
    return ok(res, { id: result.insertId, status: 'pending' }, '已提交，审核后展示')
  }),
)

adminCommentsRouter.get(
  '/',
  auth,
  requireRole('editor', 'admin'),
  asyncHandler(async (req, res) => {
    const { page, pageSize, offset } = parsePaging(req.query)
    const status = ['pending', 'approved', 'rejected'].includes(String(req.query.status)) ? String(req.query.status) : 'pending'
    const totalRow = await one('SELECT COUNT(*) AS n FROM comments WHERE status = ?', [status])
    const rows = await query(
      `SELECT cm.id, cm.content, cm.status, cm.created_at AS createdAt,
              e.slug AS exhibitSlug, e.title AS exhibitTitle, u.nickname, u.username
       FROM comments cm
       JOIN exhibits e ON e.id = cm.exhibit_id
       JOIN users u ON u.id = cm.user_id
       WHERE cm.status = ?
       ORDER BY cm.created_at ASC
       LIMIT ? OFFSET ?`,
      [status, pageSize, offset],
    )
    return ok(res, { ...paged(rows, Number(totalRow.n), page, pageSize), status })
  }),
)

adminCommentsRouter.patch(
  '/:id',
  auth,
  requireRole('editor', 'admin'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id)
    const status = String(req.body?.status || '')
    if (!['approved', 'rejected'].includes(status)) throw badRequest('status 只能是 approved 或 rejected')
    const exists = await one('SELECT id FROM comments WHERE id = ?', [id])
    if (!exists) throw notFound()
    await query('UPDATE comments SET status = ?, audited_by = ?, audited_at = NOW() WHERE id = ?', [status, req.user.id, id])
    return ok(res, { id, status }, '已处理')
  }),
)
