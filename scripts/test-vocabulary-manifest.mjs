import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { vocabularyManifest } from '../src/data/vocabulary/manifest.js'
import { loadAllVocabularyCategories } from '../src/data/vocabulary/index.js'

var __dirname = path.dirname(fileURLToPath(import.meta.url))
var dataDir = path.join(__dirname, '..', 'src', 'data', 'vocabulary')
var modulesDir = path.join(__dirname, '..', 'src', 'components', 'vocabulary')

var dataFiles = fs.readdirSync(dataDir).filter(function (f) {
  return f.endsWith('.js') && f !== 'manifest.js' && f !== 'index.js'
})

var registeredDataFiles = new Set()
var registeredModuleDirs = new Set()
var ids = []

vocabularyManifest.forEach(function (entry) {
  assert.ok(entry.id && typeof entry.id === 'string', 'manifest entry id required')
  assert.ok(entry.label && typeof entry.label === 'string', 'manifest label required: ' + entry.id)
  assert.ok(entry.description && typeof entry.description === 'string', 'manifest description required: ' + entry.id)
  assert.ok(Number.isInteger(entry.memberCount) && entry.memberCount > 0, 'manifest memberCount required: ' + entry.id)
  assert.equal(typeof entry.load, 'function', 'manifest load() required: ' + entry.id)
  assert.equal(typeof entry.loadModule, 'function', 'manifest loadModule() required: ' + entry.id)
  ids.push(entry.id)
})

assert.equal(new Set(ids).size, ids.length, 'duplicate vocabulary manifest ids')

// Validate referenced files exist by inspecting manifest source (static import paths are encoded in load functions).
var manifestSource = fs.readFileSync(path.join(dataDir, 'manifest.js'), 'utf8')
vocabularyManifest.forEach(function (entry) {
  var dataMatch = manifestSource.match(new RegExp("id:\\s*'" + entry.id.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&') + "'[\\s\\S]*?import\\('([^']+)'\\)[\\s\\S]*?loadModule"))
  assert.ok(dataMatch, 'could not find data import for manifest entry: ' + entry.id)
  var dataRel = dataMatch[1]
  var dataFile = path.basename(dataRel)
  registeredDataFiles.add(dataFile)
  assert.ok(fs.existsSync(path.join(dataDir, dataFile)), 'missing data file for manifest entry: ' + entry.id)

  var moduleMatch = manifestSource.match(new RegExp("id:\\s*'" + entry.id.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&') + "'[\\s\\S]*?loadModule[\\s\\S]*?import\\('([^']+)'\\)"))
  assert.ok(moduleMatch, 'could not find module import for manifest entry: ' + entry.id)
  var moduleRel = moduleMatch[1]
  var modulePath = path.resolve(dataDir, moduleRel)
  assert.ok(fs.existsSync(modulePath), 'missing module file for manifest entry: ' + entry.id)
  var moduleDir = path.basename(path.dirname(modulePath))
  if (moduleDir !== 'shared') registeredModuleDirs.add(moduleDir)
})

// No orphan data files.
dataFiles.forEach(function (file) {
  // Culinary vegetable fruits is shared data used by fruits/vegetables categories.
  if (file === 'culinaryVegetableFruits.js') return
  assert.ok(registeredDataFiles.has(file), 'orphan vocabulary data file not in manifest: ' + file)
})

// No orphan module dirs (except shared).
var moduleDirs = fs.readdirSync(modulesDir).filter(function (name) {
  return fs.statSync(path.join(modulesDir, name)).isDirectory() && name !== 'shared'
})
moduleDirs.forEach(function (dir) {
  assert.ok(registeredModuleDirs.has(dir), 'orphan vocabulary module dir not in manifest: ' + dir)
})

var loaded = await loadAllVocabularyCategories()
assert.equal(loaded.length, vocabularyManifest.length, 'loaded category count must match manifest')
loaded.forEach(function (category, index) {
  var meta = vocabularyManifest[index]
  assert.equal(category.id, meta.id, 'loaded category id mismatch at index ' + index)
  assert.equal(category.label, meta.label, 'loaded category label mismatch: ' + meta.id)
  assert.equal(category.description, meta.description, 'loaded category description mismatch: ' + meta.id)
  assert.ok(Array.isArray(category.members), 'loaded category members must be array: ' + meta.id)
  assert.equal(category.members.length, meta.memberCount, 'memberCount mismatch for ' + meta.id)
})

console.log('vocabulary manifest validation: OK')
