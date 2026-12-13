import { Router } from 'express'
import { one, query } from '../db/pool.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { badRequest, notFound, ok, paged, parsePaging } from '../utils/response.js'
import { auth, requireRole } from '../middleware/auth.js'

export const adminRouter = Router()

adminRouter.get(
  '/stats',
  auth,
  requireRole('editor', 'admin'),
  asyncHandler(async (req, res) => {
    const exhibits = await one(
      'SELECT COUNT(*) AS total, SUM(status = 1) AS online, SUM(status = 0) AS offline FROM exhibits',
    )
    const categories = await one('SELECT COUNT(*) AS n FROM categories')
    const cities = await one('SELECT COUNT(*) AS n FROM cities')
    const pending = await one("SELECT COUNT(*) AS n FROM comments WHERE status = 'pending'")
    const users = await one('SELECT COUNT(*) AS n FROM users')

    const byCategory = await query(
      `SELECT c.name, c.slug, COUNT(e.id) AS count
       FROM categories c LEFT JOIN exhibits e ON e.category_id = c.id AND e.status = 1
       GROUP BY c.id, c.name, c.slug ORDER BY c.sort ASC`,
    )
    const byCity = await query(
      `SELECT ci.short_name AS city, COUNT(DISTINCT e.id) AS count
       FROM cities ci
       JOIN exhibit_cities ec ON ec.adcode = ci.adcode
       JOIN exhibits e ON e.id = ec.exhibit_id AND e.status = 1
       GROUP BY ci.adcode, ci.short_name
       ORDER BY count DESC, ci.adcode ASC
       LIMIT 21`,
    )
    const recentLogs = await query(
      `SELECT l.id, l.action, l.target_type AS targetType, l.target_id AS targetId, l.detail, l.created_at AS createdAt,
              u.username
       FROM audit_logs l LEFT JOIN users u ON u.id = l.user_id
       ORDER BY l.id DESC LIMIT 10`,
    )

    return ok(res, {
      exhibits: {
        total: Number(exhibits.total),
        online: Number(exhibits.online),
        offline: Number(exhibits.offline),
      },
      categories: Number(categories.n),
      cities: Number(cities.n),
      users: Number(users.n),
      pendingComments: Number(pending.n),
      byCategory: byCategory.map((r) => ({ ...r, count: Number(r.count) })),
      byCity: byCity.map((r) => ({ ...r, count: Number(r.count) })),
      recentLogs,
    })
  }),
)

// 用户管理：仅管理员可见
adminRouter.get(
  '/users',
  auth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { page, pageSize, offset } = parsePaging(req.query)
    const where = []
    const params = []

    const keyword = String(req.query.keyword || '').trim()
    if (keyword) {
      const like = `%${keyword.slice(0, 32)}%`
      where.push('(u.username LIKE ? OR u.nickname LIKE ?)')
      params.push(like, like)
    }
    if (['user', 'editor', 'admin'].includes(String(req.query.role))) {
      where.push('u.role = ?')
      params.push(String(req.query.role))
    }
    if (['0', '1'].includes(String(req.query.status))) {
      where.push('u.status = ?')
      params.push(Number(req.query.status))
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const totalRow = await one(`SELECT COUNT(*) AS n FROM users u ${whereSql}`, params)
    const rows = await query(
      `SELECT u.id, u.username, u.nickname, u.role, u.status, u.created_at AS createdAt,
              (SELECT COUNT(*) FROM comments c WHERE c.user_id = u.id) AS commentCount,
              (SELECT COUNT(*) FROM favorites f WHERE f.user_id = u.id) AS favoriteCount
       FROM users u
       ${whereSql}
       ORDER BY u.id ASC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset],
    )

    return ok(
      res,
      paged(
        rows.map((row) => ({
          ...row,
          status: Number(row.status),
          commentCount: Number(row.commentCount),
          favoriteCount: Number(row.favoriteCount),
        })),
        Number(totalRow.n),
        page,
        pageSize,
      ),
    )
  }),
)

// 修改用户的角色或启用状态
adminRouter.patch(
  '/users/:id',
  auth,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1) throw badRequest('id 不正确')
    if (id === req.user.id) throw badRequest('不能修改自己的账号，请让其他管理员操作')

    const target = await one('SELECT id, role, status FROM users WHERE id = ?', [id])
    if (!target) throw notFound()

    const sets = []
    const params = []
    let nextRole = null
    let nextStatus = null

    if (req.body?.role !== undefined) {
      const role = String(req.body.role)
      if (!['user', 'editor', 'admin'].includes(role)) throw badRequest('role 不正确')
      nextRole = role
      sets.push('role = ?')
      params.push(role)
    }
    if (req.body?.status !== undefined) {
      const status = Number(req.body.status)
      if (![0, 1].includes(status)) throw badRequest('status 只能是 0 或 1')
      nextStatus = status
      sets.push('status = ?')
      params.push(status)
    }
    if (!sets.length) throw badRequest('没有可更新的字段')

    // 防止把最后一个可用管理员停用或降级
    const losesAdmin =
      target.role === 'admin' &&
      ((nextRole !== null && nextRole !== 'admin') || nextStatus === 0)
    if (losesAdmin) {
      const others = await one(
        "SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND status = 1 AND id <> ?",
        [id],
      )
      if (Number(others.n) === 0) throw badRequest('至少保留一个可用的管理员账号')
    }

    await query(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, [...params, id])

    const detail = [
      nextRole !== null ? `角色→${nextRole}` : '',
      nextStatus !== null ? `状态→${nextStatus}` : '',
    ]
      .filter(Boolean)
      .join('，')
    await query(
      'INSERT INTO audit_logs (user_id, action, target_type, target_id, detail, ip) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, 'update', 'user', String(id), detail, req.ip],
    )

    const updated = await one('SELECT id, username, nickname, role, status FROM users WHERE id = ?', [id])
    return ok(res, { ...updated, status: Number(updated.status) }, '已保存')
  }),
)
