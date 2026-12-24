#!/usr/bin/env node
/**
 * Offline repository validator for the wechat-miniprogram skill.
 * 微信小程序技能仓库离线校验器（中英双语注释）。
 *
 * Run: node scripts/validate.mjs
 * Exit code 0 = all checks passed; 1 = at least one check failed.
 *
 * No dependencies: only Node.js built-ins (Node >= 18).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const errors = []
const stats = {}

const rel = (p) => path.relative(root, p).split(path.sep).join('/')
const fail = (msg) => errors.push(msg)

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'dist', 'build', 'release'].includes(entry.name)) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (entry.isFile()) out.push(full)
  }
  return out
}

const files = walk(root)

// ---------------------------------------------------------------------------
// 1. Skill entry: front matter + name + description
// 微信技能入口：front matter、名称与简介
// ---------------------------------------------------------------------------
function readFrontMatter(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  if (!text.startsWith('---\n')) return null
  const end = text.indexOf('\n---\n', 4)
  if (end < 0) return null
  const block = text.slice(4, end)
  const meta = {}
  for (const line of block.split('\n')) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
    if (m) meta[m[1]] = m[2].trim()
  }
  return meta
}

for (const [file, expectEnglish] of [
  ['SKILL.md', false],
  ['SKILL.en.md', true]
]) {
  const full = path.join(root, file)
  if (!fs.existsSync(full)) {
    fail(`missing ${file}`)
    continue
  }
  const meta = readFrontMatter(full)
  if (!meta) {
    fail(`${file}: missing or malformed YAML front matter`)
    continue
  }
  if (meta.name !== 'wechat-miniprogram') fail(`${file}: front matter name must be "wechat-miniprogram"`)
  if (!meta.description || meta.description.length < 40) fail(`${file}: description is missing or too short`)
  if (expectEnglish && !/Mini Program/i.test(meta.description || '')) fail(`${file}: description should mention Mini Program in English`)
  if (!expectEnglish && !/微信小程序/.test(meta.description || '')) fail(`${file}: Chinese description should mention 微信小程序`)
  stats[file] = { name: meta.name, descriptionLength: (meta.description || '').length }
}

// ---------------------------------------------------------------------------
// 2. JSON parses; 3. JavaScript syntax (node --check)
// JSON 可解析；JS 语法检查
// ---------------------------------------------------------------------------
let jsonCount = 0
let jsCount = 0
for (const file of files) {
  if (file.endsWith('.json')) {
    jsonCount++
    try {
      JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch (e) {
      fail(`JSON parse error in ${rel(file)}: ${e.message}`)
    }
  } else if (file.endsWith('.js') || file.endsWith('.mjs')) {
    jsCount++
    const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' })
    if (r.status !== 0) fail(`JS syntax error in ${rel(file)}:\n${(r.stderr || '').split('\n').slice(0, 6).join('\n')}`)
  }
}
stats.jsonFiles = jsonCount
stats.jsFiles = jsCount

// ---------------------------------------------------------------------------
// 4. Bilingual parity
// 中英文档结构对齐
// ---------------------------------------------------------------------------
const REF_MAP = [
  ['00-从零到上线.md', '00-getting-started.md'],
  ['01-工程与配置.md', '01-project-and-config.md'],
  ['02-语法速查.md', '02-syntax-reference.md'],
  ['03-组件速查.md', '03-components-reference.md'],
  ['04-API速查.md', '04-api-reference.md'],
  ['05-登录与用户体系.md', '05-login-and-user-system.md'],
  ['06-网络与后端.md', '06-network-and-backend.md'],
  ['07-云开发.md', '07-cloud-development.md'],
  ['08-微信支付.md', '08-wechat-pay.md'],
  ['09-合规与审核.md', '09-compliance-and-review.md'],
  ['10-性能优化.md', '10-performance.md'],
  ['11-发布与运维.md', '11-release-and-operations.md'],
  ['12-变现与增长.md', '12-monetization-and-growth.md'],
  ['13-踩坑清单.md', '13-pitfalls.md'],
  ['14-安全.md', '14-security.md'],
  ['15-调试与测试.md', '15-debugging-and-testing.md'],
  ['16-设计与交互.md', '16-design-and-interaction.md']
]

function structure(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const headings = lines.filter((l) => /^#{1,6}\s/.test(l))
  const levels = headings.map((l) => l.match(/^#+/)[0].length).join('')
  return {
    headings: headings.length,
    levels,
    tableRows: lines.filter((l) => /^\s*\|/.test(l)).length,
    fences: lines.filter((l) => /^\s*```/.test(l)).length,
    lines: lines.length
  }
}

const pairs = [
  ['SKILL.md', 'SKILL.en.md'],
  ...REF_MAP.map(([zh, en]) => [`references/${zh}`, `references/en/${en}`]),
  ...fs
    .readdirSync(path.join(root, 'assets/snippets'))
    .filter((f) => f.endsWith('.md'))
    .map((f) => [`assets/snippets/${f}`, `assets/snippets/en/${f}`]),
  ['assets/templates/minimal/README.md', 'assets/templates/minimal/README.en.md'],
  ['assets/templates/cloudbase/README.md', 'assets/templates/cloudbase/README.en.md']
]

let parityPairs = 0
for (const [zh, en] of pairs) {
  const zhPath = path.join(root, zh)
  const enPath = path.join(root, en)
  if (!fs.existsSync(zhPath)) {
    fail(`parity: Chinese source missing: ${zh}`)
    continue
  }
  if (!fs.existsSync(enPath)) {
    fail(`parity: English counterpart missing: ${en}`)
    continue
  }
  const a = structure(fs.readFileSync(zhPath, 'utf8'))
  const b = structure(fs.readFileSync(enPath, 'utf8'))
  for (const key of ['headings', 'levels', 'tableRows', 'fences']) {
    if (a[key] !== b[key]) fail(`parity: ${en} differs from ${zh} in ${key} (zh=${a[key]}, en=${b[key]})`)
  }
  if (a.lines !== b.lines) {
    console.warn(`  note: line count differs (ok): ${en} zh=${a.lines} en=${b.lines}`)
  }
  parityPairs++
}
stats.bilingualPairs = parityPairs

// Ensure no English file still points at a Chinese-named reference path.
// The bilingual index references/en/README.md is intentionally exempt (it links to both languages).
// 英文文档不应残留中文命名的参考文档路径；双语索引 references/en/README.md 例外（它同时链接两种语言）。
for (const [zh, en] of REF_MAP) {
  void en
  const zhBase = zh.replace(/\.md$/, '')
  for (const file of files.filter((f) => f.endsWith('.md') && rel(f).includes('/en/'))) {
    if (rel(file) === 'references/en/README.md') continue
    const text = fs.readFileSync(file, 'utf8')
    if (text.includes(zhBase)) fail(`English doc ${rel(file)} still references Chinese path token: ${zhBase}`)
  }
}

// ---------------------------------------------------------------------------
// 5. Relative Markdown links exist
// 相对 Markdown 链接必须存在
// ---------------------------------------------------------------------------
let linkCount = 0
const mdFiles = files.filter((f) => f.endsWith('.md'))
for (const file of mdFiles) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  const linkRe = /\]\(([^)\n]+)\)/g
  let m
  while ((m = linkRe.exec(text))) {
    let target = m[1].trim()
    if (!target || target.startsWith('#')) continue
    if (/^(https?:|mailto:|tel:|data:)/i.test(target)) continue
    target = target.replace(/\s+"[^"]*"$/, '').trim()
    target = target.split('#')[0].split('?')[0]
    if (!target) continue
    let decoded = target
    try {
      decoded = decodeURIComponent(target)
    } catch {
      /* keep as-is */
    }
    linkCount++
    const abs = decoded.startsWith('/') ? path.join(root, decoded) : path.resolve(path.dirname(file), decoded)
    if (!fs.existsSync(abs)) fail(`broken link in ${rel(file)} → ${target}`)
  }
}
stats.localLinksChecked = linkCount

