import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import multer from 'multer'
import { env } from '../config/env.js'
import { badRequest } from '../utils/response.js'

const uploadDir = path.resolve(process.cwd(), env.uploadDir)
fs.mkdirSync(uploadDir, { recursive: true })

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  // 不信任原文件名，统一按时间戳 + UUID 重命名
  filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomUUID()}${EXT[file.mimetype] || ''}`),
})

export const uploadImages = multer({
  storage,
  limits: { fileSize: env.maxUploadMb * 1024 * 1024, files: 6 },
  fileFilter: (req, file, cb) => {
    if (!EXT[file.mimetype]) return cb(badRequest('仅支持 JPG / PNG / WebP 图片'))
    return cb(null, true)
  },
})

export { uploadDir }
