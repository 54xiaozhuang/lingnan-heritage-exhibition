// 生成 3D 展馆挂画数据（public/hall-3d/exhibits-data.js）与讲解稿（src/data/hallGuide.js）
// 用法：node tools/build_hall_walls.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const list = JSON.parse(readFileSync('.tmp/hall-exhibits.json', 'utf8'))
const CAT_ORDER = [
  '传统美术',
  '传统医药',
  '传统技艺',
  '传统戏剧',
  '传统音乐',
  '传统舞蹈',
  '民俗',
  '民间文学',
  '曲艺',
  '传统体育、游艺与杂技',
]
const sorted = [...list].sort((a, b) => {
  const ia = CAT_ORDER.indexOf(a.category)
  const ib = CAT_ORDER.indexOf(b.category)
  if (ia !== ib) return ia - ib
  return a.no.localeCompare(b.no)
})

// 42 个挂画位：后墙 14、左墙 12、前墙 12、右墙 4；x 为墙面局部坐标
const slots = []
for (const x of [-3.25, -4.1, -4.95, -5.8, -6.65, -7.5, -8.35]) slots.push({ wall: 'back', x })
for (const x of [3.25, 4.1, 4.95, 5.8, 6.65, 7.5, 8.35]) slots.push({ wall: 'back', x })
for (const x of [-5.5, -4.5, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5]) slots.push({ wall: 'left', x })
for (const x of [-2.35, -3.35, -4.35, -5.35, -6.35, -7.35]) slots.push({ wall: 'front', x })
for (const x of [2.35, 3.35, 4.35, 5.35, 6.35, 7.35]) slots.push({ wall: 'front', x })
for (const x of [-5.2, -1.8, 1.8, 5.2]) slots.push({ wall: 'right', x })

if (sorted.length !== slots.length) {
  console.error(`展品 ${sorted.length} 件，挂位 ${slots.length} 个，数量不一致`)
  process.exit(1)
}

const frames = sorted.map((e, i) => ({
  id: `wall-${String(i + 1).padStart(2, '0')}`,
  wall: slots[i].wall,
  x: slots[i].x,
  y: 2.15,
  name: e.name,
  sub: `${e.category} · ${e.region}`,
  image: e.image,
  slug: e.slug,
}))

const missing = frames.filter((f) => !existsSync(`public/images/${f.image}`))
if (missing.length) {
  console.error('缺图：', missing.map((m) => m.image).join(', '))
  process.exit(1)
}

const data = `// 3D 展馆挂画数据（由 tools/build_hall_walls.mjs 生成，请勿手改）
// 4 件有 GLB 模型的展品（醒狮、广彩瓷、潮州木雕、端砚）仍在展台上，其余 42 件以挂画陈列。
window.HALL_WALL_FRAMES = ${JSON.stringify(frames, null, 2)}

window.HALL_EXHIBITS = ${JSON.stringify(
  sorted.map((e) => ({
    slug: e.slug,
    no: e.no,
    name: e.name,
    alias: e.alias,
    roman: e.roman,
    category: e.category,
    region: e.region,
    level: e.level,
    era: e.era,
    intro: e.intro,
    craft: e.craft,
    origin: e.origin,
    keywords: e.keywords,
    image: e.image,
  })),
  null,
  2,
)}
`
writeFileSync('public/hall-3d/exhibits-data.js', data, 'utf8')

// 讲解稿：42 条挂画 + 4 个展台（沿用原文案）
const slotGuide = {
  'slot-03': {
    title: '醒狮',
    tag: '传统舞蹈 · 佛山',
    text: '醒狮把武术的劲、舞蹈的身段和锣鼓的节奏合在一起。狮头一睁眼、一抖毛，节庆的气氛就起来了。',
  },
  'slot-04': {
    title: '广彩瓷',
    tag: '传统技艺 · 广州',
    text: '广彩在素白瓷胎上描金敷彩，再入炉低温烤花。它把岭南花果、人物故事和西洋题材画在一起，是海上丝路很亮眼的一张名片。',
  },
  'slot-05': {
    title: '潮州木雕',
    tag: '传统美术 · 潮州',
    text: '潮州木雕以樟木为骨、金漆为衣，多层镂通雕能在方寸间容下亭台和人物。远看金碧，近看刀口纤毫毕现。',
  },
  'slot-07': {
    title: '端砚',
    tag: '传统技艺 · 肇庆',
    text: '端砚的石质温润，贮水不容易干，发墨也细。它不只是文房用具，也是岭南石艺传承千年的答卷。',
  },
}

const wallGuide = {}
sorted.forEach((e, i) => {
  const id = `wall-${String(i + 1).padStart(2, '0')}`
  wallGuide[id] = {
    title: e.name,
    tag: `${e.category} · ${e.region}`,
    text: e.intro,
    detail: id,
  }
})

const boothGuide = Object.fromEntries(
  Object.entries(slotGuide).map(([k, v]) => [k, { ...v, detail: k }]),
)

const guideFile = `// 3D 展厅讲解稿：4 个展台（GLB 模型）与 42 幅挂画。
// 挂画条目由 tools/build_hall_walls.mjs 按展品数据生成，key 与 public/hall-3d/exhibits-data.js 的挂画 id 对应。
export const hallGuideWelcome =
  '欢迎来到 3D 展馆。点一点展台，或者墙上的画框，我就讲给你听；也可以直接问我展品的问题。'

export const hallGuideSlots = ${JSON.stringify({ ...boothGuide, ...wallGuide }, null, 2)}
`
writeFileSync('src/data/hallGuide.js', guideFile, 'utf8')

// 语音清单：welcome + 4 展台 + 42 幅挂画（welcome 文案已改，需连同新增挂画一起重生成）
const speech = [
  { key: 'welcome', text: '欢迎来到 3D 展馆。点一点展台，或者墙上的画框，我就讲给你听；也可以直接问我展品的问题。' },
  ...Object.entries(boothGuide).map(([key, v]) => ({ key, text: v.text })),
  ...Object.entries(wallGuide).map(([key, v]) => ({ key, text: v.text })),
]
writeFileSync('.tmp/guide-speech.json', JSON.stringify(speech, null, 1), 'utf8')

console.log('frames', frames.length, 'wallGuide', Object.keys(wallGuide).length, 'speech', speech.length)
console.log('分布', JSON.stringify(frames.reduce((m, f) => ((m[f.wall] = (m[f.wall] || 0) + 1), m), {})))
