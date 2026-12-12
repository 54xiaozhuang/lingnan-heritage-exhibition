import fs from 'node:fs'
import path from 'node:path'
import { Router } from 'express'
import { one, query } from '../db/pool.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { badRequest, notFound, ok, paged, parsePaging } from '../utils/response.js'
import { auth, optionalAuth, requireRole } from '../middleware/auth.js'
import { uploadImages, uploadDir } from '../middleware/upload.js'

export const exhibitsRouter = Router()
export const imagesRouter = Router()

const LEVELS = new Set(['national', 'provincial'])
const SLUG_RE = /^[a-z0-9-]{2,64}$/

function mapRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    categorySlug: row.categorySlug,
    level: row.level,
    intro: row.intro,
    regionText: row.region_text,
    cover: row.cover,
    sort: row.sort,
    status: row.status,
  }
}

async function resolveCategoryId(input) {
  if (input?.categoryId) {
    const c = await one('SELECT id FROM categories WHERE id = ?', [Number(input.categoryId)])
    return c?.id || null
  }
  if (input?.category) {
    const c = await one('SELECT id FROM categories WHERE slug = ?', [String(input.category)])
    return c?.id || null
  }
  return null
}

// 列表：公开只上架；editor 传 includeOffline=1 可看全部
exhibitsRouter.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { page, pageSize, offset } = parsePaging(req.query)
    const staff = ['editor', 'admin'].includes(req.user?.role)
    const includeOffline = req.query.includeOffline === '1' && staff
    const statusFilter = staff && ['0', '1'].includes(String(req.query.status ?? '')) ? Number(req.query.status) : null
    const where = []
    const params = []

    if (statusFilter !== null) {
      where.push('e.status = ?')
      params.push(statusFilter)
    } else if (!includeOffline) {
      where.push('e.status = 1')
    }

    if (req.query.category) {
      where.push('c.slug = ?')
      params.push(String(req.query.category).slice(0, 32))
    }
    if (req.query.level) {
      if (!LEVELS.has(String(req.query.level))) throw badRequest('level 只能是 national 或 provincial')
      where.push('e.level = ?')
      params.push(String(req.query.level))
    }
    if (req.query.zone) {
      where.push(
        'EXISTS (SELECT 1 FROM exhibit_cities ec JOIN cities ci ON ci.adcode = ec.adcode JOIN zones z ON z.id = ci.zone_id WHERE ec.exhibit_id = e.id AND z.code = ?)',
      )
      params.push(String(req.query.zone).slice(0, 16))
    }
    if (req.query.city) {
      where.push('EXISTS (SELECT 1 FROM exhibit_cities ec2 WHERE ec2.exhibit_id = e.id AND ec2.adcode = ?)')
      params.push(String(req.query.city).slice(0, 6))
    }
    if (req.query.keyword) {
      const kw = `%${String(req.query.keyword).trim().slice(0, 32)}%`
      where.push('(e.title LIKE ? OR e.intro LIKE ?)')
      params.push(kw, kw)
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const totalRow = await one(
      `SELECT COUNT(*) AS total FROM exhibits e JOIN categories c ON c.id = e.category_id ${whereSql}`,
      params,
    )
    const rows = await query(
      `SELECT e.id, e.slug, e.title, e.level, e.intro, e.region_text, e.cover, e.sort, e.status,
              c.name AS category, c.slug AS categorySlug
       FROM exhibits e JOIN categories c ON c.id = e.category_id
       ${whereSql}
       ORDER BY e.sort ASC, e.id ASC
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset],
    )

    return ok(res, paged(rows.map(mapRow), Number(totalRow.total), page, pageSize))
  }),
)

// 详情：公开看上架；editor / admin 可看下架
exhibitsRouter.get(
  '/:slug',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const staff = ['editor', 'admin'].includes(req.user?.role)
    const row = await one(
      `SELECT e.*, c.name AS category, c.slug AS categorySlug
       FROM exhibits e JOIN categories c ON c.id = e.category_id
       WHERE e.slug = ? ${staff ? '' : 'AND e.status = 1'}`,
      [req.params.slug],
    )
    if (!row) throw notFound()

    const images = await query(
      'SELECT id, url, caption, source, sort FROM exhibit_images WHERE exhibit_id = ? ORDER BY sort ASC, id ASC',
      [row.id],
    )
    const cities = await query(
      `SELECT ci.adcode, ci.name, ci.short_name AS shortName, ec.role, ec.sort
       FROM exhibit_cities ec JOIN cities ci ON ci.adcode = ec.adcode
       WHERE ec.exhibit_id = ?
       ORDER BY (ec.role = 'primary') DESC, ec.sort ASC`,
      [row.id],
    )
    const commentRow = await one("SELECT COUNT(*) AS n FROM comments WHERE exhibit_id = ? AND status = 'approved'", [row.id])

    let favorited = false
    if (req.user) {
      const fav = await one('SELECT 1 AS f FROM favorites WHERE user_id = ? AND exhibit_id = ?', [req.user.id, row.id])
      favorited = Boolean(fav)
    }

    return ok(res, {
      ...mapRow(row),
      history: row.history,
      craft: row.craft,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      images,
      cities,
      commentCount: Number(commentRow.n),
      favorited,
    })
  }),
)

function normalizeBody(body) {
  return {
    title: body?.title !== undefined ? String(body.title).trim() : undefined,
    slug: body?.slug !== undefined ? String(body.slug).trim() : undefined,
    level: body?.level !== undefined ? String(body.level) : undefined,
    intro: body?.intro !== undefined ? String(body.intro).trim() : undefined,
    history: body?.history !== undefined ? String(body.history) : undefined,
    craft: body?.craft !== undefined ? String(body.craft) : undefined,
    regionText: body?.regionText !== undefined ? String(body.regionText).trim().slice(0, 128) : undefined,
    cover: body?.cover !== undefined ? String(body.cover).trim().slice(0, 255) : undefined,
    sort: body?.sort !== undefined ? Number(body.sort) : undefined,
    status: body?.status !== undefined ? Number(body.status) : undefined,
  }
}

exhibitsRouter.post(
  '/',
  auth,
  requireRole('editor', 'admin'),
  asyncHandler(async (req, res) => {
    const body = normalizeBody(req.body)
    if (!body.title || body.title.length > 64) throw badRequest('标题必填且不超过 64 字')
    if (!body.slug || !SLUG_RE.test(body.slug)) throw badRequest('slug 需为 2—64 位小写字母、数字或连字符')
    if (!LEVELS.has(body.level)) throw badRequest('level 只能是 national 或 provincial')
    if (!body.intro || body.intro.length > 255) throw badRequest('简介必填且不超过 255 字')
    if (!body.cover) throw badRequest('封面上传后必填')

    const categoryId = await resolveCategoryId(req.body)
    if (!categoryId) throw badRequest('门类不存在')

    const dup = await one('SELECT id FROM exhibits WHERE slug = ?', [body.slug])
    if (dup) throw badRequest('slug 已存在')

    const maxRow = await one('SELECT COALESCE(MAX(sort), 0) AS m FROM exhibits')
    const sort = Number.isInteger(body.sort) ? body.sort : Number(maxRow.m) + 1
    const status = body.status === 0 ? 0 : 1

    const result = await query(
      `INSERT INTO exhibits (slug, title, category_id, level, intro, history, craft, region_text, cover, sort, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [body.slug, body.title, categoryId, body.level, body.intro, body.history || null, body.craft || null, body.regionText || null, body.cover, sort, status],
    )

    const cities = Array.isArray(req.body?.cities) ? req.body.cities.slice(0, 21) : []
    for (const item of cities) {
      if (!/^\d{6}$/.test(String(item.adcode))) continue
      await query('INSERT IGNORE INTO exhibit_cities (exhibit_id, adcode, role, sort) VALUES (?, ?, ?, ?)', [
        result.insertId,
        String(item.adcode),
        item.role === 'secondary' ? 'secondary' : 'primary',
        Number(item.sort) || 0,
      ])
    }

    const created = await one('SELECT * FROM exhibits WHERE id = ?', [result.insertId])
    return ok(res, created ? { id: created.id, slug: created.slug, title: created.title, status: created.status } : null, '已创建')
  }),
)

