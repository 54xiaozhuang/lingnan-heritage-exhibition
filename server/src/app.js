import express from 'express'
import cors from 'cors'
import path from 'node:path'
import { env } from './config/env.js'
import { pool } from './db/pool.js'
import { requestId, notFoundHandler, errorHandler } from './middleware/error.js'
import { globalLimiter } from './middleware/rateLimit.js'
import { authRouter } from './routes/auth.js'
import { exhibitsRouter, imagesRouter } from './routes/exhibits.js'
import { metaRouter } from './routes/meta.js'
import { commentsRouter, adminCommentsRouter } from './routes/comments.js'
import { favoritesRouter } from './routes/favorites.js'
import { adminRouter } from './routes/admin.js'
import { ok } from './utils/response.js'

export const app = express()

app.disable('x-powered-by')
app.use(cors({ origin: true }))
app.use(express.json({ limit: '100kb' }))
app.use(requestId)
app.use(globalLimiter)

// 上传文件静态访问；只暴露 uploads 目录
app.use('/uploads', express.static(path.resolve(process.cwd(), env.uploadDir), { index: false, maxAge: '7d' }))

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1')
    return ok(res, { status: 'ok', db: 'up' })
  } catch (err) {
    return next(err)
  }
})

app.use('/api/auth', authRouter)
app.use('/api/exhibits', exhibitsRouter)
app.use('/api/images', imagesRouter)
app.use('/api', metaRouter)
app.use('/api', commentsRouter)
app.use('/api/favorites', favoritesRouter)
app.use('/api/admin/comments', adminCommentsRouter)
app.use('/api/admin', adminRouter)

app.use(notFoundHandler)
app.use(errorHandler)

if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(env.port, () => {
    console.log(`[server] http://127.0.0.1:${env.port}/api  db=${env.db.host}:${env.db.port}/${env.db.database}`)
  })
  const shutdown = () => {
    server.close(() => pool.end().finally(() => process.exit(0)))
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

export default app
