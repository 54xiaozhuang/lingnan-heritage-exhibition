/**
 * 展品文字体检：node tools/audit_exhibit_text.mjs
 * 输出每件的门类、intro / craft / origin 字数与视频数，按门类汇总
 */
import { buildSync } from 'esbuild'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outfile = resolve(root, '.tmp/exhibits-data.cjs')

buildSync({
  entryPoints: [resolve(root, 'src/data/exhibits.js')],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile,
  alias: { '@': resolve(root, 'src') },
  define: { 'import.meta.env.BASE_URL': '"/"' },
  loader: { '.jpg': 'text', '.png': 'text' },
})

const require = createRequire(import.meta.url)
const { exhibits, categories } = require(outfile)

const len = (s) => (s || '').replace(/\s/g, '').length
const rows = exhibits.map((item) => ({
  no: item.no,
  slug: item.slug,
  name: item.name,
  category: item.category,
  intro: len(item.intro),
  craft: len(item.craft),
  origin: len(item.origin),
  sum: len(item.intro) + len(item.craft) + len(item.origin),
  videos: (item.videos || []).length,
}))

rows.sort((a, b) => a.sum - b.sum)
console.log('门类：', categories.join(' / '))
console.log('\n按总字数升序：')
for (const r of rows) {
  console.log(
    `${r.no} ${r.name.padEnd(6, '　')} ${r.category.padEnd(6, '　')} intro=${String(r.intro).padStart(3)} craft=${String(r.craft).padStart(3)} origin=${String(r.origin).padStart(3)} 合计=${String(r.sum).padStart(4)} 视频=${r.videos}`
  )
}

console.log('\n门类汇总：')
const byCat = {}
for (const r of rows) {
  byCat[r.category] = byCat[r.category] || { n: 0, sum: 0, names: [], videos: 0 }
  byCat[r.category].n += 1
  byCat[r.category].sum += r.sum
  byCat[r.category].names.push(r.name)
  byCat[r.category].videos += r.videos
}
for (const [cat, v] of Object.entries(byCat)) {
  console.log(`${cat}: ${v.n} 件，平均 ${Math.round(v.sum / v.n)} 字，视频 ${v.videos} 条 — ${v.names.join('、')}`)
}

const short = rows.filter((r) => r.sum < 220)
console.log(`\n总字数 < 220 的展品：${short.length} 件`)
console.log(short.map((r) => `${r.name}(${r.sum})`).join('、'))
