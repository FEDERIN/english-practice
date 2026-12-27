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

check('present_simple clean batch omits bare long durations while simple_past keeps them', function () {
  var present = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'i',
    verbId: 'clean',
    infinitiveVerbId: null,
    count: 999999,
    randomFn: function () { return 0 },
  })
  assert.ok(present.items.length > 0)
  var weekItems = 0
  for (var i = 0; i < present.items.length; i++) {
    var item = present.items[i]
    assert.notEqual(durationCategoryById[item.durationId], 'month_duration_long', 'month duration leaked: ' + item.text)
    assert.equal(/ for (a|two|three) months?\b/.test(item.text), false, 'month duration text leaked: ' + item.text)
    assert.equal((item.complementId || '').indexOf('dishes') === 0, false, 'clean dishes complement leaked: ' + item.text)
    assert.equal(/ clean dishes\b/.test(item.text), false, 'clean dishes text leaked: ' + item.text)
    if (durationCategoryById[item.durationId] === 'general_duration_short') {
      weekItems++
      assert.ok(item.timeId && item.timeId !== 'none', 'general short duration without time reference: ' + item.text)
      assert.equal(['twice_a_day', 'at_night'].indexOf(item.timeId), -1, 'bounded general duration with daily frequency/time: ' + item.text)
      assert.equal(/twice a day for (three days|a week)\b/.test(item.text), false, 'reported pattern leaked: ' + item.text)
    }
  }
  assert.ok(weekItems > 0, 'habitual general_duration_short items should still exist')
  assert.ok(present.items.some(function (item) {
    return durationCategoryById[item.durationId] === 'general_duration_short' && item.timeId === 'every_month'
  }), 'every_month general_duration_short should still exist')

  var past = generateSentenceBatch({
    tenseId: 'simple_past',
    polarity: 'affirmative',
    subjectId: 'i',
    verbId: 'clean',
    infinitiveVerbId: null,
    count: 999999,
    randomFn: function () { return 0 },
  })
  assert.ok(past.items.some(function (item) { return item.durationId === 'for_a_month' }))
})

check('you clean bus batch uses articles or plural instead of bare singular bus', function () {
  var batch = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'you',
    verbId: 'clean',
    infinitiveVerbId: null,
    count: 999999,
    randomFn: function () { return 0 },
  })
  assert.ok(batch.items.length > 0)
  for (var i = 0; i < batch.items.length; i++) {
    assert.equal(/ clean bus\b/.test(batch.items[i].text), false, 'bare singular bus: ' + batch.items[i].text)
  }
  assert.ok(batch.items.some(function (item) { return / clean (a bus|buses|your bus)\b/.test(item.text) }))
})

check('clean does not offer dishes while wash and do keep dishes', function () {
  var cleanComplements = getAvailableComplementsFromDerived(getSubject('i'), getVerb('clean'))
  assert.equal(cleanComplements.some(function (c) { return (c.id || '').indexOf('dishes') === 0 }), false)
  assert.ok(cleanComplements.some(function (c) { return (c.id || '').indexOf('room') === 0 }))
  var washComplements = getAvailableComplementsFromDerived(getSubject('i'), getVerb('wash'))
  assert.ok(washComplements.some(function (c) { return (c.id || '').indexOf('dishes') === 0 }))
  var doComplements = getAvailableComplementsFromDerived(getSubject('i'), getVerb('do'))
  assert.ok(doComplements.some(function (c) { return (c.id || '').indexOf('dishes') === 0 }))

  var washBatch = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'i',
    verbId: 'wash',
    infinitiveVerbId: null,
    count: 999999,
    randomFn: function () { return 0 },
  })
  assert.ok(washBatch.items.some(function (item) { return /\bwash dishes\b/.test(item.text) }))
})

check('travel to a country omits daily time expressions for main and infinitive verb', function () {
  var dailyCategories = ['sleep_daily', 'daily_frequency', 'daily_count_frequency', 'time_of_day_habitual', 'once_daily']
  var dailyIds = ['every_two_days', 'every_other_night']
  function isBlockedDailyTime(timeId) {
    if (!timeId || timeId === 'none') return false
    var time = getTime(timeId)
    return !!(time && (dailyCategories.indexOf(time.categoryId) !== -1 || dailyIds.indexOf(timeId) !== -1))
  }
  var travelBatch = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'i',
    verbId: 'travel',
    infinitiveVerbId: null,
    count: 999999,
    randomFn: function () { return 0 },
  })
  var travelCountryItems = travelBatch.items.filter(function (item) {
    return item.complementId && item.complementId.indexOf('country_destination') === 0
  })
  assert.ok(travelCountryItems.length > 0)
  for (var i = 0; i < travelCountryItems.length; i++) {
    assert.equal(isBlockedDailyTime(travelCountryItems[i].timeId), false, 'daily time leaked: ' + travelCountryItems[i].text)
  }
  assert.ok(travelCountryItems.some(function (item) { return item.timeId === 'every_year' }))

  var loveBatch = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'she',
    verbId: 'love',
    infinitiveVerbId: 'travel',
    count: 999999,
    randomFn: function () { return 0 },
  })
  var loveCountryItems = loveBatch.items.filter(function (item) {
    return item.infinitiveVerbId === 'travel' && item.complementId && item.complementId.indexOf('country_destination') === 0
  })
  assert.ok(loveCountryItems.length > 0)
  for (var j = 0; j < loveCountryItems.length; j++) {
    assert.equal(isBlockedDailyTime(loveCountryItems[j].timeId), false, 'daily time leaked in infinitive: ' + loveCountryItems[j].text)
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
