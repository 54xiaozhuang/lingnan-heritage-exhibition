import { Router } from 'express'
import { one, query } from '../db/pool.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ok } from '../utils/response.js'

export const metaRouter = Router()

metaRouter.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const rows = await query(
      `SELECT c.id, c.slug, c.name, c.sort, COUNT(e.id) AS count
       FROM categories c
       LEFT JOIN exhibits e ON e.category_id = c.id AND e.status = 1
       GROUP BY c.id, c.slug, c.name, c.sort
       ORDER BY c.sort ASC`,
    )
    return ok(res, rows.map((r) => ({ ...r, count: Number(r.count) })))
  }),
)

metaRouter.get(
  '/zones',
  asyncHandler(async (req, res) => {
    const rows = await query(
      `SELECT z.id, z.code, z.name, z.sort,
              COUNT(DISTINCT ec.exhibit_id) AS count
       FROM zones z
       LEFT JOIN cities ci ON ci.zone_id = z.id
       LEFT JOIN exhibit_cities ec ON ec.adcode = ci.adcode
       LEFT JOIN exhibits e ON e.id = ec.exhibit_id AND e.status = 1
       GROUP BY z.id, z.code, z.name, z.sort
       ORDER BY z.sort ASC`,
    )
    return ok(res, rows.map((r) => ({ ...r, count: Number(r.count) })))
  }),
)

metaRouter.get(
  '/cities',
  asyncHandler(async (req, res) => {
    const rows = await query(
      `SELECT ci.adcode, ci.name, ci.short_name AS shortName, z.name AS zone, z.code AS zoneCode,
              ci.lng, ci.lat, ci.has_label AS hasLabel,
              COUNT(DISTINCT ec.exhibit_id) AS count
       FROM cities ci
       JOIN zones z ON z.id = ci.zone_id
       LEFT JOIN exhibit_cities ec ON ec.adcode = ci.adcode
       LEFT JOIN exhibits e ON e.id = ec.exhibit_id AND e.status = 1
       GROUP BY ci.adcode, ci.name, ci.short_name, z.name, z.code, ci.lng, ci.lat, ci.has_label
       ORDER BY ci.adcode ASC`,
    )
    return ok(
      res,
      rows.map((r) => ({
        ...r,
        hasLabel: Boolean(r.hasLabel),
        count: Number(r.count),
        lng: r.lng === null ? null : Number(r.lng),
        lat: r.lat === null ? null : Number(r.lat),
      })),
    )
  }),
)

metaRouter.get(
  '/cities/:adcode/exhibits',
  asyncHandler(async (req, res) => {
    const adcode = String(req.params.adcode)
    const city = await one('SELECT adcode, name, short_name AS shortName FROM cities WHERE adcode = ?', [adcode])
    if (!city) return ok(res, { city: null, list: [] })
    const rows = await query(
      `SELECT e.id, e.slug, e.title, c.name AS category, e.level, e.region_text AS regionText,
              e.cover, ec.role, ec.sort
       FROM exhibit_cities ec
       JOIN exhibits e ON e.id = ec.exhibit_id AND e.status = 1
       JOIN categories c ON c.id = e.category_id
       WHERE ec.adcode = ?
       ORDER BY ec.role = 'primary' DESC, e.sort ASC`,
      [adcode],
    )
    return ok(res, { city, list: rows })
  }),
)
