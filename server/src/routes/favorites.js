import { Router } from 'express'
import { one, query } from '../db/pool.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { badRequest, ok, paged, parsePaging } from '../utils/response.js'
import { auth } from '../middleware/auth.js'

export const favoritesRouter = Router()

favoritesRouter.get(
  '/',
  auth,
  asyncHandler(async (req, res) => {
    const { page, pageSize, offset } = parsePaging(req.query)
    const totalRow = await one('SELECT COUNT(*) AS n FROM favorites WHERE user_id = ?', [req.user.id])
    const rows = await query(
      `SELECT e.id, e.slug, e.title, c.name AS category, e.cover, e.region_text AS regionText, f.created_at AS createdAt
       FROM favorites f
       JOIN exhibits e ON e.id = f.exhibit_id AND e.status = 1
       JOIN categories c ON c.id = e.category_id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC
       LIMIT ? OFFSET ?`,
      [req.user.id, pageSize, offset],
    )
    return ok(res, paged(rows, Number(totalRow.n), page, pageSize))
  }),
)

favoritesRouter.post(
  '/',
  auth,
  asyncHandler(async (req, res) => {
    const exhibitId = Number(req.body?.exhibitId)
    if (!Number.isInteger(exhibitId) || exhibitId < 1) throw badRequest('exhibitId 不正确')
    const exhibit = await one('SELECT id FROM exhibits WHERE id = ? AND status = 1', [exhibitId])
    if (!exhibit) throw badRequest('展品不存在或已下架')
    // 幂等：重复收藏不报错
    await query('INSERT IGNORE INTO favorites (user_id, exhibit_id) VALUES (?, ?)', [req.user.id, exhibitId])
    return ok(res, { exhibitId, favorited: true }, '已收藏')
  }),
)

favoritesRouter.delete(
  '/:exhibitId',
  auth,
  asyncHandler(async (req, res) => {
    const exhibitId = Number(req.params.exhibitId)
    if (!Number.isInteger(exhibitId) || exhibitId < 1) throw badRequest('exhibitId 不正确')
    await query('DELETE FROM favorites WHERE user_id = ? AND exhibit_id = ?', [req.user.id, exhibitId])
    return ok(res, { exhibitId, favorited: false }, '已取消收藏')
  }),
)
