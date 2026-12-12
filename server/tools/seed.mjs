import dotenv from 'dotenv'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
dotenv.config({ path: path.join(root, 'server/.env') })
const bundle = path.join(root, 'server/.tmp/data.bundle.mjs')
if (!fs.existsSync(bundle)) {
  console.error('缺少数据 bundle，请先运行 node server/tools/export-data.mjs')
  process.exit(1)
}
const { exhibits, cityList, exhibitCity } = await import(pathToFileURL(bundle).href)

const ZONES = [
  { code: 'guangfu', name: '广府文化区', sort: 1 },
  { code: 'chaoshan', name: '潮汕文化区', sort: 2 },
  { code: 'kejia', name: '客家文化区', sort: 3 },
  { code: 'leizhou', name: '雷州文化区', sort: 4 },
]

const CATEGORIES = [
  ['folk-literature', '民间文学', 1],
  ['traditional-music', '传统音乐', 2],
  ['traditional-dance', '传统舞蹈', 3],
  ['traditional-drama', '传统戏剧', 4],
  ['quyi', '曲艺', 5],
  ['acrobatics', '传统体育、游艺与杂技', 6],
  ['traditional-arts', '传统美术', 7],
  ['traditional-crafts', '传统技艺', 8],
  ['traditional-medicine', '传统医药', 9],
  ['folklore', '民俗', 10],
]

const ZONE_CODE = { 广府: 'guangfu', 潮汕: 'chaoshan', 客家: 'kejia', 雷州: 'leizhou' }
const NO_LABEL = new Set(['440300', '440400', '440500', '441900', '442000'])

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3307),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
  charset: 'utf8mb4',
})

const schemaSql = fs.readFileSync(path.join(root, 'server/sql/schema.sql'), 'utf8')
await conn.query(schemaSql)
await conn.query(`USE ${process.env.DB_NAME || 'lingnan_heritage'}`)
console.log('schema ready')

const zoneId = {}
for (const z of ZONES) {
  const [r] = await conn.query('INSERT INTO zones (code, name, sort) VALUES (?, ?, ?)', [z.code, z.name, z.sort])
  zoneId[z.code] = r.insertId
}

const categoryId = {}
for (const [slug, name, sort] of CATEGORIES) {
  const [r] = await conn.query('INSERT INTO categories (slug, name, sort) VALUES (?, ?, ?)', [slug, name, sort])
  categoryId[name] = r.insertId
}

const cityRows = cityList.map((c) => {
  const adcode = String(c.adcode)
  return [adcode, c.name, c.short, zoneId[ZONE_CODE[c.cultureZone] || 'guangfu'], NO_LABEL.has(adcode) ? 0 : 1]
})
for (const row of cityRows) {
  await conn.query('INSERT INTO cities (adcode, name, short_name, zone_id, has_label) VALUES (?, ?, ?, ?, ?)', row)
}

let imageCount = 0
let cityCount = 0
for (const [i, e] of exhibits.entries()) {
  if (!categoryId[e.category]) throw new Error(`未知门类：${e.category}（${e.slug}）`)
  const level = String(e.level).startsWith('国家级') ? 'national' : 'provincial'
  const [r] = await conn.query(
    `INSERT INTO exhibits (slug, title, category_id, level, intro, history, craft, region_text, cover, sort, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    [e.slug, e.name, categoryId[e.category], level, e.intro, e.origin || null, e.craft || null, e.region || null, e.cover, i + 1],
  )
  const exhibitId = r.insertId

  const cityInfo = exhibitCity[e.slug]
  if (cityInfo) {
    const list = [
      { adcode: String(cityInfo.primary), role: 'primary', sort: 0 },
      ...(cityInfo.secondary || []).map((a, k) => ({ adcode: String(a), role: 'secondary', sort: k + 1 })),
    ]
    for (const c of list) {
      await conn.query('INSERT IGNORE INTO exhibit_cities (exhibit_id, adcode, role, sort) VALUES (?, ?, ?, ?)', [
        exhibitId,
        c.adcode,
        c.role,
        c.sort,
      ])
      cityCount += 1
    }
  }

  for (const [k, g] of (e.gallery || []).entries()) {
    const caption = g.caption || null
    let source = null
    if (caption && caption.includes('图片来源：')) source = caption.split('图片来源：')[1].trim().slice(0, 128)
    await conn.query('INSERT INTO exhibit_images (exhibit_id, url, caption, source, sort) VALUES (?, ?, ?, ?, ?)', [
      exhibitId,
      g.src,
      caption,
      source,
      k,
    ])
    imageCount += 1
  }
}

const accounts = [
  ['admin', 'feiyi2026', '管理员', 'admin'],
  ['demo', 'feiyi2026', '演示观众', 'editor'],
  ['viewer', 'feiyi2026', '普通观众', 'user'],
]
const userId = {}
for (const [username, password, nickname, role] of accounts) {
  const hash = await bcrypt.hash(password, 10)
  const [r] = await conn.query('INSERT INTO users (username, password_hash, nickname, role) VALUES (?, ?, ?, ?)', [
    username,
    hash,
    nickname,
    role,
  ])
  userId[username] = r.insertId
}

const yuexiu = await conn.query('SELECT id FROM exhibits WHERE slug = ?', ['yuexiu'])
const guangcai = await conn.query('SELECT id FROM exhibits WHERE slug = ?', ['guangcai'])
await conn.query('INSERT INTO comments (exhibit_id, user_id, content, status, audited_by, audited_at) VALUES (?, ?, ?, ?, ?, NOW())', [
  yuexiu[0][0].id,
  userId.viewer,
  '针脚细密，孔雀翎的光泽在灯下很明显。',
  'approved',
  userId.demo,
])
await conn.query('INSERT INTO comments (exhibit_id, user_id, content, status) VALUES (?, ?, ?, ?)', [
  guangcai[0][0].id,
  userId.viewer,
  '想看看金彩在自然光下的效果。',
  'pending',
])
await conn.query('INSERT IGNORE INTO favorites (user_id, exhibit_id) VALUES (?, ?), (?, ?)', [
  userId.demo,
  yuexiu[0][0].id,
  userId.demo,
  guangcai[0][0].id,
])

const [[sum]] = await conn.query(
  `SELECT (SELECT COUNT(*) FROM exhibits) AS exhibits,
          (SELECT COUNT(*) FROM exhibit_images) AS images,
          (SELECT COUNT(*) FROM cities) AS cities,
          (SELECT COUNT(*) FROM exhibit_cities) AS links,
          (SELECT COUNT(*) FROM users) AS users,
          (SELECT COUNT(*) FROM comments) AS comments`,
)
console.log('seeded ->', sum)
await conn.end()