exhibitsRouter.put(
  '/:id',
  auth,
  requireRole('editor', 'admin'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1) throw badRequest('id 不正确')
    const exists = await one('SELECT id FROM exhibits WHERE id = ?', [id])
    if (!exists) throw notFound()

    const body = normalizeBody(req.body)
    const sets = []
    const params = []
    const push = (col, val) => {
      if (val === undefined) return
      sets.push(`${col} = ?`)
      params.push(val)
    }

    if (body.title !== undefined) {
      if (!body.title || body.title.length > 64) throw badRequest('标题不超过 64 字')
      push('title', body.title)
    }
    if (body.slug !== undefined) {
      if (!SLUG_RE.test(body.slug)) throw badRequest('slug 格式不正确')
      const dup = await one('SELECT id FROM exhibits WHERE slug = ? AND id <> ?', [body.slug, id])
      if (dup) throw badRequest('slug 已存在')
      push('slug', body.slug)
    }
    if (body.level !== undefined) {
      if (!LEVELS.has(body.level)) throw badRequest('level 只能是 national 或 provincial')
      push('level', body.level)
    }
    if (body.intro !== undefined) {
      if (!body.intro || body.intro.length > 255) throw badRequest('简介不超过 255 字')
      push('intro', body.intro)
    }
    if (body.history !== undefined) push('history', body.history)
    if (body.craft !== undefined) push('craft', body.craft)
    if (body.regionText !== undefined) push('region_text', body.regionText)
    if (body.cover !== undefined) {
      if (!body.cover) throw badRequest('封面不能为空')
      push('cover', body.cover)
    }
    if (Number.isInteger(body.sort)) push('sort', body.sort)
    if (body.status !== undefined) push('status', body.status === 0 ? 0 : 1)

    if (req.body?.categoryId !== undefined || req.body?.category !== undefined) {
      const categoryId = await resolveCategoryId(req.body)
      if (!categoryId) throw badRequest('门类不存在')
      push('category_id', categoryId)
    }

    if (!sets.length) throw badRequest('没有可更新的字段')
    await query(`UPDATE exhibits SET ${sets.join(', ')} WHERE id = ?`, [...params, id])

    const updated = await one('SELECT id, slug, title, status FROM exhibits WHERE id = ?', [id])
    return ok(res, updated, '已保存')
  }),
)

