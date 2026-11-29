#!/usr/bin/env node
/**
 * 跨平台构建脚本（替代原来的 build.sh）
 *
 * Windows / macOS / Linux 一致：不依赖 bash、rsync、cp -R。
 * 产物布局与线上部署约定保持一致：
 *   dist/output               HTML + routes.json + public/*（同源 /app/<appId>/*）
 *   dist/output_resource      assets/（JS/CSS/字体，上传 CDN）
 *   dist/output_static        shared/static 私有静态资源（排除代码文件）
 *   dist/output_capabilities  shared/capabilities
 */
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const CLIENT = path.join(DIST, 'client')
const OUT_HTML = path.join(DIST, 'output')
const OUT_RESOURCE = path.join(DIST, 'output_resource')
const OUT_STATIC = path.join(DIST, 'output_static')
const OUT_CAPS = path.join(DIST, 'output_capabilities')

// 平台环境变量 → preset 期望的变量名（与 deploy 侧注入约定一致）
process.env.CLIENT_BASE_PATH = process.env.MIAODA_APP_ID ? `/app/${process.env.MIAODA_APP_ID}` : ''
process.env.ASSETS_CDN_PATH = process.env.MIAODA_RESOURCE_CDN_PREFIX ?? '/'
process.env.STATIC_ASSETS_BASE_URL = process.env.MIAODA_STATIC_CDN_PREFIX ?? ''
process.env.NODE_ENV = process.env.NODE_ENV ?? 'production'

rmSync(DIST, { recursive: true, force: true })

// 1. Vite 构建 → dist/client
await build({ root: ROOT, build: { outDir: 'dist/client', emptyOutDir: true } })

// 2. public/* + HTML + routes.json → dist/output
mkdirSync(OUT_HTML, { recursive: true })
const publicDir = path.join(ROOT, 'public')
if (existsSync(publicDir)) {
  // 先拷 public，再拷 HTML，保证构建产物覆盖同名文件
  cpSync(publicDir, OUT_HTML, { recursive: true })
}
for (const entry of readdirSync(CLIENT)) {
  const from = path.join(CLIENT, entry)
  if (statSync(from).isDirectory()) continue
  if (entry === 'routes.json' || entry.endsWith('.html')) {
    cpSync(from, path.join(OUT_HTML, entry))
  }
}

// 3. assets/ → dist/output_resource
const clientAssets = path.join(CLIENT, 'assets')
if (existsSync(clientAssets)) {
  mkdirSync(OUT_RESOURCE, { recursive: true })
  cpSync(clientAssets, path.join(OUT_RESOURCE, 'assets'), { recursive: true })
}

// 4. shared/static → dist/output_static（排除代码文件）
const sharedStatic = path.join(ROOT, 'shared', 'static')
if (existsSync(sharedStatic)) {
  mkdirSync(OUT_STATIC, { recursive: true })
  cpSync(sharedStatic, OUT_STATIC, {
    recursive: true,
    filter: (src) => !/\.(ts|tsx|js|jsx)$/.test(src),
  })
}

// 5. shared/capabilities → dist/output_capabilities
const sharedCaps = path.join(ROOT, 'shared', 'capabilities')
if (existsSync(sharedCaps)) {
  mkdirSync(OUT_CAPS, { recursive: true })
  cpSync(sharedCaps, OUT_CAPS, { recursive: true })
}

// 清理中间产物
rmSync(CLIENT, { recursive: true, force: true })

console.log('Build complete')
console.log('  HTML         → dist/output/')
if (existsSync(OUT_RESOURCE)) console.log('  Resource     → dist/output_resource/')
if (existsSync(OUT_STATIC)) console.log('  Static       → dist/output_static/')
if (existsSync(OUT_CAPS)) console.log('  Capabilities → dist/output_capabilities/')
