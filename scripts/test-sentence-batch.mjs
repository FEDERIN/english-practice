import assert from 'node:assert/strict'
import { generateSentenceBatch, sentenceBatchToTxt, sentenceBatchToJson } from '../src/utils/generateSentenceBatch.js'
import { getSubject, getVerb, getTime, timesForVerb, durationsForVerb, loadAllComplements } from '../src/data/sentenceBuilder.js'
import { durations } from '../src/data/durations.js'
import { getAvailableComplements as getAvailableComplementsFromDerived, deriveBuilderState } from '../src/hooks/builderDerived.js'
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
  assert.equal(present.items.some(function (item) {
    return durationCategoryById[item.durationId] === 'general_duration_short' && item.timeId === 'every_month'
  }), false, 'every_month general_duration_short should be blocked')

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
    count: 6000,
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
  var requiredInfinitiveVerbs = ['cancel', 'see', 'want', 'tell', 'submit', 'receive', 'promise', 'refuse', 'know', 'own', 'belong', 'exacerbate', 'expect', 'mean', 'undermine', 'update', 'rent', 'remember', 'decide', 'answer', 'ask', 'listen', 'sell', 'repeat', 'fix', 'lock', 'unlock']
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
      var isCountryDestination = item.complementId.indexOf('country_destination') === 0
      var isByTransport = item.complementId.indexOf('by_transport') === 0
      var isWithRelationship = item.complementId.indexOf('with_relationship') === 0
      var isTravelFor = item.complementId.indexOf('travel_for') === 0
      assert.ok(isCountryDestination || isByTransport || isWithRelationship || isTravelFor, 'travel complement id: ' + item.text)
      if (isCountryDestination) assert.ok(/ to /.test(item.text), 'missing to preposition: ' + item.text)
      if (isByTransport) assert.ok(/ by /.test(item.text), 'missing by preposition: ' + item.text)
      if (isWithRelationship) assert.ok(/ with /.test(item.text), 'missing with preposition: ' + item.text)
      if (isTravelFor) assert.ok(/ for /.test(item.text), 'missing for preposition: ' + item.text)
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

