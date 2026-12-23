#!/usr/bin/env node
// Compiles templates/**.json (authoring sources) into the files the builder reads:
//   items/<slug>.json   engage-template item files
//   library.json        engage-library manifest (what the builder's loader reads)
//   catalog.json        richer search index (descriptions, industries, themes, styles, sections)
// Usage: node scripts/build.mjs           write outputs
//        node scripts/build.mjs --check   validate and fail if outputs are missing or stale
//        node scripts/build.mjs --dry     validate only
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { ASSET_LIMITS, KINDS, ROOT, V2_KINDS, categoryById, categoryList, compileTree, imageById, loadSources, pathResolves, styleById, taxonomy, validateItem, validateMeta } from './lib.mjs'

const CHECK = process.argv.includes('--check')
const DRY = process.argv.includes('--dry') // validate only, write nothing
const LIBRARY_NAME = 'Engage Templates (Shine + Effix)'

const sources = loadSources()
const errors = []
const warnings = []
const outputs = new Map()
const items = []

const STYLE_BASE_COLORS = {
  'shine-light': ['white', 'indigo', 'purple', 'blue'],
  'shine-dark': ['black', 'indigo', 'purple', 'blue'],
  ocean: ['white', 'blue', 'teal', 'silver'],
  sunset: ['white', 'orange', 'red', 'gold'],
  forest: ['white', 'green', 'teal', 'gold'],
  mono: ['silver'],
  luxe: ['gold', 'silver'],
  candy: ['white', 'pink', 'purple', 'gold'],
}

function classifyHex(hex) {
  if (typeof hex !== 'string' || !/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return null
  let h = hex.slice(1)
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16)
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  if (max < 45) return 'black'
  if (min > 235) return 'white'
  if (d < 22) return max > 150 ? 'silver' : 'black'
  let hue = 0
  if (max === r) hue = ((g - b) / d + (g < b ? 6 : 0)) * 60
  else if (max === g) hue = ((b - r) / d + 2) * 60
  else hue = ((r - g) / d + 4) * 60
  const l = (max + min) / 2
  if (d < 32) return l < 110 ? 'gray' : 'silver'
  if (hue < 18 || hue >= 340) return l < 80 ? 'brown' : 'red'
  if (hue < 42) return l < 95 ? 'brown' : 'orange'
  if (hue < 56) return 'gold'
  if (hue < 72) return 'yellow'
  if (hue < 160) return 'green'
  if (hue < 185) return 'teal'
  if (hue < 205) return 'cyan'
  if (hue < 235) return l < 85 ? 'navy' : 'blue'
  if (hue < 260) return 'indigo'
  if (hue < 305) return 'purple'
  return 'pink'
}

function normColWidth(col) {
  if (col.width !== undefined) return String(col.width)
  const wd = col.widthDesktop
  if (wd && typeof wd === 'object') {
    if (wd.unit === 'auto' || wd.unit === 'fill') return 'auto'
    if (wd.unit === 'fraction') return `f${wd.value}`
    return `${wd.value}${wd.unit}`
  }
  return 'auto'
}

function hasDescendantGlass(node) {
  if (!node || typeof node !== 'object') return false
  if (node.design?.glass) return true
  for (const c of node.columns || []) if (hasDescendantGlass(c)) return true
  for (const b of node.blocks || []) if (hasDescendantGlass(b)) return true
  return false
}

function unwrapWrapperSection(sec) {
  let cur = sec
  let mergedDesign = { ...(cur?.design || {}) }
  while (
    cur &&
    cur.blockType === 'section' &&
    Array.isArray(cur.columns) &&
    cur.columns.length === 1 &&
    Array.isArray(cur.columns[0].blocks) &&
    cur.columns[0].blocks.length === 1 &&
    cur.columns[0].blocks[0]?.blockType === 'section'
  ) {
    const inner = cur.columns[0].blocks[0]
    mergedDesign = { ...mergedDesign, ...(inner.design || {}) }
    cur = inner
  }
  return { sec: cur, design: mergedDesign }
}

