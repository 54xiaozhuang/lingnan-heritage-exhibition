import 'dotenv/config'

const num = (v, d) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : d
}

export const env = {
  port: num(process.env.PORT, 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: num(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'lingnan_heritage',
  },
  jwtSecret: process.env.JWT_SECRET || 'dev_only_change_me',
  jwtExpires: process.env.JWT_EXPIRES || '2h',
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  maxUploadMb: num(process.env.MAX_UPLOAD_MB, 5),
}

if (env.nodeEnv === 'production' && env.jwtSecret.startsWith('dev_only')) {
  throw new Error('生产环境必须配置独立的 JWT_SECRET')
}