check('reported invalid patterns are absent from generated go batch', function () {
  var goExcludedInfinitives = ['get_up', 'stand', 'stand_up', 'sit_down', 'stop', 'hurry', 'resign', 'skip', 'exacerbate', 'concede', 'dissemble', 'promise', 'receive', 'wake_up', 'live', 'drop_out']
  var noDurationInfinitiveVerbs = ['skip', 'hurry', 'resign', 'close', 'cancel', 'exacerbate', 'finish', 'publish', 'grow', 'begin', 'live', 'drop_out', 'claim']
  var requiredInfinitiveVerbs = ['inveigh', 'mix', 'decrease', 'boil', 'adapt', 'develop', 'grow', 'begin', 'give', 'follow', 'cut', 'offer', 'claim']
  var result = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'they',
    verbId: 'go',
    count: 3000,
  })
  assert.ok(result.items.length > 0)
  var seenInfinitive = false
  var seenBoil = false
  var seenAdapt = false
  var seenDevelop = false
  var seenGrow = false
  var seenBegin = false
  var seenGive = false
  var seenFollow = false
  var seenPublish = false
  var seenFinish = false
  var seenOffer = false
  var seenCut = false
  var seenClaim = false
  var seenCook = false
  for (var i = 0; i < result.items.length; i++) {
    var item = result.items[i]
    if (item.infinitiveVerbId) seenInfinitive = true
    assert.equal(goExcludedInfinitives.indexOf(item.infinitiveVerbId) === -1, true, 'excluded go infinitive: ' + item.text)
    if (noDurationInfinitiveVerbs.indexOf(item.infinitiveVerbId) !== -1) {
      assert.equal(item.durationId, 'none', 'duration with punctual/result infinitive: ' + item.text)
    }
    if (requiredInfinitiveVerbs.indexOf(item.infinitiveVerbId) !== -1) {
      assert.notEqual(item.complementId, 'none', 'missing complement: ' + item.text)
    }
    if (item.infinitiveVerbId === 'boil') seenBoil = true
    if (item.infinitiveVerbId === 'adapt') seenAdapt = true
    if (item.infinitiveVerbId === 'develop') seenDevelop = true
    if (item.infinitiveVerbId === 'grow') seenGrow = true
    if (item.infinitiveVerbId === 'begin') seenBegin = true
    if (item.infinitiveVerbId === 'give') seenGive = true
    if (item.infinitiveVerbId === 'follow') seenFollow = true
    if (item.infinitiveVerbId === 'publish') seenPublish = true
    if (item.infinitiveVerbId === 'finish') seenFinish = true
    if (item.infinitiveVerbId === 'offer') seenOffer = true
    if (item.infinitiveVerbId === 'cut') seenCut = true
    if (item.infinitiveVerbId === 'claim') seenClaim = true
    if (item.infinitiveVerbId === 'cook') seenCook = true
    assert.equal(/go to skip pears/.test(item.text), false, 'skip pears: ' + item.text)
    assert.equal(/go to buy the book in the morning/.test(item.text), false, 'definite book in the morning: ' + item.text)
    assert.equal(/go to concede/.test(item.text), false, 'go to concede: ' + item.text)
    assert.equal(/go to dissemble/.test(item.text), false, 'go to dissemble: ' + item.text)
    assert.equal(/go to receive/.test(item.text), false, 'go to receive: ' + item.text)
    assert.equal(/go to wake up/.test(item.text), false, 'go to wake up: ' + item.text)
    assert.equal(/go to live/.test(item.text), false, 'go to live: ' + item.text)
    assert.equal(/go to promise/.test(item.text), false, 'go to promise: ' + item.text)
    assert.equal(/go to drop out/.test(item.text), false, 'go to drop out: ' + item.text)
    assert.equal(/go to boil(?! water| eggs| pasta| potatoes| rice)/.test(item.text), false, 'boil without object: ' + item.text)
    assert.equal(/go to adapt(?! to )/.test(item.text), false, 'adapt without target: ' + item.text)
    assert.equal(/go to develop(?! a project| projects| the project)/.test(item.text), false, 'develop without object: ' + item.text)
    assert.equal(/go to grow(?! plants| flowers| tomatoes| vegetables| herbs)/.test(item.text), false, 'grow without object: ' + item.text)
    assert.equal(/go to begin(?! a project| projects| the project)/.test(item.text), false, 'begin without object: ' + item.text)
    assert.equal(/go to give(?! up| an answer| the answer| answers| a gift| gifts| a present| presents)/.test(item.text), false, 'give without object: ' + item.text)
    assert.equal(/go to follow(?! the news| the instructions| the rules| the recipe| the story| a guide)/.test(item.text), false, 'follow without object: ' + item.text)
    assert.equal(/go to cut(?! wood| paper| vegetables| bread| grass| hair)/.test(item.text), false, 'cut without object: ' + item.text)
    assert.equal(/go to offer(?! (his|her|their|your|my|our) (services|help|support))/.test(item.text), false, 'offer without object: ' + item.text)
    assert.equal(/go to claim(?! (his|her|their|your|my|our) (prize|reward|refund|package))/.test(item.text), false, 'claim without object: ' + item.text)
    assert.equal(/go to finish .* for /.test(item.text), false, 'finish with duration: ' + item.text)
    assert.equal(/go to publish .* for /.test(item.text), false, 'publish with duration: ' + item.text)
    assert.equal(/go to drop out .* for /.test(item.text), false, 'drop out with duration: ' + item.text)
    if (item.infinitiveVerbId === 'cook' && /a zucchini/.test(item.text)) {
      assert.equal(/for (four|three|two) hours/.test(item.text), false, 'zucchini cooked too long: ' + item.text)
    }
    if (item.complementId === 'book__the' && item.timeId === 'in_the_morning') {
      assert.fail('definite book with time_of_day: ' + item.text)
    }
  }
  assert.ok(seenInfinitive, 'go batch should still generate purpose infinitives')
  assert.ok(seenBoil, 'go batch should include boil with object')
  assert.ok(seenAdapt, 'go batch should include adapt with target')
  assert.ok(seenDevelop, 'go batch should include develop with object')
  assert.ok(seenGrow, 'go batch should include grow with object')
  assert.ok(seenBegin, 'go batch should include begin with object')
  assert.ok(seenGive, 'go batch should include give with object')
  assert.ok(seenFollow, 'go batch should include follow with object')
  assert.ok(seenPublish, 'go batch should include publish without duration')
  assert.ok(seenFinish, 'go batch should include finish without duration')
  assert.ok(seenOffer, 'go batch should include offer with object')
  assert.ok(seenCut, 'go batch should include cut with object')
  assert.ok(seenClaim, 'go batch should include claim with object')
  assert.ok(seenCook, 'go batch should include cook with object')
})