function sectionSignature(rawSec) {
  const { sec, design: d } = unwrapWrapperSection(rawSec)
  const l = d.layout || {}
  const display = l.display || 'columns'
  const dir = l.direction?.desktop || (display === 'columns' ? 'row' : 'column')
  const padTop = d.paddingTop
  const isThinStrip = display === 'columns' && dir === 'row' && typeof padTop === 'number' && padTop <= 24
  const cols = (sec?.columns || []).map((col) => {
    const w = normColWidth(col)
    const blocks = (col.blocks || []).map((b) => {
      if (b.blockType === 'section') return sectionSignature(b)
      if (b.blockType === 'element') {
        const et = b.elementType
        if (isThinStrip && (et === 'heading' || et === 'text-editor')) return 'copy'
        return et
      }
      return b.blockType
    })
    return `${w}:[${blocks.join(',')}]`
  })
  const fx = [
    d.bgEffect || '',
    d.dividerTop && d.dividerTop !== 'none' ? d.dividerTop : '',
    d.dividerBottom && d.dividerBottom !== 'none' ? d.dividerBottom : '',
    d.parallax || d.bgParallax || d.scrollFx === 'parallax' || (d.motion && String(d.motion).includes('parallax')) ? 'px' : '',
    d.glass || hasDescendantGlass(sec) ? 'gl' : '',
    d.borderFx || '',
    d.pointerFx || '',
  ].join('|')
  return `{${display}|${dir}|${cols.length}|${cols.join(';')}|${fx}}`
}

export function structuralKey(kind, category, tree, pages) {
  const list = tree || []
  let sig = `${list.length}:${list.map(sectionSignature).join('+')}`
  if (Array.isArray(pages) && pages.length) {
    sig += `|pages:${pages.length}:${pages.map((p) => `${p.slug}:${(p.tree || []).length}`).join(',')}`
  }
  const shortHash = createHash('sha1').update(sig).digest('hex').slice(0, 8)
  return `${kind}|${category}|${shortHash}`
}

function extractColorsAndEffects(tree, style, theme, meta, pages) {
  const styleId = style.id
  const colors = new Set(STYLE_BASE_COLORS[styleId] || [])
  colors.add(theme === 'dark' ? 'black' : 'white')
  for (const c of meta.colors || []) colors.add(c)
  const accent = meta.accent || classifyHex(style.colors?.accent) || classifyHex(style.colors?.primary) || 'indigo'

  const effects = new Set(meta.effects || [])
  const walk = (n) => {
    if (!n || typeof n !== 'object') return
    const d = n.design || {}
    const l = d.layout || {}
    for (const k of ['bgColor', 'bgGradientFrom', 'bgGradientTo', 'bgEffectColor', 'bgEffectColor2', 'borderFxColor']) {
      const c = classifyHex(d[k])
      if (c) colors.add(c)
    }
    if (d.bgEffect === 'particles') effects.add('particles')
    if (d.bgEffect === 'aurora' || d.bgEffect === 'mesh' || d.bgEffect === 'gradient-shift') effects.add('aurora')
    if (d.bgEffect === 'grid' || d.bgEffect === 'dots' || d.bgEffect === 'grain') effects.add('grid-pattern')
    if ((d.dividerTop && d.dividerTop !== 'none') || (d.dividerBottom && d.dividerBottom !== 'none')) effects.add('shape-divider')
    if (d.parallax || d.bgParallax || d.scrollFx === 'parallax' || (d.motion && String(d.motion).includes('parallax'))) effects.add('parallax')
    if (d.glass) effects.add('glass')
    if (d.borderFx === 'glow') effects.add('glow')
    if (d.hoverFx || d.pointerFx) effects.add('hover-lift')
    if (d.pointerFx === 'tilt' || d.hoverFx === 'tilt' || d.pointerFx === 'magnetic') effects.add('tilt')
    if (l.display === 'accordion') effects.add('accordion')
    if (l.display === 'tabs') effects.add('tabs')
    if (l.display === 'carousel') effects.add('carousel')
    if (l.display === 'sticky-steps') effects.add('sticky-steps')
    if (l.display === 'hscroll') effects.add('marquee')
    if (d.bgType === 'video') effects.add('video')
    const et = n.elementType
    if (et === 'counter' || et === 'count-up' || et === 'progress-bar') effects.add('charts')
    if (et === 'progress-bar') effects.add('bar-chart')
    if (et === 'table' || et === 'pricing-table') effects.add('table')
    if (et === 'accordion' || et === 'toggle') effects.add('accordion')
    if (et === 'tabs') effects.add('tabs')
    if (et === 'image-carousel') effects.add('carousel')
    if (et === 'countdown') effects.add('countdown')
    if (et === 'video') effects.add('video')
    if (et === 'text-ticker') effects.add('marquee')
    if (et === 'flip-box') effects.add('flip-card')
    for (const c of n.columns || []) walk(c)
    for (const b of n.blocks || []) walk(b)
  }
  for (const s of tree || []) walk(s)
  const ANIMATED_EFFECTS = new Set(['particles', 'aurora', 'shape-divider', 'marquee', 'parallax', 'glow', 'countdown', 'flip-card'])
  if ([...effects].some((ef) => ANIMATED_EFFECTS.has(ef)) || (meta.tags || []).includes('animated')) {
    effects.add('animated')
  }
  return {
    colors: [...colors].sort(),
    shade: theme === 'dark' ? 'dark' : 'light',
    accent,
    designKey: structuralKey(meta.kind, meta.category, tree, pages),
    effects: [...effects].sort(),
  }
}

