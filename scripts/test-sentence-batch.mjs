import assert from 'node:assert/strict'
import { generateSentenceBatch, sentenceBatchToTxt, sentenceBatchToJson } from '../src/utils/generateSentenceBatch.js'
import { getSubject, getVerb, getTime, timesForVerb, durationsForVerb, loadAllComplements } from '../src/data/sentenceBuilder.js'
import { durations } from '../src/data/durations.js'
import { getAvailableComplements as getAvailableComplementsFromDerived } from '../src/hooks/builderDerived.js'
import { requiresComplementFor, isDurationCompatibleWithTime, isDurationTimeReferenceSatisfied } from '../src/hooks/builderRules.js'

await loadAllComplements()

var durationCategoryById = {}
for (var durIndex = 0; durIndex < durations.length; durIndex++) {
  durationCategoryById[durations[durIndex].id] = durations[durIndex].categoryId
}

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

check('love + infinitive uses infinitive verb time rules and allows no-complement travel', function () {
  var result = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'i',
    verbId: 'love',
    infinitiveVerbId: 'travel',
    count: 500,
  })
  assert.ok(result.items.length > 0)
  var texts = result.items.map(function (it) { return it.text.toLowerCase() })
  var travelComplements = getAvailableComplementsFromDerived(getSubject('i'), getVerb('travel'))
  assert.ok(travelComplements.some(function (c) { return c.id === 'none' }))
  assert.ok(texts.some(function (t) { return t.indexOf('i love to travel') !== -1 }))
  assert.ok(texts.some(function (t) { return t.indexOf('every week') !== -1 }))
  for (var i = 0; i < result.items.length; i++) {
    assert.equal(result.items[i].verbId, 'love')
    assert.equal(result.items[i].infinitiveVerbId, 'travel')
  }
})

check('generic mode (fixed tense+polarity+subject+main verb) varies infinitive/complement/time/duration', function () {
  var result = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'i',
    verbId: 'love',
    count: 400,
  })
  assert.ok(result.items.length >= 20)
  var seenInf = {}
  var seenComplement = {}
  var seenTime = {}
  for (var i = 0; i < result.items.length; i++) {
    var item = result.items[i]
    assert.equal(item.subjectId, 'i')
    assert.equal(item.verbId, 'love')
    assert.equal(item.tenseId, 'present_simple')
    assert.equal(item.polarity, 'affirmative')
    seenInf[item.infinitiveVerbId || 'none'] = true
    seenComplement[item.complementId || 'none'] = true
    seenTime[item.timeId || 'none'] = true
  }
  assert.ok(seenInf['none'])
  assert.ok(Object.keys(seenInf).length >= 2)
  assert.ok(Object.keys(seenComplement).length >= 3)
})

