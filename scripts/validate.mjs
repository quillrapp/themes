#!/usr/bin/env node
// Dependency-free validator for the Quillr theme marketplace catalog.
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const errors = []
const requiredTemplates = ['home.html', 'article.html', 'section.html', 'tag.html', 'author.html', 'search.html', 'page.html', '404.html']
const slugRe = /^[a-z][a-z0-9-]{1,40}$/
const versionRe = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/

function fail(message) {
  errors.push(message)
}

function safeJoin(base, rel) {
  const full = resolve(base, rel)
  if (full !== base && !full.startsWith(base + '/')) return null
  return full
}

function checkNoSymlinks(dir, label) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    const stat = lstatSync(full)
    if (stat.isSymbolicLink()) {
      fail(`${label}: symlinks are not allowed (${entry.name})`)
      continue
    }
    if (stat.isDirectory()) checkNoSymlinks(full, label)
  }
}

let catalog
const catalogPath = join(root, 'catalog.json')
if (!existsSync(catalogPath)) {
  fail('catalog.json is missing')
} else {
  try {
    catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
  } catch (err) {
    fail(`catalog.json is not valid JSON: ${err.message}`)
  }
  if (catalog && catalog.version !== 1) fail('catalog.json version must be 1')
  if (catalog && !Array.isArray(catalog.themes)) fail('catalog.json themes must be an array')
  const seen = new Set()
  for (const [index, entry] of (catalog?.themes || []).entries()) {
    const label = `catalog entry ${index} (${entry?.slug || 'unknown'})`
    if (!entry || typeof entry !== 'object') {
      fail(`${label}: must be an object`)
      continue
    }
    if (!slugRe.test(entry.slug || '')) fail(`${label}: slug must use lowercase letters, digits and hyphens`)
    if (entry.slug === 'default') fail(`${label}: slug "default" is reserved for the bundled theme`)
    if (seen.has(entry.slug)) fail(`${label}: duplicate slug`)
    seen.add(entry.slug)
    if (!entry.name || !String(entry.name).trim()) fail(`${label}: name is required`)
    if (!versionRe.test(entry.version || '')) fail(`${label}: version must be semver`)
    if (!entry.author || !String(entry.author).trim()) fail(`${label}: author is required`)
    if (!entry.license || !String(entry.license).trim()) fail(`${label}: license is required`)
    if (!entry.description || !String(entry.description).trim()) fail(`${label}: description is required`)
    const expectedPath = `themes/${entry.slug}`
    if (entry.path !== expectedPath) fail(`${label}: path must be ${expectedPath}`)
    const themeDir = safeJoin(root, expectedPath)
    if (!themeDir || !existsSync(themeDir)) {
      fail(`${label}: folder ${expectedPath} does not exist`)
      continue
    }
    checkNoSymlinks(themeDir, label)
    const themeJsonPath = join(themeDir, 'theme.json')
    if (!existsSync(themeJsonPath)) {
      fail(`${label}: theme.json is missing`)
      continue
    }
    let manifest
    try {
      manifest = JSON.parse(readFileSync(themeJsonPath, 'utf8'))
    } catch (err) {
      fail(`${label}: theme.json is not valid JSON: ${err.message}`)
      continue
    }
    if (manifest.slug !== entry.slug) fail(`${label}: theme.json slug must match catalog slug`)
    if (manifest.version !== entry.version) fail(`${label}: theme.json version must match catalog version`)
    if (manifest.name !== entry.name) fail(`${label}: theme.json name must match catalog name`)
    if (!manifest.name) fail(`${label}: theme.json needs a name`)
    if (!entry.preview || manifest.preview !== entry.preview) fail(`${label}: preview must be set in both catalog and theme.json`)
    const previewPath = entry.preview ? safeJoin(themeDir, entry.preview) : null
    if (!previewPath || !existsSync(previewPath)) {
      fail(`${label}: preview image ${entry.preview || ''} is missing`)
    } else {
      const stat = lstatSync(previewPath)
      if (!stat.isFile() || stat.size < 1000) fail(`${label}: preview image is empty or invalid`)
    }
    const templates = Array.isArray(manifest.templates) && manifest.templates.length > 0 ? manifest.templates : requiredTemplates
    for (const required of requiredTemplates) {
      if (!templates.includes(required)) fail(`${label}: theme.json templates must include ${required}`)
    }
    for (const template of templates) {
      const tplPath = safeJoin(join(themeDir, 'templates'), template)
      if (!tplPath || !existsSync(tplPath)) fail(`${label}: template ${template} is missing`)
    }
    const templatesDir = join(themeDir, 'templates')
    if (existsSync(templatesDir)) {
      for (const file of readdirSync(templatesDir)) {
        if (!file.endsWith('.html')) continue
        const content = readFileSync(join(templatesDir, file), 'utf8')
        if (/<script\b/i.test(content)) fail(`${label}: inline or external script tags are not allowed (${file})`)
        if (/\son\w+\s*=\s*["']/i.test(content)) fail(`${label}: inline event handlers are not allowed (${file})`)
        if (/javascript:/i.test(content)) fail(`${label}: javascript URLs are not allowed (${file})`)
      }
    }
    if (Array.isArray(manifest.categories) && manifest.categories.length > 4) fail(`${label}: at most 4 categories`)
    if (Array.isArray(manifest.tags) && manifest.tags.length > 8) fail(`${label}: at most 8 tags`)
  }
}

if (errors.length > 0) {
  console.error(`Theme validation failed with ${errors.length} error(s):`)
  for (const err of errors) console.error(`- ${err}`)
  process.exit(1)
}
console.log(`Theme catalog is valid: ${catalog.themes.length} theme(s).`)
