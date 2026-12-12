import { Router } from 'express'
import { one, query } from '../db/pool.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ok } from '../utils/response.js'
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
