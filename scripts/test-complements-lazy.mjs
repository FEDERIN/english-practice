// Tests for lazy complement loading per verb.
// Run with: node scripts/test-complements-lazy.mjs
import assert from 'node:assert/strict'
import { verbs } from '../src/data/verbs.js'
import { complementManifest } from '../src/data/complements/manifest.js'
import {
  loadComplementsForVerb,
  areComplementsLoadedForVerb,
} from '../src/data/sentenceBuilder.js'

var passed = 0
function check(name, fn) {
  return fn().then(function () {
    passed++
    console.log('  ok - ' + name)
  })
}

console.log('Lazy complement loading')

await check('areComplementsLoadedForVerb false before load', async function () {
  assert.equal(areComplementsLoadedForVerb('study'), false)
})

await check('loadComplementsForVerb study returns study complements', async function () {
  var list = await loadComplementsForVerb('study')
  assert.ok(list.map(function (c) { return c.id }).indexOf('none') !== -1)
  assert.ok(list.length > 1, 'expected complements for study, got only none')
  assert.equal(areComplementsLoadedForVerb('study'), true)
})

await check('loadComplementsForVerb drink returns drink complements', async function () {
  var list = await loadComplementsForVerb('drink')
  assert.ok(list.map(function (c) { return c.id }).indexOf('none') !== -1)
  assert.ok(list.length > 1, 'expected complements for drink, got only none')
})

await check('all manifest verb ids exist in verbs.js', async function () {
  var verbIds = new Set(verbs.map(function (v) { return v.id }))
  complementManifest.forEach(function (entry) {
    ;(entry.verbs || []).forEach(function (vid) {
      assert.ok(verbIds.has(vid), 'unknown verb in manifest: ' + vid + ' (complement ' + entry.id + ')')
    })
  })
})

console.log('\n' + passed + ' tests passed.')
