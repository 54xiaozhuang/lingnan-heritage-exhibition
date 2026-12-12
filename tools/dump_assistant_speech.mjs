/**
 * 导出小粤语音清单：node tools/dump_assistant_speech.mjs
 * 产物 .tmp/assistant-speech.json，供 make_assistant_audio.py 生成 mp3
 */
import { buildSync } from 'esbuild'
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outfile = resolve(root, '.tmp/assistant-knowledge.cjs')

mkdirSync(dirname(outfile), { recursive: true })
buildSync({
  entryPoints: [resolve(root, 'src/data/assistantKnowledge.js')],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile,
  alias: { '@': resolve(root, 'src') },
  define: { 'import.meta.env.BASE_URL': '"/"' },
})

const require = createRequire(import.meta.url)
delete require.cache[outfile]
const { ASSISTANT_SPEECH } = require(outfile)
const list = Object.entries(ASSISTANT_SPEECH).map(([key, text]) => ({ key, text }))

const manifest = resolve(root, '.tmp/assistant-speech.json')
writeFileSync(manifest, JSON.stringify(list, null, 2), 'utf8')

const chars = list.reduce((sum, item) => sum + item.text.length, 0)
const invalid = list.filter((item) => /[\\/:*?"<>|]/.test(item.key))
if (invalid.length) throw new Error(`非法文件名键：${invalid.map((item) => item.key).join(', ')}`)
console.log(`语音清单 ${list.length} 条，共 ${chars} 字 -> ${manifest}`)
console.log(`前 6 键：${list.slice(0, 6).map((item) => item.key).join(', ')}`)
console.log(`第 1 件句子：${list.find((item) => item.key === 'no-01')?.text || '缺失'}`)