// ---------------------------------------------------------------------------
// 6. Secret heuristics (high confidence only)
// 高置信度密钥模式扫描
// ---------------------------------------------------------------------------
const SECRET_PATTERNS = [
  { name: 'private key block', re: /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/ },
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/ },
  { name: 'GitHub fine-grained token', re: /\bgithub_pat_[A-Za-z0-9_]{30,}\b/ },
  { name: 'AWS access key id', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z\-_]{35}\b/ },
  { name: 'OpenAI-style key', re: /\bsk-(?:proj-)?[A-Za-z0-9]{32,}\b/ },
  { name: 'Slack token', re: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: 'generic secret assignment', re: /\b(?:app_?secret|api_?key|access_?token)\s*[:=]\s*['"][A-Za-z0-9_\-]{24,}['"]/i }
]

let secretHits = 0
for (const file of files) {
  if (file.endsWith('.png') || file.endsWith('.jpg')) continue
  let text
  try {
    text = fs.readFileSync(file, 'utf8')
  } catch {
    continue
  }
  for (const { name, re } of SECRET_PATTERNS) {
    if (re.test(text)) {
      secretHits++
      fail(`secret pattern (${name}) found in ${rel(file)}`)
    }
  }
}
stats.secretPatternHits = secretHits

// ---------------------------------------------------------------------------
// 7. Version consistency
// 版本一致性
// ---------------------------------------------------------------------------
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const version = pkg.version
const changelog = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8')
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8')
if (!new RegExp(`\\[${version.replace(/\./g, '\\.')}\\]`).test(changelog)) fail(`CHANGELOG.md has no entry for version ${version}`)
if (!readme.includes(`version-${version}-`)) fail(`README.md badge does not show version ${version}`)
if (pkg.license !== 'MIT') fail('package.json license should be MIT')
const license = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8')
if (!license.startsWith('MIT License')) fail('LICENSE is not an MIT License')
stats.version = version

// ---------------------------------------------------------------------------
// 8. Template structure: pages complete; usingComponents resolve
// 模板结构：页面四件套齐全；组件路径可解析
// ---------------------------------------------------------------------------
function fileExists(p) {
  return fs.existsSync(p) && fs.statSync(p).isFile()
}

let templateCount = 0
for (const tpl of ['minimal', 'cloudbase']) {
  const dir = path.join(root, 'assets/templates', tpl)
  const appJsonPath = path.join(dir, 'app.json')
  if (!fileExists(appJsonPath)) {
    fail(`template ${tpl}: app.json missing`)
    continue
  }
  const app = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'))
  const pages = [...(app.pages || [])]
  for (const sp of app.subPackages || []) {
    for (const p of sp.pages || []) pages.push(`${sp.root}/${p}`)
  }
  if (!pages.length) fail(`template ${tpl}: no pages declared`)
  for (const p of pages) {
    for (const ext of ['.js', '.json', '.wxml', '.wxss']) {
      if (!fileExists(path.join(dir, p + ext))) fail(`template ${tpl}: missing page file ${p}${ext}`)
    }
  }
  for (const item of (app.tabBar && app.tabBar.list) || []) {
    if (!pages.includes(item.pagePath)) fail(`template ${tpl}: tabBar pagePath not in pages: ${item.pagePath}`)
  }
  if (app.sitemapLocation && !fileExists(path.join(dir, app.sitemapLocation))) fail(`template ${tpl}: sitemap missing`)
  if (!fileExists(path.join(dir, 'project.config.json'))) fail(`template ${tpl}: project.config.json missing`)

  // Resolve usingComponents in app.json and every page/component json.
  for (const jsonFile of walk(dir).filter((f) => f.endsWith('.json'))) {
    let cfg
    try {
      cfg = JSON.parse(fs.readFileSync(jsonFile, 'utf8'))
    } catch {
      continue // reported earlier
    }
    for (const [name, ref] of Object.entries(cfg.usingComponents || {})) {
      if (typeof ref !== 'string' || ref.startsWith('plugin://') || ref.startsWith('@')) continue
      const compBase = ref.startsWith('/')
        ? path.join(dir, ref.slice(1))
        : path.resolve(path.dirname(jsonFile), ref)
      if (!fileExists(compBase + '.json') || !fileExists(compBase + '.js')) {
        fail(`template ${tpl}: component "${name}" (${ref}) referenced from ${rel(jsonFile)} cannot be resolved`)
      }
    }
  }
  templateCount++
}
stats.templatesChecked = templateCount

// ---------------------------------------------------------------------------
// 9. Required repository files
// 必需仓库文件
// ---------------------------------------------------------------------------
const requiredFiles = [
  'README.md',
  'LICENSE',
  'CHANGELOG.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'CODE_OF_CONDUCT.md',
  'SUPPORT.md',
  'SKILL.md',
  'SKILL.en.md',
  'references/README.md',
  'docs/ARCHITECTURE.md',
  'docs/TRANSLATION.md',
  'docs/LICENSE.zh-CN.md',
  '.github/workflows/validate.yml',
  '.github/ISSUE_TEMPLATE/bug_report.md',
  '.github/ISSUE_TEMPLATE/feature_request.md',
  '.github/PULL_REQUEST_TEMPLATE.md',
  'scripts/install.ps1',
  'scripts/install.sh',
  'scripts/new-project.ps1'
]
for (const f of requiredFiles) {
  if (!fileExists(path.join(root, f))) fail(`required repository file missing: ${f}`)
}

// ---------------------------------------------------------------------------
// Report
// 输出报告
// ---------------------------------------------------------------------------
stats.totalFiles = files.length
stats.markdownFiles = mdFiles.length
console.log('wechat-miniprogram skill — repository validation')
console.log('--------------------------------------------------')
for (const [k, v] of Object.entries(stats)) console.log(`  ${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`)
console.log('--------------------------------------------------')
if (errors.length) {
  console.error(`FAILED with ${errors.length} problem(s):`)
  for (const e of errors) console.error('  ✗ ' + e)
  process.exit(1)
}
console.log('ALL CHECKS PASSED ✓')