check('reported invalid patterns are absent from generated go batch (open/diminish/refrain/smile/break_down/order/start/leave/improve/pretend/unlock/ask/save)', function () {
  var goExcludedInfinitives = ['leave', 'break_down']
  var noDurationInfinitiveVerbs = ['open', 'smile', 'break_down', 'order', 'leave', 'unlock', 'save']
  var requiredInfinitiveVerbs = ['diminish', 'refrain', 'start', 'improve', 'pretend', 'unlock', 'ask', 'save']
  var result = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'she',
    verbId: 'go',
    count: 4000,
  })
  assert.ok(result.items.length > 0)
  var seenInfinitive = false
  var seenDiminish = false
  var seenRefrain = false
  var seenImprove = false
  var seenPretend = false
  var seenStart = false
  var seenOpen = false
  for (var i = 0; i < result.items.length; i++) {
    var item = result.items[i]
    if (item.infinitiveVerbId) seenInfinitive = true
    assert.equal(goExcludedInfinitives.indexOf(item.infinitiveVerbId) === -1, true, 'excluded go infinitive: ' + item.text)
    if (noDurationInfinitiveVerbs.indexOf(item.infinitiveVerbId) !== -1) {
      assert.equal(item.durationId, 'none', 'duration with punctual infinitive: ' + item.text)
    }
    if (requiredInfinitiveVerbs.indexOf(item.infinitiveVerbId) !== -1) {
      assert.notEqual(item.complementId, 'none', 'missing complement: ' + item.text)
    }
    if (item.infinitiveVerbId === 'diminish') seenDiminish = true
    if (item.infinitiveVerbId === 'refrain') seenRefrain = true
    if (item.infinitiveVerbId === 'improve') seenImprove = true
    if (item.infinitiveVerbId === 'pretend') seenPretend = true
    if (item.infinitiveVerbId === 'start') seenStart = true
    if (item.infinitiveVerbId === 'open') seenOpen = true
    if (item.infinitiveVerbId === 'ask' && /questions/.test(item.text)) seenAskPlural = true

    assert.equal(/go to open .* for (three days|a week|four hours|three hours|two hours|an hour|30 minutes|15 minutes|a few minutes|several hours|six hours|seven hours|eight hours|nine hours|ten hours)/.test(item.text), false, 'open with duration: ' + item.text)
    assert.equal(/go to diminish\b(?! (the noise|the pain|the risk|the stress|the cost))/.test(item.text), false, 'diminish without object: ' + item.text)
    assert.equal(/go to refrain\b(?! (from smoking|from drinking|from eating sweets|from spending money))/.test(item.text), false, 'refrain without from-complement: ' + item.text)
    assert.equal(/go to smile .* for /.test(item.text), false, 'smile with duration: ' + item.text)
    assert.equal(/go to break down\b/.test(item.text), false, 'go to break down: ' + item.text)
    assert.equal(/go to order .* for /.test(item.text), false, 'order with duration: ' + item.text)
    assert.equal(/go to start\b(?! (a task|the task|tasks|a project|the project|projects))/.test(item.text), false, 'start without object: ' + item.text)
    assert.equal(/go to leave\b/.test(item.text), false, 'go to leave: ' + item.text)
    assert.equal(/go to improve\b(?! (his|her|their|your|my|our) (English|skills|health|pronunciation|memory))/.test(item.text), false, 'improve without object: ' + item.text)
    assert.equal(/go to pretend\b(?! (to be someone else|to be asleep|to be a doctor|to be busy|to know the answer))/.test(item.text), false, 'pretend without complement: ' + item.text)
    assert.equal(/go to unlock .* for /.test(item.text), false, 'unlock with duration: ' + item.text)
    assert.equal(/go to ask (a|the|his|her|their|your|my|our) question for /.test(item.text), false, 'ask singular question with duration: ' + item.text)
    assert.equal(/go to save .* for /.test(item.text), false, 'save with duration: ' + item.text)
  }
  assert.ok(seenInfinitive, 'go batch should still generate purpose infinitives')
  assert.ok(seenDiminish, 'go batch should include diminish with object')
  assert.ok(seenRefrain, 'go batch should include refrain with from-complement')
  assert.ok(seenImprove, 'go batch should include improve with object')
  assert.ok(seenPretend, 'go batch should include pretend with role')
  assert.ok(seenStart, 'go batch should include start with object')
  assert.ok(seenOpen, 'go batch should include open without duration')

  // deterministic positive: ask as fixed infinitive includes plural and no singular+duration
  var askFixed = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'she',
    verbId: 'go',
    infinitiveVerbId: 'ask',
    count: 3000,
  })
  var sawAskPlural = false
  for (var k = 0; k < askFixed.items.length; k++) {
    var it = askFixed.items[k]
    if (/questions\b/.test(it.text)) sawAskPlural = true
    assert.equal(/ask (a|the) question for /.test(it.text), false, 'singular ask question with duration: ' + it.text)
  }
  assert.ok(sawAskPlural, 'go+ask should include plural questions alternative')
})

