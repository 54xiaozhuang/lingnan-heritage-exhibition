// 按 slug 覆盖展品的 intro / craft / origin 与 videos 字段
// 用法：node tools/apply_copy.mjs src/data/exhibits.js tools/copy1.mjs [tools/copy2.mjs ...]
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const [, , targetFile, ...dataFiles] = process.argv
if (!targetFile || dataFiles.length === 0) {
  console.error('用法: node tools/apply_copy.mjs <数据文件> <文案模块...>')
  process.exit(1)
}

const COPY = {}
for (const f of dataFiles) {
  const mod = await import(pathToFileURL(path.resolve(f)).href + `?t=${Date.now()}`)
  for (const [slug, data] of Object.entries(mod.COPY)) {
    COPY[slug] = { ...(COPY[slug] || {}), ...data }
  }
}

const abs = path.resolve(targetFile)
const lines = fs.readFileSync(abs, 'utf8').split('\n')

const q = (s) => `'${s}'`

function findBlock(slug) {
  const idx = lines.findIndex((l) => l.trim() === `slug: '${slug}',`)
  if (idx < 0) return null
  // 向上找对象起始行，向下找对象结束行（顶层对象缩进为 2 空格，内层为 6 空格）
  let start = idx
  while (start >= 0 && lines[start].trimEnd() !== '  {') start -= 1
  let end = idx
  while (end < lines.length && lines[end].trimEnd() !== '  },') end += 1
  return { start, end }
}

function replaceField(block, key, value) {
  const { start, end } = block
  const fieldIdx = []
  for (let i = start; i <= end; i += 1) {
    if (lines[i].startsWith(`    ${key}:`)) fieldIdx.push(i)
  }
  if (fieldIdx.length !== 1) return false
  let i = fieldIdx[0]
  let j = i
  while (j <= end && !lines[j].trimEnd().endsWith("',")) j += 1
  if (j > end) return false
  const indent = '    '
  lines.splice(i, j - i + 1, `${indent}${key}: ${q(value)},`)
  return true
}

function replaceVideos(block, videos) {
  const { start, end } = block
  let i = -1
  for (let k = start; k <= end; k += 1) {
    if (lines[k].startsWith('    videos:')) { i = k; break }
  }
  const blockLines = videos.length === 0
    ? ['    videos: [],']
    : [
        '    videos: [',
        ...videos.flatMap((v) => [
          '      {',
          `        title: ${q(v.title)},`,
          `        bvid: ${q(v.bvid)},`,
          `        source: ${q(v.source)},`,
          '      },',
        ]),
        '    ],',
      ]

  if (i < 0) {
    // 没有 videos 字段，插到 keywords 之前
    let k = -1
    for (let m = start; m <= end; m += 1) {
      if (lines[m].startsWith('    keywords:')) { k = m; break }
    }
    if (k < 0) return false
    lines.splice(k, 0, ...blockLines)
    return true
  }
  // 单行写法：videos: [],
  if (lines[i].includes(']')) {
    lines.splice(i, 1, ...blockLines)
    return true
  }
  let j = i
  while (j <= end && lines[j].trim() !== '],') j += 1
  if (j > end) return false
  lines.splice(i, j - i + 1, ...blockLines)
  return true
}

let changed = 0
for (const [slug, data] of Object.entries(COPY)) {
  const block = findBlock(slug)
  if (!block) { console.warn(`未找到 slug: ${slug}`); continue }
  let ok = true
  for (const key of ['intro', 'craft', 'origin']) {
    if (data[key]) ok = replaceField(block, key, data[key]) && ok
  }
  if (data.videos) ok = replaceVideos(block, data.videos) && ok
  if (!ok) console.warn(`字段替换未完全成功: ${slug}`)
  changed += 1
}

fs.writeFileSync(abs, lines.join('\n'), 'utf8')
console.log(`已处理 ${changed} 件，写入 ${targetFile}`)
