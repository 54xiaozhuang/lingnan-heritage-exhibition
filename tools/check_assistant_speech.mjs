/**
 * 校验小粤语音：node tools/check_assistant_speech.mjs
 * 1) 每条语音键都有对应 mp3；2) 典型问答返回的 speech 数组都能取到文件
 */
import { buildSync } from 'esbuild'
import { createRequire } from 'node:module'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outfile = resolve(root, '.tmp/assistant-knowledge.cjs')
const audioDir = resolve(root, 'public/audio/assistant')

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
const { ASSISTANT_SPEECH, answerQuestion } = require(outfile)

const manifest = JSON.parse(readFileSync(resolve(root, '.tmp/assistant-speech.json'), 'utf8'))
const missingFiles = manifest.filter((item) => {
  const file = resolve(audioDir, `${item.key}.mp3`)
  return !existsSync(file) || statSync(file).size === 0
})

const queries = [
  '粤绣为什么被称为四大名绣？',
  '粤绣的来源',
  '粤绣在第几件',
  '粤绣和广彩',
  '醒狮表演有哪些讲究？',
  '枫溪通花瓷特别在哪里？',
  '展馆里还有哪些手工艺？',
  '你好',
  '你是谁',
  '谢谢',
  '门票多少钱',
]

const problems = []
for (const query of queries) {
  const result = answerQuestion(query)
  for (const key of result.speech || []) {
    if (!ASSISTANT_SPEECH[key]) problems.push(`${query} -> 未登记片段 ${key}`)
    const file = resolve(audioDir, `${key}.mp3`)
    if (!existsSync(file)) problems.push(`${query} -> 缺文件 ${key}.mp3`)
  }
}

const totalBytes = manifest.reduce((sum, item) => {
  const file = resolve(audioDir, `${item.key}.mp3`)
  return sum + (existsSync(file) ? statSync(file).size : 0)
}, 0)

console.log(`语音清单 ${manifest.length} 条，落盘 ${(totalBytes / 1024 / 1024).toFixed(2)} MB`)
console.log(`缺失文件 ${missingFiles.length} 条`)
for (const item of missingFiles) console.log(`  ${item.key}`)

console.log('\n典型问答：')
for (const query of queries) {
  const result = answerQuestion(query)
  console.log(`  ${query} -> ${result.speech.join(' | ')}`)
}

if (missingFiles.length || problems.length) {
  console.error('\n校验失败：')
  for (const problem of problems) console.error(`  ${problem}`)
  process.exit(1)
}

console.log('\n校验通过：语音键与文件一一对应。')
