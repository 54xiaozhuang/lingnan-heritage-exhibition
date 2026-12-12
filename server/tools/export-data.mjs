import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const root = path.resolve(process.cwd())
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
