import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { complementManifest } from '../src/data/complements/manifest.js'
import { verbs } from '../src/data/verbs.js'
import { loadAllComplements } from '../src/data/sentenceBuilder.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dir = path.join(__dirname, '..', 'src', 'data', 'complements')
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'manifest.js')
const registered = new Set(complementManifest.map(e => e.id + '.js'))

// manifest entries have matching files
for (const entry of complementManifest) {
  var loadSource = String(entry.load)
  var match = loadSource.match(/import\(['"]([^'"]+)['"]\)/)
  var relativePath = match ? match[1].replace(/^\.\//, '') : (entry.id + '.js')
  assert.ok(fs.existsSync(path.join(dir, relativePath)), 'missing file for manifest entry: ' + entry.id)
}

// no orphan files
for (const f of files) {
  assert.ok(registered.has(f), 'orphan complement file not in manifest: ' + f)
}

// no duplicate manifest ids
const ids = complementManifest.map(e => e.id)
assert.equal(new Set(ids).size, ids.length, 'duplicate manifest ids')

// manifest verbs exist in verbs.js
const verbIds = new Set(verbs.map(v => v.id))
for (const entry of complementManifest) {
  for (const v of entry.verbs || []) {
    assert.ok(verbIds.has(v), 'unknown verb in manifest: ' + v)
  }
}

// loaded complement.verbs must also use real verb IDs
const loadedComplements = await loadAllComplements()
for (const c of loadedComplements) {
  if (c.id === 'none') continue
  for (const v of c.verbs || []) {
    assert.ok(verbIds.has(v), 'unknown verb in complement ' + c.id + ': ' + v)
  }
}

console.log('complement manifest validation: OK')