check('reported invalid patterns are absent from generated go batch (consolidate/achieve/make fruits/diminish stress-pain)', function () {
  var result = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'you',
    verbId: 'go',
    count: 6000,
  })
  assert.ok(result.items.length > 0)
  var seenConsolidate = false
  var seenAchieve = false
  var seenMake = false
  var seenDiminish = false
  for (var i = 0; i < result.items.length; i++) {
    var item = result.items[i]
    if (item.infinitiveVerbId === 'consolidate') {
      seenConsolidate = true
      assert.notEqual(item.complementId, 'none', 'consolidate without object: ' + item.text)
      assert.equal(/go to consolidate\b(?! (your|my|his|her|our|their) (work|notes|files|data|knowledge))/.test(item.text), false, 'consolidate bad complement: ' + item.text)
    }
    if (item.infinitiveVerbId === 'achieve') {
      seenAchieve = true
      assert.equal(item.timeId, null, 'achieve should not have time: ' + item.text)
      assert.equal(/go to achieve .* every /.test(item.text), false, 'achieve with recurring time: ' + item.text)
    }
    if (item.infinitiveVerbId === 'make') {
      seenMake = true
      assert.equal(/go to make (an? |)(orange|apple|banana|grape|strawberry|mango|pineapple|peach|pear|watermelon)s?\b/.test(item.text), false, 'make fruit: ' + item.text)
    }
    if (item.infinitiveVerbId === 'diminish') {
      seenDiminish = true
      assert.equal(/go to diminish (the stress|the pain)\b/.test(item.text), false, 'diminish stress/pain: ' + item.text)
    }
  }
  assert.ok(seenConsolidate, 'go batch should include consolidate with object')
  assert.ok(seenMake, 'go batch should include make')
  assert.ok(seenDiminish, 'go batch should include diminish')

  // deterministic: achieve is valid but has no times (small pool), so sample directly
  var achieveFixed = generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'you', verbId:'go', infinitiveVerbId:'achieve', count: 50 })
  assert.ok(achieveFixed.items.length > 0, 'go batch should include achieve')
  assert.equal(achieveFixed.items.some(function (x) { return x.timeId }), false)

  // deterministic positives
  var consolidate = generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'you', verbId:'go', infinitiveVerbId:'consolidate', count: 200 })
  assert.ok(consolidate.items.some(function (x) { return /consolidate your work/.test(x.text) }))
  assert.equal(consolidate.items.some(function (x) { return x.complementId === 'none' }), false)

  var achieve = generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'you', verbId:'go', infinitiveVerbId:'achieve', count: 200 })
  assert.ok(achieve.items.length > 0)
  assert.equal(achieve.items.some(function (x) { return x.timeId }), false)

  var make = generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'you', verbId:'go', infinitiveVerbId:'make', count: 400 })
  assert.ok(make.items.some(function (x) { return /make juice/.test(x.text) }), 'make should still allow juice')
  assert.equal(make.items.some(function (x) { return /make (an? |)(orange|apple|banana|grape|strawberry|mango|pineapple|peach|pear|watermelon)s?\b/.test(x.text) }), false)
})