exhibitsRouter.delete(
  '/:id',
  auth,
  requireRole('editor', 'admin'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id)
    const exists = await one('SELECT id FROM exhibits WHERE id = ?', [id])
    if (!exists) throw notFound()
    await query('UPDATE exhibits SET status = 0 WHERE id = ?', [id])
    return ok(res, { id, status: 0 }, '已下架')
  }),
)

exhibitsRouter.post(
  '/:id/images',
  auth,
  requireRole('editor', 'admin'),
  uploadImages.array('files', 6),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id)
    const exists = await one('SELECT id FROM exhibits WHERE id = ?', [id])
    if (!exists) throw notFound()
    const files = req.files || []
    if (!files.length) throw badRequest('未收到图片')

    // 从现有最大 sort 往后排，避免与已有图片重复
    const maxRow = await one('SELECT COALESCE(MAX(sort), -1) AS m FROM exhibit_images WHERE exhibit_id = ?', [id])
    const base = Number(maxRow.m) + 1

    const created = []
    for (const [i, file] of files.entries()) {
      const url = `/uploads/${file.filename}`
      const result = await query('INSERT INTO exhibit_images (exhibit_id, url, caption, source, sort) VALUES (?, ?, ?, ?, ?)', [
        id,
        url,
        null,
        null,
        base + i,
      ])
      created.push({ id: result.insertId, url })
    }
    return ok(res, created, '已上传')
  }),
)

imagesRouter.patch(
  '/:id',
  auth,
  requireRole('editor', 'admin'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id)
    const sort = Number(req.body?.sort)
    if (!Number.isInteger(sort) || sort < 0) throw badRequest('sort 不正确')
    const row = await one('SELECT id FROM exhibit_images WHERE id = ?', [id])
    if (!row) throw notFound()
    await query('UPDATE exhibit_images SET sort = ? WHERE id = ?', [sort, id])
    return ok(res, { id, sort }, '已排序')
  }),
)

imagesRouter.delete(
  '/:id',
  auth,
  requireRole('editor', 'admin'),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id)
    const row = await one('SELECT id, url FROM exhibit_images WHERE id = ?', [id])
    if (!row) throw notFound()
    await query('DELETE FROM exhibit_images WHERE id = ?', [id])
    // 只删 uploads 目录内的文件，且只取 basename
    if (row.url.startsWith('/uploads/')) {
      const file = path.join(uploadDir, path.basename(row.url))
      fs.rm(file, { force: true }, () => {})
    }
    return ok(res, { id }, '已删除')
  }),
)
