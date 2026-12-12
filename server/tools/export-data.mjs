import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'

// 以脚本自身位置定位项目根，避免依赖 cwd（从根目录或 server 目录执行都能跑）
const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
await build({
  entryPoints: [path.join(root, 'server/tools/entry.js')],
  outfile: path.join(root, 'server/.tmp/data.bundle.mjs'),
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  logLevel: 'silent',
  define: { 'import.meta.env.BASE_URL': '"/"' },
})

const data = await import(pathToFileURL(path.join(root, 'server/.tmp/data.bundle.mjs')).href)
console.log('exhibits=', data.exhibits.length, 'categories=', data.categories.length, 'cities=', data.cityList.length)