check('main verb batches avoid reported patterns (consolidate/achieve/make fruits/diminish stress-pain)', function () {
  var consolidate = generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'you', verbId:'consolidate', count: 200 })
  assert.ok(consolidate.items.length > 0)
  assert.equal(consolidate.items.some(function (x) { return x.complementId === 'none' }), false)
  assert.ok(consolidate.items.some(function (x) { return /consolidate your work/.test(x.text) }))

  var achieve = generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'you', verbId:'achieve', count: 200 })
  assert.ok(achieve.items.length > 0)
  assert.equal(achieve.items.some(function (x) { return x.timeId }), false)

  var make = generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'you', verbId:'make', count: 400 })
  assert.equal(make.items.some(function (x) { return /make (an? |)(orange|apple|banana|grape|strawberry|mango|pineapple|peach|pear|watermelon)s?\b/.test(x.text) }), false)
  assert.ok(make.items.some(function (x) { return /make juice/.test(x.text) }))

  var diminish = generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'you', verbId:'diminish', count: 200 })
  assert.ok(diminish.items.length > 0)
  assert.equal(diminish.items.some(function (x) { return /diminish (the stress|the pain)\b/.test(x.text) }), false)
  assert.ok(diminish.items.some(function (x) { return /diminish (the noise|the risk|the cost)\b/.test(x.text) }))
})