const order = (kind) => categoryList(kind).map((c) => c.id)
const kindDir = { section: (m) => `templates/sections/${m.category}/`, page: () => 'templates/pages/', 'site-template': (m) => `templates/site-templates/${m.siteKind}/`, loop: () => 'templates/loops/', popup: () => 'templates/popups/' }
const assetFiles = new Map() // items/<slug>/images/<name> -> source file


const VALID_PAGE_TYPES = new Set(taxonomy.categories.pages.map((c) => c.id))
const SITE_HOME_PAGE_TYPE = {
  'agency-site': 'landing',
  'ecommerce-site': 'shop',
  'saas-site': 'landing',
  'single-page-site': 'landing',
  'lms-site': 'courses',
  'membership-site': 'membership',
  'forum-site': 'forum',
  'business-site': 'business',
  'hospitality-site': 'hospitality',
  'portfolio-site': 'portfolio',
  'blog-media-site': 'blog-archive',
  'events-site': 'events',
  'health-site': 'health',
  'directory-site': 'directory-detail',
  'docs-site': 'documentation',
}
function resolvePageType(pg, siteKind) {
  if (pg.pageType && VALID_PAGE_TYPES.has(pg.pageType)) return pg.pageType
  const s = `${pg.slug || ''} ${pg.path || ''} ${pg.title || ''}`.toLowerCase()
  if (pg.slug === 'home' || pg.path === '/') return SITE_HOME_PAGE_TYPE[siteKind] || 'landing'
  if (/\bcart\b/.test(s)) return 'cart'
  if (/\bcheckout\b/.test(s)) return 'checkout'
  if (/\bproduct\b/.test(s) && !/products/.test(s)) return 'product-page'
  if (/\b(shop|store|collections|featured|merch)\b/.test(s)) return 'shop'
  if (/\b(book|booking|reserve|reservations)\b/.test(s)) return 'booking-page'
  if (/\b(contact|support|ask|submit|post-job|join|subscribe|admissions|quote|intake)\b/.test(s)) return 'contact-page'
  if (/\b(pricing|passes|tickets|plans)\b/.test(s)) return 'pricing-page'
  if (/\b(article|post|episode|story|thread)\b/.test(s) && !/articles|episodes/.test(s)) return 'blog-post'
  if (/\b(blog|journal|articles|insights|news|episodes|shows)\b/.test(s)) return 'blog-archive'
  if (/\b(course-detail|cohort)\b/.test(s)) return 'course-detail'
  if (/\b(courses|curriculum|programs)\b/.test(s)) return 'courses'
  if (/\b(docs|kb|quickstart|api|guides|getting-started)\b/.test(s)) return 'documentation'
  if (/\bchangelog\b/.test(s)) return 'changelog'
  if (/\b(faq|troubleshooting|help)\b/.test(s)) return 'help-center'
  if (/\b(case|cases|case-study)\b/.test(s)) return 'case-study'
  if (/\b(work|projects|gallery|films|portfolio)\b/.test(s)) return 'portfolio'
  if (/\b(services|capabilities|practices|treatments|dining|rooms|menu|private-dining|experiences)\b/.test(s)) return 'services'
  if (/\b(about|team|hosts|coaches|instructors|practitioners|bio)\b/.test(s)) return 'about'
  if (/\b(events|lineup|workshops|schedule|speakers|venue|travel)\b/.test(s)) return 'events'
  if (/\b(forum|discussions|categories|topics|questions|tags|leaderboard)\b/.test(s)) return 'forum'
  if (/\b(directory|browse|listing|members|companies|roles|salaries)\b/.test(s)) return 'member-directory'
  if (/\b(dashboard|account|library|community)\b/.test(s)) return 'account'
  if (/\b(membership|benefits)\b/.test(s)) return 'membership'
  if (/\b(guidelines|legal|privacy|terms)\b/.test(s)) return 'legal-page'
  return 'business'
}

