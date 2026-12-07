import assert from 'node:assert/strict'
import { generateSentenceBatch, sentenceBatchToTxt, sentenceBatchToJson } from '../src/utils/generateSentenceBatch.js'
import { getSubject, getVerb, getTime, timesForVerb, durationsForVerb } from '../src/data/sentenceBuilder.js'
import { getAvailableComplements as getAvailableComplementsFromDerived } from '../src/hooks/builderDerived.js'
import { requiresComplementFor, isDurationCompatibleWithTime, isDurationTimeReferenceSatisfied } from '../src/hooks/builderRules.js'

var passed = 0
function check(name, fn) {
  fn()
  console.log('  ok - ' + name)
  passed++
}

console.log('Sentence batch generator')

check('generates up to 100 unique rule-safe sentences with fixed fields', function () {
  var result = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'i',
    verbId: 'study',
    infinitiveVerbId: null,
    count: 100,
  })
  assert.ok(result.items.length > 0)
  assert.ok(result.items.length <= 100)
  var seen = {}
  for (var i = 0; i < result.items.length; i++) {
    var item = result.items[i]
    assert.equal(item.tenseId, 'present_simple')
    assert.equal(item.polarity, 'affirmative')
    assert.equal(item.subjectId, 'i')
    assert.equal(item.verbId, 'study')
    assert.equal(item.infinitiveVerbId, null)
    assert.equal(typeof item.text, 'string')
    assert.ok(item.text.length > 0)
    var key = item.text + '|' + item.timeId + '|' + item.timeText + '|' + item.durationId + '|' + item.complementId
    assert.equal(seen[key], undefined)
    seen[key] = true
  }
})

check('respects time/duration/complement validations', function () {
  var tenseId = 'present_simple'
  var subject = getSubject('i')
  var verb = getVerb('work')
  var result = generateSentenceBatch({
    tenseId: tenseId,
    polarity: 'negative',
    subjectId: 'i',
    verbId: 'work',
    infinitiveVerbId: null,
    count: 100,
  })
  var allowedTimes = timesForVerb('work', tenseId)
  var allowedDurations = durationsForVerb('work', tenseId)
  var availableComplements = getAvailableComplementsFromDerived(subject, verb)

  for (var i = 0; i < result.items.length; i++) {
    var item = result.items[i]
    if (item.timeId) {
      assert.ok(allowedTimes.some(function (t) { return t.id === item.timeId }))
      var time = getTime(item.timeId)
      if (item.durationId && item.durationId !== 'none') {
        assert.equal(isDurationCompatibleWithTime(time, tenseId), true)
      }
    }
    if (item.durationId && item.durationId !== 'none') {
      assert.ok(allowedDurations.some(function (d) { return d.id === item.durationId }))
    }
    assert.ok(availableComplements.some(function (c) { return c.id === item.complementId }))
    var needsComplement = requiresComplementFor(item.timeId ? getTime(item.timeId) : null, tenseId) || !!verb.requiresComplement
    if (needsComplement) assert.notEqual(item.complementId, 'none')
  }
})

check('keeps infinitive fixed when provided', function () {
  var result = generateSentenceBatch({
    tenseId: 'simple_future',
    polarity: 'affirmative',
    subjectId: 'she',
    verbId: 'want',
    infinitiveVerbId: 'study',
    count: 50,
  })
  assert.ok(result.items.length > 0)
  for (var i = 0; i < result.items.length; i++) {
    assert.equal(result.items[i].verbId, 'want')
    assert.equal(result.items[i].infinitiveVerbId, 'study')
    assert.equal(result.items[i].subjectId, 'she')
  }
})

check('exports TXT and JSON', function () {
  var result = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'i',
    verbId: 'study',
    infinitiveVerbId: null,
    count: 3,
  })
  var txt = sentenceBatchToTxt(result.items)
  var json = sentenceBatchToJson(result.items)
  assert.ok(txt.indexOf('1. ') === 0)
  var parsed = JSON.parse(json)
  assert.equal(parsed.length, result.items.length)
  assert.equal(parsed[0].text, result.items[0].text)
})

check('durations requiring time reference never appear without a time expression', function () {
  var result = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'i',
    verbId: 'study',
    infinitiveVerbId: null,
    count: 200,
  })
  assert.ok(result.items.length > 0)
  var allowedDurations = durationsForVerb('study', 'present_simple')
  for (var i = 0; i < result.items.length; i++) {
    var item = result.items[i]
    if (item.durationId && item.durationId !== 'none') {
      var dur = null
      for (var j = 0; j < allowedDurations.length; j++) {
        if (allowedDurations[j].id === item.durationId) { dur = allowedDurations[j]; break }
      }
      assert.ok(dur, 'duration should be allowed: ' + item.durationId)
      assert.equal(isDurationTimeReferenceSatisfied(dur, 'present_simple', item.timeId), true, 'duration requires time ref but time missing: ' + item.text)
    }
  }
})

console.log('\n' + passed + ' tests passed.')