check('reported invalid patterns are absent from generated go batch (publish/attempt/look_after/try/movie/jump/camp/endeavor/boil/apologize/make mate)', function () {
  var result = generateSentenceBatch({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    subjectId: 'we',
    verbId: 'go',
    count: 6000,
  })
  assert.ok(result.items.length > 0)
  var seenPublish = false, seenAttempt=false, seenLookAfter=false, seenTry=false, seenWatch=false, seenJump=false, seenCamp=false, seenEndeavor=false, seenBoil=false, seenApologize=false, seenMake=false
  for (var i = 0; i < result.items.length; i++) {
    var item = result.items[i]
    if (item.infinitiveVerbId === 'publish') { seenPublish = true; assert.notEqual(item.complementId,'none','publish no obj: '+item.text); assert.equal(item.durationId,'none','publish duration: '+item.text) }
    if (item.infinitiveVerbId === 'attempt') { seenAttempt = true; assert.notEqual(item.complementId,'none','attempt no obj: '+item.text) }
    if (item.infinitiveVerbId === 'look_after') { seenLookAfter = true; assert.equal(/look after ((a|the) child|children)/.test(item.text), true, 'look_after child: '+item.text) }
    if (item.infinitiveVerbId === 'try') { seenTry = true; assert.notEqual(item.complementId,'none','try no obj: '+item.text) }
    if (item.infinitiveVerbId === 'watch') { seenWatch = true; assert.equal(/watch the movie .*once a day/.test(item.text), false, 'watch the movie once a day: '+item.text) }
    if (item.infinitiveVerbId === 'jump') { seenJump = true; assert.equal(/jump for (a week|three days)/.test(item.text), false, 'jump long duration: '+item.text) }
    if (item.infinitiveVerbId === 'camp') { seenCamp = true; assert.equal(/camp for (15 minutes|30 minutes|an hour|a few minutes)/.test(item.text), false, 'camp short duration: '+item.text) }
    if (item.infinitiveVerbId === 'endeavor') { seenEndeavor = true; assert.notEqual(item.complementId,'none','endeavor no obj: '+item.text) }
    if (item.infinitiveVerbId === 'boil') { seenBoil = true; assert.equal(/boil .* for (two hours|three hours|four hours)/.test(item.text), false, 'boil long: '+item.text) }
    if (item.infinitiveVerbId === 'apologize') { seenApologize = true; assert.equal(item.durationId,'none','apologize duration: '+item.text) }
    if (item.infinitiveVerbId === 'make') { seenMake = true; assert.equal(/make mate for (two hours|three hours|four hours)/.test(item.text), false, 'make mate long: '+item.text) }

    assert.equal(/go to publish(?! (an|the) article| articles)/.test(item.text), false, 'publish bare: '+item.text)
    assert.equal(/go to attempt(?! (a|the) task| tasks| to )/.test(item.text), false, 'attempt bare: '+item.text)
    assert.equal(/go to look at the child/.test(item.text), false, 'look at child: '+item.text)
    assert.equal(/go to try(?! (an|the) exercise| exercises| to )/.test(item.text), false, 'try bare: '+item.text)
    assert.equal(/go to endeavor(?! to )/.test(item.text), false, 'endeavor bare: '+item.text)
  }
  assert.ok(seenPublish, 'go batch should include publish')
  assert.ok(seenAttempt, 'go batch should include attempt')
  assert.ok(seenTry, 'go batch should include try')
  assert.ok(seenWatch, 'go batch should include watch')
  assert.ok(seenJump, 'go batch should include jump')
  assert.ok(seenCamp, 'go batch should include camp')
  assert.ok(seenEndeavor, 'go batch should include endeavor')
  assert.ok(seenBoil, 'go batch should include boil')
  assert.ok(seenApologize, 'go batch should include apologize')
  assert.ok(seenMake, 'go batch should include make')

  var lookAfter = generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'we', verbId:'go', infinitiveVerbId:'look_after', count:200 })
  assert.ok(lookAfter.items.some(function (x) { return /look after (the child|a child|children)/.test(x.text) }))
  assert.equal(lookAfter.items.some(function (x) { return /look at the child/.test(x.text) }), false)
  var watch = generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'we', verbId:'watch', count:2000 })
  assert.equal(watch.items.some(function (x) { return /watch the movie .*once a day/.test(x.text) }), false)
  assert.ok(watch.items.some(function (x) { return /watch movies/.test(x.text) }))
})