for (const [slug, { file, data }] of sources) {
  const metaErrors = validateMeta(data.meta, file)
  if (metaErrors.length) {
    errors.push(...metaErrors)
    continue
  }
  const meta = data.meta
  const expectedDir = kindDir[meta.kind](meta)
  if (!file.startsWith(expectedDir)) warnings.push(`${file}: expected under ${expectedDir}`)

  const style = styleById(meta.style)
  const ctx = { slug, style, sources, images: new Set(), sections: [], stack: [slug], loops: new Set(), assetRefs: new Set() }
  let tree
  let compiledPages
  try {
    tree = compileTree(data.tree, ctx)
    if (meta.kind === 'site-template' && Array.isArray(data.pages)) {
      compiledPages = data.pages.map((pg) => {
        if (pg.pageType && !VALID_PAGE_TYPES.has(pg.pageType)) {
          errors.push(`${slug}/${pg.slug}: invalid pageType "${pg.pageType}"`)
        }
        const pageType = resolvePageType(pg, meta.siteKind)
        const compiledPageTree = compileTree(pg.tree, ctx)
        const pgResult = validateItem(
          { format: 'engage-template', schemaVersion: 2, kind: 'page', tree: compiledPageTree },
          { slug: `${slug}/${pg.slug}`, kind: 'page' }
        )
        errors.push(...pgResult.errors)
        warnings.push(...pgResult.warnings)
        return {
          slug: pg.slug,
          title: pg.title,
          path: pg.path,
          pageType,
          tree: compiledPageTree,
        }
      })
    }
  } catch (e) {
    errors.push(e.message)
    continue
  }

  // Bundled pictures: declared in meta.assets, stored beside the source in <slug>/images/.
  const assets = []
  const declared = meta.assets || []
  const imgDir = join(ROOT, file.replace(/\.json$/, ''), 'images')
  const onDisk = existsSync(imgDir) ? readdirSync(imgDir).filter((n) => !n.startsWith('.')) : []
  for (const a of declared) {
    const name = a.path.replace(/^images\//, '')
    if (!onDisk.includes(name)) { errors.push(`${slug}: asset ${a.path} is missing from ${file.replace(/\.json$/, '')}/images/`); continue }
    const bytes = statSync(join(imgDir, name)).size
    if (bytes > ASSET_LIMITS.bytes) errors.push(`${slug}: asset ${a.path} is ${bytes} bytes (limit ${ASSET_LIMITS.bytes})`)
    assets.push({ path: a.path, alt: a.alt, bytes })
    assetFiles.set(`items/${slug}/${a.path}`, join(imgDir, name))
  }
  for (const n of onDisk) if (!declared.some((a) => a.path === `images/${n}`)) errors.push(`${slug}: images/${n} is not listed in meta.assets`)
  for (const ref of ctx.assetRefs) if (!declared.some((a) => a.path === ref)) errors.push(`${slug}: $asset "${ref}" is not listed in meta.assets`)

  // Everything introduced in schema version 2 makes the item version 2; older items stay byte for byte as they were.
  const v2 = V2_KINDS.includes(meta.kind) || meta.pairWith !== undefined || meta.colourSet !== undefined || meta.parameters !== undefined || meta.theme !== undefined || assets.length > 0 || ctx.loops.size > 0

  const item = {
    format: 'engage-template',
    schemaVersion: v2 ? 2 : 1,
    kind: meta.kind,
    tree,
    ...(compiledPages ? { pages: compiledPages } : {}),
    assets,
    requires: {},
    ...(ctx.loops.size
      ? {
          loops: [...ctx.loops].sort().map((loopSlug) => {
            const src = sources.get(loopSlug)
            const loopCtx = { slug: loopSlug, style: styleById(src.data.meta.style), sources, images: new Set(), sections: [], stack: [loopSlug], loops: new Set(), assetRefs: new Set() }
            return { slug: loopSlug, title: src.data.meta.title, tree: compileTree(src.data.tree, loopCtx) }
          }),
        }
      : {}),
    meta: {
      slug,
      title: meta.title,
      category: meta.category,
      description: meta.description,
      tags: meta.tags,
      industry: meta.industry,
      theme: meta.theme ?? style.theme,
      style: style.id,
      ...(meta.siteKind ? { siteKind: meta.siteKind } : {}),
      ...(meta.pairWith ? { pairWith: meta.pairWith } : {}),
      ...(meta.colourSet ? { colourSet: meta.colourSet } : {}),
      ...(meta.parameters ? { parameters: meta.parameters } : {}),
      frameworks: meta.frameworks,
      ...(ctx.sections.length ? { sections: ctx.sections } : {}),
      images: [...ctx.images].sort().map((id) => {
        const img = imageById(id)
        return { id, url: img.url, source: img.source, license: img.license }
      }),
      version: meta.version || '1.0.0',
    },
  }
  const result = validateItem(item, { slug, kind: meta.kind })
  errors.push(...result.errors)
  warnings.push(...result.warnings)

  for (const p of meta.parameters || []) {
    for (const t of p.targets) if (!pathResolves(item, t)) errors.push(`${slug}: parameter "${p.name}" target ${t} does not resolve in the built item`)
  }

  const category = categoryById(meta.kind, meta.category)
  const libraryEntry = {
    slug,
    kind: meta.kind,
    title: meta.title,
    category: category.label,
    tags: meta.tags,
    preview: `previews/${slug}.png`,
    file: `items/${slug}.json`,
    ...(v2
      ? {
          ...(meta.siteKind ? { siteKind: meta.siteKind } : {}),
          ...(meta.pairWith ? { pairWith: meta.pairWith } : {}),
          theme: item.meta.theme,
          industry: meta.industry[0],
          style: style.id,
        }
      : {}),
  }
  const extra = extractColorsAndEffects(tree, style, item.meta.theme, meta, compiledPages)
  const pageCount = compiledPages ? compiledPages.length : undefined
  const pageNames = compiledPages ? compiledPages.map((p) => p.title) : undefined
  const pageSummaries = compiledPages ? compiledPages.map((p) => ({ slug: p.slug, title: p.title, path: p.path, pageType: p.pageType })) : undefined
  const pageTypes = compiledPages ? [...new Set(compiledPages.map((p) => p.pageType))] : undefined
  if (pageSummaries) libraryEntry.pages = pageSummaries
  items.push({ libraryEntry, meta: item.meta, nodes: result.nodes, extra, pageCount, pageNames, pageSummaries, pageTypes })
  outputs.set(`items/${slug}.json`, JSON.stringify(item, null, 2) + '\n')
}

// pairWith must point both ways, at an item of the other theme.
const bySlug = new Map(items.map((i) => [i.meta.slug, i]))
for (const { meta } of items) {
  if (!meta.pairWith) continue
  const other = bySlug.get(meta.pairWith)
  if (!other) errors.push(`${meta.slug}: pairWith "${meta.pairWith}" does not exist`)
  else if (other.meta.pairWith !== meta.slug) errors.push(`${meta.slug}: pairWith "${meta.pairWith}" does not point back`)
}
const anyV2 = outputsAnyV2()
function outputsAnyV2() {
  return [...outputs.values()].some((text) => text.includes('"schemaVersion": 2'))
}

items.sort((a, b) => {
  if (a.libraryEntry.kind !== b.libraryEntry.kind) return KINDS.indexOf(a.libraryEntry.kind) - KINDS.indexOf(b.libraryEntry.kind)
  const o = order(a.libraryEntry.kind)
  const d = o.indexOf(a.meta.category) - o.indexOf(b.meta.category)
  return d || a.libraryEntry.title.localeCompare(b.libraryEntry.title)
})

const library = { format: 'engage-library', schemaVersion: anyV2 ? 2 : 1, name: LIBRARY_NAME, items: items.map((i) => i.libraryEntry) }
outputs.set('library.json', JSON.stringify(library, null, 2) + '\n')

const count = (kind, id) => items.filter((i) => i.libraryEntry.kind === kind && i.meta.category === id).length
const catalog = {
  name: LIBRARY_NAME,
  schemaVersion: anyV2 ? 2 : 1,
  frameworks: {
    shine: { css: 'https://cdn.jsdelivr.net/gh/asticore/shine@main/dist/shine.min.css', repo: 'https://github.com/asticore/shine' },
    effix: {
      css: 'https://cdn.jsdelivr.net/gh/asticore/effix@main/dist/effix.min.css',
      js: 'https://cdn.jsdelivr.net/gh/asticore/effix@main/dist/effix.min.js',
      repo: 'https://github.com/asticore/effix',
    },
  },
  categories: {
    sections: taxonomy.categories.sections.map((c) => ({ ...c, count: count('section', c.id) })),
    pages: taxonomy.categories.pages.map((c) => ({ ...c, count: count('page', c.id) })),
    siteTemplates: taxonomy.categories.siteTemplates.map((c) => ({ ...c, count: count('site-template', c.id) })),
    loops: taxonomy.categories.loops.map((c) => ({ ...c, count: count('loop', c.id) })),
    popups: taxonomy.categories.popups.map((c) => ({ ...c, count: count('popup', c.id) })),
  },
  colourSets: taxonomy.colourSets,
  styles: taxonomy.styles.map(({ id, label, theme, colors, fonts }) => ({ id, label, theme, colors, fonts })),
  items: items.map(({ libraryEntry, meta, extra, pageCount, pageNames, pageSummaries, pageTypes }) => ({
    slug: meta.slug,
    kind: libraryEntry.kind,
    title: meta.title,
    category: meta.category,
    categoryLabel: libraryEntry.category,
    description: meta.description,
    tags: meta.tags,
    industry: meta.industry,
    theme: meta.theme,
    shade: extra.shade,
    accent: extra.accent,
    designKey: extra.designKey,
    colors: extra.colors,
    effects: extra.effects,
    style: meta.style,
    frameworks: meta.frameworks,
    ...(meta.siteKind ? { siteKind: meta.siteKind } : {}),
    ...(meta.pairWith ? { pairWith: meta.pairWith } : {}),
    ...(meta.colourSet ? { colourSet: meta.colourSet } : {}),
    ...(meta.sections ? { sections: meta.sections } : {}),
    ...(pageCount !== undefined ? { pageCount, pageNames, pageTypes, pages: pageSummaries } : {}),
    preview: libraryEntry.preview,
    previewDark: `previews/${meta.slug}--dark.png`,
    file: libraryEntry.file,
  })),
}
outputs.set('catalog.json', JSON.stringify(catalog, null, 2) + '\n')

// Size limits from the builder's loader.
if (Buffer.byteLength(outputs.get('library.json')) > 10 * 1024 * 1024) errors.push('library.json is over 10 MB')
if (items.length > 10000) errors.push('more than 10000 items')

for (const w of warnings) console.warn(`warn  ${w}`)
for (const e of errors) console.error(`error ${e}`)

const stale = []
const expectedItems = new Set([...outputs.keys()].filter((p) => p.startsWith('items/')))
const existingItems = existsSync(join(ROOT, 'items')) ? readdirSync(join(ROOT, 'items')).map((n) => `items/${n}`) : []
const expectedDirs = new Set([...assetFiles.keys()].map((p) => p.split('/').slice(0, 2).join('/')))
const isDir = (p) => statSync(join(ROOT, p)).isDirectory()

if (CHECK) {
  for (const [p, text] of outputs) {
    const abs = join(ROOT, p)
    if (!existsSync(abs) || readFileSync(abs, 'utf8') !== text) stale.push(p)
  }
  for (const p of existingItems) if (!expectedItems.has(p) && !(isDir(p) && expectedDirs.has(p))) stale.push(`${p} (orphan)`)
  for (const [p, src] of assetFiles) {
    const abs = join(ROOT, p)
    if (!existsSync(abs) || !readFileSync(abs).equals(readFileSync(src))) stale.push(p)
  }
  for (const { libraryEntry } of items) if (!existsSync(join(ROOT, libraryEntry.preview))) stale.push(`${libraryEntry.preview} (missing; run npm run previews)`)
  for (const s of stale) console.error(`stale ${s}`)
} else if (!errors.length && !DRY) {
  mkdirSync(join(ROOT, 'items'), { recursive: true })
  for (const p of existingItems) {
    if (expectedItems.has(p)) continue
    if (isDir(p)) rmSync(join(ROOT, p), { recursive: true, force: true })
    else unlinkSync(join(ROOT, p))
  }
  for (const [p, text] of outputs) writeFileSync(join(ROOT, p), text)
  for (const [p, src] of assetFiles) {
    mkdirSync(join(ROOT, p, '..'), { recursive: true })
    copyFileSync(src, join(ROOT, p))
  }
}

const sections = items.filter((i) => i.libraryEntry.kind === 'section').length
const pages = items.filter((i) => i.libraryEntry.kind === 'page').length
console.log(`${items.length} items (${sections} sections, ${pages} pages, ${items.length - sections - pages} other), ${warnings.length} warnings, ${errors.length} errors${CHECK ? `, ${stale.length} stale` : ''}`)
process.exit(errors.length || stale.length ? 1 : 0)