check('reported invalid patterns are absent from generated love batch', function () {
  var requiredInfinitiveVerbs = ['cancel', 'see', 'want', 'tell', 'submit', 'receive', 'train_as', 'work_as', 'promise', 'refuse', 'know', 'own', 'belong', 'exacerbate', 'expect', 'mean', 'undermine', 'update', 'rent', 'remember', 'decide', 'answer', 'ask', 'listen', 'sell', 'repeat', 'fix', 'lock', 'unlock']
  var loveExcludedInfinitives = ['like', 'love', 'hate', 'prefer', 'believe', 'want', 'need', 'know', 'understand', 'mean', 'own', 'belong', 'hope', 'expect', 'agree', 'wait', 'depart', 'enjoy', 'promise']
  var result = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'she',
    verbId: 'love',
    count: 800,
  })
  assert.ok(result.items.length > 0)
  for (var i = 0; i < result.items.length; i++) {
    var item = result.items[i]
    if (item.infinitiveVerbId && requiredInfinitiveVerbs.indexOf(item.infinitiveVerbId) !== -1) {
      assert.notEqual(item.complementId, 'none', 'missing complement: ' + item.text)
    }
    if (item.infinitiveVerbId && ['travel', 'fly', 'move', 'return'].indexOf(item.infinitiveVerbId) !== -1 && item.complementId !== 'none') {
      assert.ok(item.complementId.indexOf('country_destination') === 0, 'country destination id: ' + item.text)
      assert.ok(/ to /.test(item.text), 'missing to preposition: ' + item.text)
    }
    if ((item.infinitiveVerbId === 'buy' || item.infinitiveVerbId === 'sell') && item.complementId && (item.complementId.indexOf('house') === 0 || item.complementId.indexOf('car') === 0)) {
      assert.equal(item.durationId, 'none', 'buy/sell short duration: ' + item.text)
    }
    if (item.infinitiveVerbId === 'depart') {
      assert.equal(item.durationId, 'none', 'depart duration: ' + item.text)
    }
    assert.notEqual(item.infinitiveVerbId, 'would_like', 'would_like as infinitive: ' + item.text)
    assert.equal(loveExcludedInfinitives.indexOf(item.infinitiveVerbId) === -1, true, 'excluded love infinitive: ' + item.text)
    assert.equal(/my (room|window|family|friend|grandparents|grandmother|grandfather|relatives|computer)/.test(item.text), false, 'hardcoded my possessive: ' + item.text)
    if (item.infinitiveVerbId === 'send') {
      assert.equal(item.durationId, 'none', 'send duration: ' + item.text)
    }
    if (item.infinitiveVerbId === 'arrive') {
      assert.equal(item.durationId, 'none', 'arrive duration: ' + item.text)
    }
    if (item.infinitiveVerbId === 'decide' || item.infinitiveVerbId === 'remember') {
      assert.equal(item.durationId, 'none', 'punctual duration: ' + item.text)
    }
    if (item.infinitiveVerbId === 'listen') {
      assert.ok(/listen to /.test(item.text), 'missing to preposition: ' + item.text)
    }
    if (['answer', 'ask', 'sell', 'repeat', 'fix', 'lock', 'decide', 'remember'].indexOf(item.infinitiveVerbId) !== -1) {
      assert.notEqual(item.complementId, 'none', 'missing complement: ' + item.text)
    }
    assert.equal(/my room/.test(item.text), false, 'hardcoded my room: ' + item.text)
    if (item.infinitiveVerbId === 'receive') {
      assert.equal(item.durationId, 'none', 'receive duration: ' + item.text)
    }
    if (item.durationId && item.durationId !== 'none' && item.infinitiveVerbId && ['travel', 'fly', 'move', 'return'].indexOf(item.infinitiveVerbId) !== -1 && item.complementId && item.complementId.indexOf('country_destination') === 0) {
      assert.equal(/^daily_duration_/.test(durationCategoryById[item.durationId] || ''), false, 'country destination daily duration: ' + item.text)
    }
    if (item.infinitiveVerbId === 'complete' && item.complementId && item.complementId.indexOf('task') === 0 && item.durationId && item.durationId !== 'none') {
      assert.equal(['month_duration_long', 'general_duration_long', 'general_duration_short'].indexOf(durationCategoryById[item.durationId]), -1, 'complete task long duration: ' + item.text)
    }
    if (item.durationId && item.durationId !== 'none' && item.timeId) {
      var timeForRule = getTime(item.timeId)
      if (timeForRule && timeForRule.categoryId === 'special_occasions') {
        assert.ok(['daily_duration_long', 'daily_duration_medium', 'daily_duration_short', 'past_duration', 'specific_time_of_day', 'occurrence_frequency'].indexOf(durationCategoryById[item.durationId]) !== -1, 'special occasion long duration: ' + item.text)
      }
    }
    assert.equal(/^She loves a movie\.$/.test(item.text), false)
    assert.equal(/the (email|song) for /.test(item.text), false, 'definite article with duration: ' + item.text)
  }
})

console.log('\n' + passed + ' tests passed.')