check('main verb batches avoid reported patterns (publish/attempt/look_after/try/watch/jump/camp/endeavor/boil/apologize/make mate)', function () {
  function run(id){ return generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'we', verbId:id, count:1200 }) }
  var publish = run('publish'); assert.ok(publish.items.length>0); assert.equal(publish.items.some(function(x){return x.complementId==='none'}), false); assert.equal(publish.items.some(function(x){return x.durationId!=='none'}), false)
  var attempt = run('attempt'); assert.ok(attempt.items.length>0); assert.equal(attempt.items.some(function(x){return !x.infinitiveVerbId && x.complementId==='none'}), false)
  var lookAfter = run('look_after'); assert.ok(lookAfter.items.length>0); assert.ok(lookAfter.items.some(function(x){return /look after (a|the) child|look after children/.test(x.text)}))
  var tr = run('try'); assert.ok(tr.items.length>0); assert.equal(tr.items.some(function(x){return !x.infinitiveVerbId && x.complementId==='none'}), false)
  var watch = run('watch'); assert.equal(watch.items.some(function(x){return /watch the movie .*once a day/.test(x.text)}), false)
  var jump = run('jump'); assert.equal(jump.items.some(function(x){return /jump for (a week|three days)/.test(x.text)}), false)
  var camp = run('camp'); assert.equal(camp.items.some(function(x){return /camp for (15 minutes|30 minutes|an hour|a few minutes)/.test(x.text)}), false)
  var endeavor = run('endeavor'); assert.ok(endeavor.items.length>0); assert.equal(endeavor.items.some(function(x){return !x.infinitiveVerbId && x.complementId==='none'}), false)
  var boil = run('boil'); assert.equal(boil.items.some(function(x){return /boil .* for (two hours|three hours|four hours)/.test(x.text)}), false)
  var apologize = run('apologize'); assert.equal(apologize.items.some(function(x){return x.durationId!=='none'}), false)
  var make = generateSentenceBatch({ tenseId:'present_simple', polarity:'affirmative', subjectId:'we', verbId:'make', count:3000 })
  assert.equal(make.items.some(function(x){return /make mate for (two hours|three hours|four hours|six hours|seven hours|eight hours|nine hours|ten hours|several hours)/.test(x.text)}), false)
  var makeState = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'make', timeId:null, timeText:'', complementId:'none', durationId:'none', infinitiveVerbId:null } })
  assert.ok(makeState.availableComplements.some(function(c){ return /^(juice|coffee|tea|mate)$/.test(c.text) }), 'make should still offer drink complements')
})
check('have + uncountable experience keeps preposition phrases and blocks durations/times', function () {
  var result = generateSentenceBatch({ tenseId: 'present_simple', polarity: 'affirmative', subjectId: 'she', verbId: 'have', count: 4000 })
  var experienceItems = result.items.filter(function (x) { return x.complementId && x.complementId.indexOf('experience_uncountable__') === 0 })
  assert.ok(experienceItems.length > 0)
  assert.ok(experienceItems.some(function (x) { return /experience (with|in|as) |experience (teaching|managing|working) /.test(x.text) }))
  assert.equal(experienceItems.some(function (x) { return x.durationId && x.durationId !== 'none' }), false)
  assert.equal(experienceItems.some(function (x) { return x.timeId && x.timeId !== 'none' }), false)
  assert.equal(result.items.some(function (x) { return /an experience (with|in|as|teaching|managing|working)/.test(x.text) }), false)
})
check('negative present simple work batch excludes N-times-per-period frequencies', function () {
  var neg = generateSentenceBatch({ tenseId: 'present_simple', polarity: 'negative', subjectId: 'i', verbId: 'work', count: 4000 })
  var badPattern = /\b(once a day|twice a day|once a week|twice a week|three times a month|one (morning|afternoon|evening|night) every week)\b/
  assert.equal(neg.items.some(function (x) { return badPattern.test(x.text) }), false)
  assert.ok(neg.items.some(function (x) { return /every day/.test(x.text) }))

  var aff = generateSentenceBatch({ tenseId: 'present_simple', polarity: 'affirmative', subjectId: 'i', verbId: 'work', count: 4000 })
  assert.ok(aff.items.some(function (x) { return badPattern.test(x.text) }))
})

console.log('\n' + passed + ' tests passed.')
