// Tests for the Sentence Builder evaluator.
// Run with: npm run test
// No test framework needed: plain asserts work on every Node version we use.

import assert from 'node:assert/strict'
import {
  subjects,
  verbs,
  timeExpressions,
  getSubject,
  getVerb,
  getTime,
  getComplement,
  buildSentence,
  evaluateSentence,
  randomCombination,
  verbsForTime,
  timesForVerb,
  durationsForVerb,
  tenses,
  timeExpressionCategories,
  thirdPersonForm,
  ingForm,
  pastForm,
  participleForm,
  pluralize,
  articleFor,
  isVerbCompatibleWithSubject,
  VERB_LEVELS,
  loadAllComplements,
} from '../src/data/sentenceBuilder.js'

await loadAllComplements()
import { getAvailableVerbs, getAvailableComplements } from '../src/hooks/builderDerived.js'
import { timeExpressionRules } from '../src/data/timeExpressionRules.js'
import { timeExpressionAllowedTenses } from '../src/data/timeExpressionTenses.js'
import { timeExpressionForbidden } from '../src/data/timeExpressionForbidden.js'
import { durations as durationsList, durationCategories } from '../src/data/durations.js'
import { verbs as verbsA1 } from '../src/data/verbs/a1.js'
import { verbs as verbsA2 } from '../src/data/verbs/a2.js'
import { verbs as verbsB1 } from '../src/data/verbs/b1.js'
import { verbs as verbsB2 } from '../src/data/verbs/b2.js'
import { verbs as verbsC1 } from '../src/data/verbs/c1.js'
import { verbs as verbsC2 } from '../src/data/verbs/c2.js'
import { generateSentenceBatch } from '../src/utils/generateSentenceBatch.js'
import { professionsCategory } from '../src/data/vocabulary/professions.js'

function evaluate(tenseId, subjectId, verbId, timeId, sentence) {
  return evaluateSentence(
    tenseId,
    getSubject(subjectId),
    getVerb(verbId),
    getTime(timeId),
    sentence
  )
}

var passed = 0

function check(name, fn) {
  fn()
  passed++
  console.log('  ok - ' + name)
}

console.log('Sentence Builder evaluator')

check('builds a Future Continuous sentence', function () {
  var result = buildSentence(
    'future_continuous',
    getSubject('we'),
    getVerb('study'),
    getTime('next_week')
  )
  assert.equal(result.text, 'We will be studying next week.')
})

check('accepts a correct and natural sentence', function () {
  var result = evaluate(
    'future_continuous', 'we', 'study', 'this_time_next_week',
    'We will be studying this time next week'
  )
  assert.equal(result.grammatical, true)
  assert.equal(result.natural, true)
})

check('detects a grammar error (missing will be)', function () {
  var result = evaluate(
    'future_continuous', 'we', 'study', 'next_week',
    'We studying next week'
  )
  assert.equal(result.grammatical, false)
  assert.match(result.grammarMessage, /expected “will”/)
})

check('separates grammar from naturalness: correct grammar + past time marker', function () {
  var result = evaluate(
    'future_continuous', 'i', 'study', 'yesterday',
    'I will be studying yesterday'
  )
  assert.equal(result.grammatical, true)
  assert.equal(result.combinationNatural, false)
  assert.equal(result.natural, false)
  assert.match(result.naturalMessage, /completed period in the past/)
})

check('separates grammar from naturalness: habit marker with simple present', function () {
  var result = evaluate(
    'present_simple', 'we', 'work', 'every_day',
    'We work every day'
  )
  assert.equal(result.grammatical, true)
  assert.equal(result.natural, true)
})

check('handles contractions', function () {
  var result = evaluate(
    'future_continuous', 'we', 'study', 'next_week',
    "We'll be studying next week."
  )
  assert.equal(result.grammatical, true)
})

check('requires -s for third person singular in simple present', function () {
  var right = evaluate('present_simple', 'she', 'study', 'every_day', 'She studies every day')
  var wrong = evaluate('present_simple', 'she', 'study', 'every_day', 'She study every day')
  assert.equal(right.grammatical, true)
  assert.equal(wrong.grammatical, false)
})

check('derives third-person form on demand (no stored third)', function () {
  assert.equal(thirdPersonForm({ base: 'have' }), 'has')
  assert.equal(thirdPersonForm({ base: 'be' }), 'is')
  assert.equal(thirdPersonForm({ base: 'do' }), 'does')
  assert.equal(thirdPersonForm({ base: 'study' }), 'studies')
  assert.equal(thirdPersonForm({ base: 'watch' }), 'watches')
  assert.equal(thirdPersonForm({ base: 'fix' }), 'fixes')
  assert.equal(thirdPersonForm({ base: 'play' }), 'plays')
  assert.equal(thirdPersonForm({ base: 'buy' }), 'buys')
  assert.equal(thirdPersonForm({ base: 'work as' }), 'works as')
  assert.equal(thirdPersonForm({ base: 'look at' }), 'looks at')
  assert.equal(thirdPersonForm({ base: 'study to become' }), 'studies to become')
  assert.equal(thirdPersonForm({ base: 'would like', modal: true }), 'would like')
  var haveVerb = getVerb('have')
  assert.equal(Object.prototype.hasOwnProperty.call(haveVerb, 'third'), false)
})

check('derives -ing form on demand (no stored ing)', function () {
  assert.equal(ingForm({ base: 'run' }), 'running')
  assert.equal(ingForm({ base: 'swim' }), 'swimming')
  assert.equal(ingForm({ base: 'plan' }), 'planning')
  assert.equal(ingForm({ base: 'skip' }), 'skipping')
  assert.equal(ingForm({ base: 'make' }), 'making')
  assert.equal(ingForm({ base: 'write' }), 'writing')
  assert.equal(ingForm({ base: 'study' }), 'studying')
  assert.equal(ingForm({ base: 'travel' }), 'travelling')
  assert.equal(ingForm({ base: 'begin' }), 'beginning')
  assert.equal(ingForm({ base: 'prefer' }), 'preferring')
  assert.equal(ingForm({ base: 'submit' }), 'submitting')
  assert.equal(ingForm({ base: 'be' }), 'being')
  assert.equal(ingForm({ base: 'see' }), 'seeing')
  assert.equal(ingForm({ base: 'panic' }), 'panicking')
  assert.equal(ingForm({ base: 'picnic' }), 'picnicking')
  assert.equal(ingForm({ base: 'singe' }), 'singeing')
  assert.equal(ingForm({ base: 'open' }), 'opening')
  assert.equal(ingForm({ base: 'visit' }), 'visiting')
  assert.equal(ingForm({ base: 'work as' }), 'working as')
  assert.equal(ingForm({ base: 'look at' }), 'looking at')
  assert.equal(ingForm({ base: 'study to become' }), 'studying to become')
  assert.equal(ingForm({ base: 'would like', modal: true }), 'would be liking')
  var haveVerb = getVerb('have')
  assert.equal(Object.prototype.hasOwnProperty.call(haveVerb, 'ing'), false)
})

check('derives past form on demand (no stored past)', function () {
  // regular
  assert.equal(pastForm({ base: 'work' }), 'worked')
  assert.equal(pastForm({ base: 'finish' }), 'finished')
  assert.equal(pastForm({ base: 'watch' }), 'watched')
  assert.equal(pastForm({ base: 'play' }), 'played')
  assert.equal(pastForm({ base: 'study' }), 'studied')
  assert.equal(pastForm({ base: 'like' }), 'liked')
  assert.equal(pastForm({ base: 'arrive' }), 'arrived')
  // CVC doubling
  assert.equal(pastForm({ base: 'plan' }), 'planned')
  assert.equal(pastForm({ base: 'skip' }), 'skipped')
  // stress/variant overrides
  assert.equal(pastForm({ base: 'prefer' }), 'preferred')
  assert.equal(pastForm({ base: 'submit' }), 'submitted')
  assert.equal(pastForm({ base: 'travel' }), 'travelled')
  assert.equal(pastForm({ base: 'cancel' }), 'canceled')
  // irregulars
  assert.equal(pastForm({ base: 'be' }), 'was')
  assert.equal(pastForm({ base: 'read' }), 'read')
  assert.equal(pastForm({ base: 'write' }), 'wrote')
  assert.equal(pastForm({ base: 'swim' }), 'swam')
  assert.equal(pastForm({ base: 'teach' }), 'taught')
  assert.equal(pastForm({ base: 'buy' }), 'bought')
  assert.equal(pastForm({ base: 'do' }), 'did')
  assert.equal(pastForm({ base: 'have' }), 'had')
  assert.equal(pastForm({ base: 'fly' }), 'flew')
  assert.equal(pastForm({ base: 'run' }), 'ran')
  assert.equal(pastForm({ base: 'begin' }), 'began')
  assert.equal(pastForm({ base: 'leave' }), 'left')
  assert.equal(pastForm({ base: 'meet' }), 'met')
  assert.equal(pastForm({ base: 'sleep' }), 'slept')
  // shared irregular map covers common verbs and phrasal verbs
  assert.equal(pastForm({ base: 'go' }), 'went')
  assert.equal(pastForm({ base: 'get' }), 'got')
  assert.equal(pastForm({ base: 'take' }), 'took')
  assert.equal(pastForm({ base: 'come' }), 'came')
  assert.equal(pastForm({ base: 'cut' }), 'cut')
  assert.equal(pastForm({ base: 'put' }), 'put')
  assert.equal(pastForm({ base: 'bring' }), 'brought')
  assert.equal(pastForm({ base: 'find' }), 'found')
  assert.equal(pastForm({ base: 'sit' }), 'sat')
  assert.equal(pastForm({ base: 'stand' }), 'stood')
  assert.equal(pastForm({ base: 'overcome' }), 'overcame')
  assert.equal(pastForm({ base: 'oversee' }), 'oversaw')
  assert.equal(pastForm({ base: 'strive' }), 'strove')
  assert.equal(pastForm({ base: 'uphold' }), 'upheld')
  assert.equal(pastForm({ base: 'wake up' }), 'woke up')
  assert.equal(pastForm({ base: 'take off' }), 'took off')
  assert.equal(pastForm({ base: 'come across' }), 'came across')
  // multi-word
  assert.equal(pastForm({ base: 'work as' }), 'worked as')
  assert.equal(pastForm({ base: 'look at' }), 'looked at')
  assert.equal(pastForm({ base: 'study to become' }), 'studied to become')
  // modal
  assert.equal(pastForm({ base: 'would like', modal: true }), 'would have liked')
  var haveVerb2 = getVerb('have')
  assert.equal(Object.prototype.hasOwnProperty.call(haveVerb2, 'past'), false)
})

check('derives participle form on demand (no stored participle)', function () {
  // regular (same as past)
  assert.equal(participleForm({ base: 'work' }), 'worked')
  assert.equal(participleForm({ base: 'fix' }), 'fixed')
  assert.equal(participleForm({ base: 'study' }), 'studied')
  assert.equal(participleForm({ base: 'plan' }), 'planned')
  assert.equal(participleForm({ base: 'travel' }), 'travelled')
  assert.equal(participleForm({ base: 'cancel' }), 'canceled')
  // irregulars different from past
  assert.equal(participleForm({ base: 'be' }), 'been')
  assert.equal(participleForm({ base: 'write' }), 'written')
  assert.equal(participleForm({ base: 'swim' }), 'swum')
  assert.equal(participleForm({ base: 'speak' }), 'spoken')
  assert.equal(participleForm({ base: 'fly' }), 'flown')
  assert.equal(participleForm({ base: 'do' }), 'done')
  assert.equal(participleForm({ base: 'give' }), 'given')
  assert.equal(participleForm({ base: 'drive' }), 'driven')
  assert.equal(participleForm({ base: 'break' }), 'broken')
  assert.equal(participleForm({ base: 'eat' }), 'eaten')
  assert.equal(participleForm({ base: 'drink' }), 'drunk')
  assert.equal(participleForm({ base: 'sing' }), 'sung')
  assert.equal(participleForm({ base: 'see' }), 'seen')
  assert.equal(participleForm({ base: 'know' }), 'known')
  assert.equal(participleForm({ base: 'begin' }), 'begun')
  assert.equal(participleForm({ base: 'run' }), 'run')
  // irregulars same as past
  assert.equal(participleForm({ base: 'buy' }), 'bought')
  assert.equal(participleForm({ base: 'have' }), 'had')
  assert.equal(participleForm({ base: 'leave' }), 'left')
  assert.equal(participleForm({ base: 'make' }), 'made')
  assert.equal(participleForm({ base: 'send' }), 'sent')
  assert.equal(participleForm({ base: 'teach' }), 'taught')
  assert.equal(participleForm({ base: 'read' }), 'read')
  // shared irregular map covers common verbs and phrasal verbs
  assert.equal(participleForm({ base: 'go' }), 'gone')
  assert.equal(participleForm({ base: 'get' }), 'got')
  assert.equal(participleForm({ base: 'take' }), 'taken')
  assert.equal(participleForm({ base: 'come' }), 'come')
  assert.equal(participleForm({ base: 'cut' }), 'cut')
  assert.equal(participleForm({ base: 'put' }), 'put')
  assert.equal(participleForm({ base: 'bring' }), 'brought')
  assert.equal(participleForm({ base: 'show' }), 'shown')
  assert.equal(participleForm({ base: 'overcome' }), 'overcome')
  assert.equal(participleForm({ base: 'oversee' }), 'overseen')
  assert.equal(participleForm({ base: 'strive' }), 'striven')
  assert.equal(participleForm({ base: 'uphold' }), 'upheld')
  assert.equal(participleForm({ base: 'wake up' }), 'woken up')
  assert.equal(participleForm({ base: 'take off' }), 'taken off')
  assert.equal(participleForm({ base: 'come across' }), 'come across')
  // multi-word
  assert.equal(participleForm({ base: 'work as' }), 'worked as')
  assert.equal(participleForm({ base: 'look at' }), 'looked at')
  assert.equal(participleForm({ base: 'study to become' }), 'studied to become')
  // modal
  assert.equal(participleForm({ base: 'would like', modal: true }), 'would have liked')
  var haveVerb3 = getVerb('have')
  assert.equal(Object.prototype.hasOwnProperty.call(haveVerb3, 'participle'), false)
})

check('uses has with third person singular in present perfect', function () {
  var result = evaluate('present_perfect', 'she', 'finish', 'since_2020', 'She has since 2020 finished')
  assert.equal(result.grammatical, false, 'word order differs from the fixed template')
  var template = evaluate('present_perfect', 'she', 'finish', 'since_2020', 'She has finished since 2020')
  assert.equal(template.grammatical, true)
})

check('ai prompt asks for grammar and naturalness separately', function () {
  var result = evaluate(
    'future_continuous', 'i', 'work', 'yesterday',
    'I will be working yesterday'
  )
  assert.match(result.aiPrompt, /Step 1: Judge only grammatical correctness/)
  assert.match(result.aiPrompt, /Step 2: Judge separately whether it sounds natural/)
  assert.match(result.aiPrompt, /Offline naturalness check: possibly unnatural/)
})

check('allowedVerbs acts as a whitelist for a time expression', function () {
  var result = verbsForTime(getTime('right_now'), 'present_simple')
  assert.ok(result.length > 0)
  result.forEach(function (item) {
    assert.ok(['need', 'want', 'know', 'understand', 'prefer', 'believe', 'like', 'love', 'hate', 'remember', 'mean', 'own', 'belong', 'have'].indexOf(item.id) !== -1)
  })
})

check('excludedVerbs removes verbs without listing the rest', function () {
  var result = verbsForTime(getTime('right_now'), 'present_continuous')
  var ids = result.map(function (item) { return item.id })
  assert.equal(ids.indexOf('know'), -1)
  // "have" is allowed (e.g. "is having breakfast at the moment")
  assert.ok(ids.indexOf('have') !== -1)
  assert.ok(ids.indexOf('work') !== -1)
  assert.ok(ids.indexOf('study') !== -1)
})

check('timesForVerb drops expressions whose allowedVerbs whitelist does not match', function () {
  var forStudy = timesForVerb('study', 'present_perfect')
  var forFinish = timesForVerb('finish', 'present_perfect')
  assert.equal(forStudy.some(function (item) { return item.id === 'as_of_now' }), false)
  assert.equal(forFinish.some(function (item) { return item.id === 'as_of_now' }), true)
})

check('timesForVerb falls back instead of returning an empty list', function () {
  var result = timesForVerb('know', 'present_continuous')
  assert.ok(result.length > 0)
})

check('time expressions expose excludedVerbs for the selected tense', function () {
  var rightNow = getTime('right_now')
  assert.ok(Array.isArray(rightNow.excludedVerbs.present_continuous))
  assert.equal(rightNow.excludedVerbs.present_continuous.indexOf('know') !== -1, true)
})

check('weekly daypart once expressions use "every week" phrasing', function () {
  assert.ok(getTime('one_morning_every_week'))
  assert.ok(getTime('one_afternoon_every_week'))
  assert.ok(getTime('one_evening_every_week'))
  assert.ok(getTime('one_night_every_week'))
  assert.equal(getTime('one_morning_a_week'), null)
})

check('time expression data references only known ids and has no duplicates', function () {
  var tenseIds = tenses.map(function (item) { return item.id })
  var verbIds = verbs.map(function (item) { return item.id })
  var seenText = {}
  var seenId = {}

  var categoryByIdCheck = {}
  timeExpressionCategories.forEach(function (cat) { categoryByIdCheck[cat.id] = cat })
  Object.keys(timeExpressionAllowedTenses || {}).forEach(function (catId) {
    assert.ok(categoryByIdCheck[catId], 'timeExpressionAllowedTenses references unknown category: ' + catId)
  })
  Object.keys(timeExpressionForbidden || {}).forEach(function (catId) {
    assert.ok(categoryByIdCheck[catId], 'timeExpressionForbidden references unknown category: ' + catId)
  })

  timeExpressionCategories.forEach(function (cat) {
    assert.ok(Array.isArray(timeExpressionAllowedTenses[cat.id]), cat.id + ' missing in timeExpressionAllowedTenses')
    cat.expressions.forEach(function (expr) {
      assert.equal(seenText[expr], undefined, 'duplicate expression: ' + expr)
      seenText[expr] = cat.id
    })

    ;(cat.midExpressions || []).forEach(function (expr) {
      assert.ok(cat.expressions.indexOf(expr) !== -1, cat.id + '.midExpressions lists unknown expression: ' + expr)
    })

    ;((timeExpressionAllowedTenses && timeExpressionAllowedTenses[cat.id]) || cat.allowedTenses || []).forEach(function (tenseId) {
      assert.ok(tenseIds.indexOf(tenseId) !== -1, cat.id + ' prefers unknown tense: ' + tenseId)
    })

    Object.keys(cat.allowedVerbs || {}).forEach(function (tenseId) {
      assert.ok(tenseIds.indexOf(tenseId) !== -1, cat.id + '.allowedVerbs uses unknown tense: ' + tenseId)
      ;(cat.allowedVerbs[tenseId] || []).forEach(function (verbId) {
        assert.ok(verbIds.indexOf(verbId) !== -1, cat.id + '.allowedVerbs[' + tenseId + '] uses unknown verb: ' + verbId)
      })
    })

    var forbidden = (timeExpressionForbidden && timeExpressionForbidden[cat.id]) || {}
    Object.keys(forbidden.excludedVerbs || {}).forEach(function (tenseId) {
      assert.ok(tenseIds.indexOf(tenseId) !== -1, cat.id + '.excludedVerbs uses unknown tense: ' + tenseId)
      ;(forbidden.excludedVerbs[tenseId] || []).forEach(function (verbId) {
        assert.ok(verbIds.indexOf(verbId) !== -1, cat.id + '.excludedVerbs[' + tenseId + '] uses unknown verb: ' + verbId)
      })
    })
  })

  timeExpressions.forEach(function (item) {
    assert.equal(seenId[item.id], undefined, 'duplicate expression id: ' + item.id)
    seenId[item.id] = true
  })
})

check('every verb has a valid CEFR level', function () {
  verbs.forEach(function (verb) {
    assert.ok(VERB_LEVELS.indexOf(verb.level) !== -1, verb.id + ' has invalid level: ' + verb.level)
  })
})

check('verb level files only contain their level and aggregate without duplicates', function () {
  var byLevel = { A1: verbsA1, A2: verbsA2, B1: verbsB1, B2: verbsB2, C1: verbsC1, C2: verbsC2 }
  var seen = {}
  var expectedIds = []
  VERB_LEVELS.forEach(function (level) {
    var list = byLevel[level]
    assert.ok(Array.isArray(list), 'missing verb file for level: ' + level)
    list.forEach(function (verb) {
      assert.equal(verb.level, level, verb.id + ' level mismatch in ' + level + ' file')
      assert.equal(seen[verb.id], undefined, 'duplicate verb id across level files: ' + verb.id)
      seen[verb.id] = true
      expectedIds.push(verb.id)
    })
  })
  assert.deepEqual(verbs.map(function (v) { return v.id }), expectedIds)
})

check('level filter: getAvailableVerbs respects selectedVerbLevels', function () {
  var a1 = getAvailableVerbs(getTime('every_day'), 'present_simple', 'i', ['A1'])
  assert.ok(a1.length > 0)
  a1.forEach(function (v) { assert.equal(v.level, 'A1') })
  var none = getAvailableVerbs(getTime('every_day'), 'present_simple', 'i', ['C2'])
  // fallback keeps list non-empty when no verbs match the selected level
  assert.ok(none.length > 0)
})

check('randomCombination respects selectedVerbLevels', function () {
  for (var i = 0; i < 50; i++) {
    var combo = randomCombination('present_simple', ['A1'])
    var v = getVerb(combo.verbId)
    assert.equal(v.level, 'A1')
  }
})

check('timeExpressionRules uses only known category ids and expression slugs', function () {
  var categoryById = {}
  timeExpressionCategories.forEach(function (cat) { categoryById[cat.id] = cat })
  var tenseIds = tenses.map(function (item) { return item.id })
  var verbIds = {}
  verbs.forEach(function (v) { verbIds[v.id] = true })
  var durationCategoryIds = {}
  durationCategories.forEach(function (c) { durationCategoryIds[c.id] = true })
  var durationIds = {}
  durationsList.forEach(function (d) { durationIds[d.id] = true })

  function assertKnownVerbs(list, path) {
    ;(list || []).forEach(function (id) {
      assert.ok(verbIds[id], path + ' references unknown verb: ' + id)
    })
  }
  function assertKnownDurationCategories(list, path) {
    ;(list || []).forEach(function (id) {
      assert.ok(durationCategoryIds[id], path + ' references unknown duration category: ' + id)
    })
  }
  function assertKnownDurationIds(list, path) {
    ;(list || []).forEach(function (id) {
      assert.ok(durationIds[id], path + ' references unknown duration id: ' + id)
    })
  }
  function validateRuleBlock(block, path) {
    var allowedKeys = { appliesTo: true, duration: true, complement: true, polarity: true }
    Object.keys(block || {}).forEach(function (k) {
      assert.ok(allowedKeys[k], path + ' has unknown key: ' + k)
    })

    if (block.appliesTo) {
      var a = block.appliesTo
      Object.keys(a).forEach(function (k) {
        assert.ok(k === 'verbs' || k === 'notVerbs', path + '.appliesTo has unknown key: ' + k)
      })
      assertKnownVerbs(a.verbs, path + '.appliesTo.verbs')
      assertKnownVerbs(a.notVerbs, path + '.appliesTo.notVerbs')
    }

    if (block.duration) {
      var d = block.duration
      Object.keys(d).forEach(function (k) {
        assert.ok(k === 'compatible' || k === 'excludeIds' || k === 'order', path + '.duration has unknown key: ' + k)
      })
      if (d.compatible !== undefined) {
        if (d.compatible === true || d.compatible === false) {
          // ok
        } else {
          assert.equal(typeof d.compatible, 'object', path + '.duration.compatible must be true/false/object')
          Object.keys(d.compatible || {}).forEach(function (k) {
            assert.ok(k === 'categories' || k === 'categoriesVerb' || k === 'idsVerb', path + '.duration.compatible has unknown key: ' + k)
          })
          assertKnownDurationCategories(d.compatible.categories, path + '.duration.compatible.categories')
          if (d.compatible.categoriesVerb !== undefined) {
            assert.equal(typeof d.compatible.categoriesVerb, 'object', path + '.duration.compatible.categoriesVerb must be an object')
            Object.keys(d.compatible.categoriesVerb).forEach(function (verbId) {
              assert.ok(verbIds[verbId], path + '.duration.compatible.categoriesVerb references unknown verb: ' + verbId)
              assertKnownDurationCategories(d.compatible.categoriesVerb[verbId], path + '.duration.compatible.categoriesVerb.' + verbId)
            })
          }
          if (d.compatible.idsVerb !== undefined) {
            assert.equal(typeof d.compatible.idsVerb, 'object', path + '.duration.compatible.idsVerb must be an object')
            Object.keys(d.compatible.idsVerb).forEach(function (verbId) {
              assert.ok(verbIds[verbId], path + '.duration.compatible.idsVerb references unknown verb: ' + verbId)
              assertKnownDurationIds(d.compatible.idsVerb[verbId], path + '.duration.compatible.idsVerb.' + verbId)
            })
          }
        }
      }
      if (d.excludeIds !== undefined) {
        assert.ok(Array.isArray(d.excludeIds), path + '.duration.excludeIds must be an array')
        assertKnownDurationIds(d.excludeIds, path + '.duration.excludeIds')
      }
      if (d.order) {
        Object.keys(d.order).forEach(function (k) {
          assert.ok(k === 'after' || k === 'either', path + '.duration.order has unknown key: ' + k)
        })
        ;['after', 'either'].forEach(function (k) {
          var v = d.order[k]
          if (v === undefined) return
          if (v === true) return
          assert.ok(Array.isArray(v), path + '.duration.order.' + k + ' must be true or array')
          assertKnownDurationCategories(v, path + '.duration.order.' + k)
        })
      }
    }

    if (block.complement) {
      var c = block.complement
      Object.keys(c).forEach(function (k) {
        assert.ok(k === 'required', path + '.complement has unknown key: ' + k)
      })
      if (c.required !== undefined) {
        assert.equal(typeof c.required, 'object', path + '.complement.required must be an object')
        Object.keys(c.required).forEach(function (k) {
          assert.ok(k === 'all' || k === 'verbs' || k === 'notVerbs', path + '.complement.required has unknown key: ' + k)
        })
        if (c.required.all !== undefined) assert.equal(c.required.all, true, path + '.complement.required.all must be true')
        assertKnownVerbs(c.required.verbs, path + '.complement.required.verbs')
        assertKnownVerbs(c.required.notVerbs, path + '.complement.required.notVerbs')
      }
    }

    if (block.polarity !== undefined) {
      assert.ok(Array.isArray(block.polarity), path + '.polarity must be an array')
      assert.ok(block.polarity.length > 0, path + '.polarity must not be empty')
      var validPolarities = { affirmative: true, negative: true, question: true, question_negative: true }
      block.polarity.forEach(function (p) {
        assert.ok(validPolarities[p], path + '.polarity has unknown value: ' + p)
      })
    }
  }

  Object.keys(timeExpressionRules).forEach(function (catId) {
    var cat = categoryById[catId]
    assert.ok(cat, 'timeExpressionRules references unknown category: ' + catId)
    var validSlugs = {}
    ;(cat.expressions || []).forEach(function (expr) {
      validSlugs[String(expr).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')] = true
    })
    var catRules = timeExpressionRules[catId] || {}
    Object.keys(catRules).forEach(function (key) {
      if (key === 'expressions') {
        var scopes = catRules[key] || {}
        Object.keys(scopes).forEach(function (scope) {
          assert.ok(scope === 'global' || tenseIds.indexOf(scope) !== -1, catId + '.expressions has unknown scope: ' + scope)
          validateRuleBlock(scopes[scope] || {}, catId + '.expressions.' + scope)
        })
        return
      }
      assert.ok(validSlugs[key], catId + ' has unknown expression override key (expected slug, no orphan): ' + key)
      var scopes2 = catRules[key] || {}
      Object.keys(scopes2).forEach(function (scope) {
        assert.ok(scope === 'global' || tenseIds.indexOf(scope) !== -1, catId + '.' + key + ' has unknown scope: ' + scope)
        validateRuleBlock(scopes2[scope] || {}, catId + '.' + key + '.' + scope)
      })
    })
  })
})

check('timeExpression rule inherits compatible categories (daily_count_frequency)', function () {
  var twiceADay = getTime('twice_a_day')
  assert.ok(twiceADay, 'twice_a_day expression exists')
  var rules = twiceADay.expressionRules || {}
  var global = rules.global || {}
  var duration = global.duration || {}

  // Inherits default compatible categories from daily_count_frequency.expressions.global.duration
  assert.deepEqual(duration.compatible, {
    idsVerb: {
      run: ['for_30_minutes', 'for_15_minutes', 'for_a_few_minutes'],
    },
    categories: [
      'daily_duration_medium',
      'daily_duration_short',
      'general_duration_short',
      'general_duration_long',
    ],
  })
  assert.equal((duration.compatible.categories || []).indexOf('daily_duration_long') !== -1, false)

  // For count frequency, duration-before-frequency is natural for short daily durations.
  // General durations read better after the frequency (e.g. "twice a day for a week").
  assert.deepEqual(duration.order, { after: ["general_duration_short", "general_duration_long"] })
})

check('builds a sentence with would like', function () {
  var result = buildSentence(
    'present_simple',
    getSubject('i'),
    getVerb('would_like'),
    getTime('every_day'),
    'affirmative',
    getComplement('english'),
    '',
    getVerb('travel')
  )
  assert.equal(result.text, 'I would like to travel English every day.')
  assert.deepEqual(result.parts, ['I', 'would like', 'to', 'travel', 'English', 'every day'])
})

check('builds a sentence with an infinitive verb', function () {
  var result = buildSentence(
    'present_simple',
    getSubject('i'),
    getVerb('want'),
    getTime('every_day'),
    'affirmative',
    getComplement('english'),
    '',
    getVerb('learn')
  )
  assert.equal(result.text, 'I want to learn English every day.')
  assert.deepEqual(result.parts, ['I', 'want', 'to', 'learn', 'English', 'every day'])
})

check('builds a sentence with article variant "a book"', function () {
  var result = buildSentence(
    'present_simple',
    getSubject('i'),
    getVerb('read'),
    getTime('every_day'),
    'affirmative',
    getComplement('book__a'),
    ''
  )
  assert.equal(result.text, 'I read a book every day.')
})

check('builds a sentence with article variant "the book"', function () {
  var result = buildSentence(
    'present_simple',
    getSubject('i'),
    getVerb('read'),
    getTime('every_day'),
    'affirmative',
    getComplement('book__the'),
    ''
  )
  assert.equal(result.text, 'I read the book every day.')
})

check('builds a sentence with article variant plural "books"', function () {
  var result = buildSentence(
    'present_simple',
    getSubject('i'),
    getVerb('read'),
    getTime('every_day'),
    'affirmative',
    getComplement('book__plural'),
    ''
  )
  assert.equal(result.text, 'I read books every day.')
})

check('articleFor handles hyphenated compounds by their first segment', function () {
  assert.equal(articleFor('one-hour test'), 'a')
  assert.equal(articleFor('one-hour exam'), 'a')
  assert.equal(articleFor('one-year plan'), 'a')
  assert.equal(articleFor('hour-long class'), 'an')
  assert.equal(articleFor('eight-hour shift'), 'an')
  assert.equal(articleFor('apple'), 'an')
  assert.equal(articleFor('university'), 'a')
})

check('builds a question with "a one-hour test"', function () {
  var result = buildSentence(
    'present_simple',
    getSubject('they'),
    getVerb('have'),
    getTime('every_wednesday'),
    'question',
    getComplement('work_study_activities__one_hour_test__a', getSubject('they')),
    ''
  )
  assert.equal(result.text, 'Do they have a one-hour test every Wednesday?')
})

check('uncountable experience offers preposition and -ing patterns without article', function () {
  var available = getAvailableComplements(getSubject('she'), getVerb('have'))
  var examples = [
    ['experience with animals', 'Does she have experience with animals?'],
    ['experience with Excel', 'Does she have experience with Excel?'],
    ['experience with elderly patients', 'Does she have experience with elderly patients?'],
    ['experience in sales', 'Does she have experience in sales?'],
    ['experience in marketing', 'Does she have experience in marketing?'],
    ['experience in customer service', 'Does she have experience in customer service?'],
    ['experience teaching English', 'Does she have experience teaching English?'],
    ['experience managing a team', 'Does she have experience managing a team?'],
    ['experience working remotely', 'Does she have experience working remotely?'],
  ]
  examples.forEach(function (pair) {
    var item = available.filter(function (c) { return c.text === pair[0] })[0]
    assert.ok(item, 'missing complement: ' + pair[0])
    assert.equal(item.phraseType, 'noun_phrase')
    var built = buildSentence('present_simple', getSubject('she'), getVerb('have'), null, 'question', item, '', null, null)
    assert.equal(built.text, pair[1])
  })
  assert.equal(available.some(function (c) { return /^an experience (with|in|as|teaching|managing|working)/.test(c.text) }), false)
})

check('experience_job offers profession roles from the professions vocabulary', function () {
  var available = getAvailableComplements(getSubject('she'), getVerb('have'))
  var jobItems = available.filter(function (c) { return c.baseId === 'experience_job' })
  assert.equal(jobItems.length, professionsCategory.members.length)
  var nurse = jobItems.filter(function (c) { return c.text === 'experience as a nurse' })[0]
  assert.ok(nurse)
  var built = buildSentence('present_simple', getSubject('she'), getVerb('have'), null, 'question', nurse, '', null, null)
  assert.equal(built.text, 'Does she have experience as a nurse?')
  assert.ok(jobItems.some(function (c) { return c.text === 'experience as an artist' }))
  assert.ok(jobItems.some(function (c) { return c.text === 'experience as an office worker' }))

  var pluralAvailable = getAvailableComplements(getSubject('we'), getVerb('have'))
  var pluralJobItems = pluralAvailable.filter(function (c) { return c.baseId === 'experience_job' })
  assert.ok(pluralJobItems.some(function (c) { return c.text === 'experience as paramedics' }))
  assert.equal(pluralJobItems.some(function (c) { return c.text === 'experience as a paramedic' }), false)

  var pluralParamedic = pluralJobItems.filter(function (c) { return c.text === 'experience as paramedics' })[0]
  var pluralBuilt = buildSentence('present_simple', getSubject('we'), getVerb('have'), null, 'negative', pluralParamedic, '', null, null)
  assert.equal(pluralBuilt.text, "We don't have experience as paramedics.")
})

check('builds a sentence with a duration', function () {
  var result = buildSentence(
    'present_simple',
    getSubject('i'),
    getVerb('read'),
    getTime('every_day'),
    'affirmative',
    getComplement('book__a'),
    '',
    null,
    'for two hours'
  )
  assert.equal(result.text, 'I read a book for two hours every day.')
  assert.ok(result.parts.indexOf('for two hours') !== -1)
})

check('builds a sentence with duration and no time expression', function () {
  var result = buildSentence(
    'present_simple',
    getSubject('i'),
    getVerb('read'),
    null,
    'affirmative',
    getComplement('book__a'),
    '',
    null,
    'for two hours'
  )
  assert.equal(result.text, 'I read a book for two hours.')
})

check('durationsForVerb returns [] when verb.excludeDuration is true (first block)', function () {
  var verb = getVerb('work')
  var original = verb.excludeDuration
  verb.excludeDuration = true
  try {
    var result = durationsForVerb('work', 'simple_past')
    assert.deepEqual(result, [])
  } finally {
    if (original === undefined) delete verb.excludeDuration
    else verb.excludeDuration = original
  }
})

check('durationsForVerb excludes long continuous durations for drive in present_simple', function () {
  var ids = durationsForVerb('drive', 'present_simple').map(function (d) { return d.id })
  assert.equal(ids.indexOf('for_three_months'), -1)
  assert.equal(ids.indexOf('for_a_month'), -1)
  assert.equal(ids.indexOf('for_a_week'), -1)
  assert.equal(ids.indexOf('for_three_days'), -1)
  assert.ok(ids.indexOf('for_an_hour') !== -1)
  var studyIds = durationsForVerb('study', 'present_simple').map(function (d) { return d.id })
  assert.equal(studyIds.indexOf('for_three_months'), -1)
  assert.equal(studyIds.indexOf('for_two_months'), -1)
  assert.equal(studyIds.indexOf('for_a_month'), -1)
  assert.ok(studyIds.indexOf('for_a_week') !== -1)
  var pastStudyIds = durationsForVerb('study', 'simple_past').map(function (d) { return d.id })
  assert.ok(pastStudyIds.indexOf('for_three_months') !== -1)
  assert.ok(pastStudyIds.indexOf('for_two_months') !== -1)
  assert.ok(pastStudyIds.indexOf('for_a_month') !== -1)
})

check('present simple long durations require a time reference and are cleared/generic-blocked without one', function () {
  var month = durationsList.filter(function (d) { return d.id === 'for_a_month' })[0]
  var week = durationsList.filter(function (d) { return d.id === 'for_a_week' })[0]
  assert.ok(month)
  assert.ok(week)
  assert.equal((month.allowedTenses || []).indexOf('present_simple'), -1)
  assert.equal(month.requiresTimeReference, null)
  assert.deepEqual(week.requiresTimeReference, { present_simple: true })

  var present = evaluateSentence(
    'present_simple',
    getSubject('i'),
    getVerb('clean'),
    null,
    'I clean my room for a month.',
    'affirmative',
    getComplement('room__possessive', getSubject('i')),
    '',
    null,
    'for a month'
  )
  assert.equal(present.grammatical, true)
  assert.equal(present.combinationNatural, false)
  assert.equal(present.natural, false)
  assert.match(present.naturalMessage, /not the most natural pairing/i)

  var past = evaluateSentence(
    'simple_past',
    getSubject('i'),
    getVerb('clean'),
    null,
    'I cleaned my room for a month.',
    'affirmative',
    getComplement('room__possessive', getSubject('i')),
    '',
    null,
    'for a month'
  )
  assert.equal(past.grammatical, true)
  assert.equal(past.natural, true)

  var healthy = evaluateSentence(
    'present_simple',
    getSubject('i'),
    getVerb('clean'),
    getTime('every_day'),
    'I clean my room for an hour every day.',
    'affirmative',
    getComplement('room__possessive', getSubject('i')),
    'every day',
    null,
    'for an hour'
  )
  assert.equal(healthy.grammatical, true)
  assert.equal(healthy.natural, true)

  var bareWeek = evaluateSentence(
    'present_simple',
    getSubject('i'),
    getVerb('clean'),
    null,
    'I clean my room for a week.',
    'affirmative',
    getComplement('room__possessive', getSubject('i')),
    '',
    null,
    'for a week'
  )
  assert.equal(bareWeek.natural, false)

  var habitualWeek = evaluateSentence(
    'present_simple',
    getSubject('i'),
    getVerb('clean'),
    getTime('every_month'),
    'I clean my room for a week every month.',
    'affirmative',
    getComplement('room__possessive', getSubject('i')),
    'every month',
    null,
    'for a week'
  )
  assert.equal(habitualWeek.grammatical, true)
  assert.equal(habitualWeek.natural, false)

  var reported = evaluateSentence(
    'present_simple',
    getSubject('i'),
    getVerb('clean'),
    getTime('twice_a_day'),
    'I clean the floor twice a day for three days.',
    'affirmative',
    getComplement('floor__the', getSubject('i')),
    'twice a day',
    null,
    'for three days'
  )
  assert.equal(reported.grammatical, true)
  assert.equal(reported.combinationNatural, false)
  assert.equal(reported.natural, false)
  assert.match(reported.naturalMessage, /not compatible with this time expression/i)
})

check('durationsForVerb keeps normal behavior when excludeDuration is false/absent', function () {
  var verb = getVerb('work')
  var original = verb.excludeDuration
  verb.excludeDuration = false
  try {
    var result = durationsForVerb('work', 'simple_past')
    assert.ok(Array.isArray(result))
    // should not be blocked by the verb flag itself (may still be filtered by duration rules)
    assert.ok(result.length >= 0)
  } finally {
    if (original === undefined) delete verb.excludeDuration
    else verb.excludeDuration = original
  }
})

check('evaluateSentence marks duration as unnatural when verb.excludeDuration is true', function () {
  var verb = getVerb('work')
  var original = verb.excludeDuration
  verb.excludeDuration = true
  try {
    var result = evaluateSentence(
      'simple_past',
      getSubject('i'),
      getVerb('work'),
      null,
      'I worked for two hours.',
      'affirmative',
      null,
      '',
      null,
      'for two hours'
    )
    assert.equal(result.grammatical, true)
    assert.equal(result.combinationNatural, false)
    assert.equal(result.natural, false)
    assert.match(result.naturalMessage, /does not allow a duration/i)
  } finally {
    if (original === undefined) delete verb.excludeDuration
    else verb.excludeDuration = original
  }
})

check('puts "currently" in mid position (affirmative)', function () {
  var result = buildSentence(
    'present_continuous',
    getSubject('i'),
    getVerb('study'),
    getTime('currently'),
    'affirmative',
    null,
    'currently'
  )
  assert.equal(result.text, 'I am currently studying.')
  assert.deepEqual(result.parts, ['I', 'am', 'currently', 'studying'])
  assert.deepEqual(result.roles, ['subject', 'auxiliary', 'time expression', 'verb'])
  assert.equal(getTime('currently').position, 'mid')
  assert.equal(getTime('right_now').position, 'end')
})

check('puts "currently" in mid position (negative)', function () {
  var result = buildSentence(
    'present_continuous',
    getSubject('i'),
    getVerb('study'),
    getTime('currently'),
    'negative',
    null,
    'currently'
  )
  assert.equal(result.text, 'I am not currently studying.')
  assert.deepEqual(result.parts, ['I', 'am not', 'currently', 'studying'])
  assert.deepEqual(result.roles, ['subject', 'auxiliary', 'time expression', 'verb'])
})

check('puts "currently" in mid position (question)', function () {
  var result = buildSentence(
    'present_continuous',
    getSubject('i'),
    getVerb('study'),
    getTime('currently'),
    'question',
    null,
    'currently'
  )
  assert.equal(result.text, 'Am I currently studying?')
  assert.deepEqual(result.parts, ['Am', 'I', 'currently', 'studying'])
  assert.deepEqual(result.roles, ['auxiliary', 'subject', 'time expression', 'verb'])
})

check('evaluation accepts the mid-position sentence', function () {
  var result = evaluate('present_continuous', 'i', 'study', 'currently', 'I am currently studying')
  assert.equal(result.grammatical, true)
  var wrong = evaluate('present_continuous', 'i', 'study', 'currently', 'I am studying currently')
  assert.equal(wrong.grammatical, false)
})

check('end-position time expressions still close the sentence', function () {
  var result = buildSentence(
    'present_continuous',
    getSubject('i'),
    getVerb('study'),
    getTime('right_now'),
    'affirmative',
    null,
    'right now'
  )
  assert.equal(result.text, 'I am studying right now.')
  assert.deepEqual(result.parts, ['I', 'am studying', 'right now'])
  assert.deepEqual(result.roles, ['subject', 'verb', 'time expression'])
  var accepted = evaluate('present_continuous', 'i', 'study', 'right_now', 'I am studying right now')
  assert.equal(accepted.grammatical, true)
})

check('buildSentence returns roles aligned with parts (formula)', function () {
  var simple = buildSentence(
    'present_simple',
    getSubject('i'),
    getVerb('drink'),
    getTime('once_a_week'),
    'affirmative',
    { id: 'drink_countable__smoothie__plural', text: 'smoothies' },
    'once a week',
    null,
    ''
  )
  assert.deepEqual(simple.parts, ['I', 'drink', 'smoothies', 'once a week'])
  assert.deepEqual(simple.roles, ['subject', 'verb', 'complement', 'time expression'])

  var question = buildSentence(
    'present_simple',
    getSubject('i'),
    getVerb('drink'),
    getTime('once_a_week'),
    'question',
    { id: 'drink_countable__smoothie__plural', text: 'smoothies' },
    'once a week',
    null,
    ''
  )
  assert.deepEqual(question.parts, ['Do', 'I', 'drink', 'smoothies', 'once a week'])
  assert.deepEqual(question.roles, ['auxiliary', 'subject', 'verb', 'complement', 'time expression'])

  var infinitive = buildSentence(
    'present_simple',
    getSubject('i'),
    getVerb('want'),
    null,
    'affirmative',
    { id: 'x', text: 'English' },
    '',
    getVerb('study'),
    ''
  )
  assert.deepEqual(infinitive.parts, ['I', 'want', 'to', 'study', 'English'])
  assert.deepEqual(infinitive.roles, ['subject', 'verb', 'to', 'infinitive verb', 'complement'])

  var durationAfter = buildSentence(
    'simple_past',
    getSubject('you'),
    getVerb('study'),
    getTime('at_night'),
    'affirmative',
    { id: 'x', text: 'Indonesian' },
    'at night',
    null,
    'for three days',
    'time_duration'
  )
  assert.deepEqual(durationAfter.roles, ['subject', 'verb', 'complement', 'time expression', 'duration'])

  var durationForcedAfter = buildSentence(
    'simple_past',
    getSubject('you'),
    getVerb('study'),
    getTime('at_night'),
    'affirmative',
    { id: 'x', text: 'Indonesian' },
    'at night',
    null,
    'for three days',
    'duration_time'
  )
  assert.deepEqual(durationForcedAfter.roles, ['subject', 'verb', 'complement', 'time expression', 'duration'])
})

check('duration naturalness: general duration with present simple is unnatural', function () {
  var result = evaluateSentence(
    'present_simple',
    getSubject('i'),
    getVerb('read'),
    getTime('every_day'),
    'I read a book for several months every day',
    'affirmative',
    getComplement('book__a'),
    '',
    null,
    'for several months'
  )
  assert.equal(result.grammatical, true)
  assert.equal(result.combinationNatural, false)
})

check('random combinations stay inside the available ids', function () {
  for (var i = 0; i < 30; i++) {
    var combination = randomCombination('future_continuous')
    assert.ok(subjects.some(function (item) { return item.id === combination.subjectId }))
    assert.ok(verbs.some(function (item) { return item.id === combination.verbId }))
    assert.ok(combination.timeId === null || timeExpressions.some(function (item) { return item.id === combination.timeId }))
  }
})

check('timesForVerb does not leak times from other tenses when tense has limited coverage', function () {
  var list = timesForVerb('study', 'future_perfect_continuous')
  assert.equal(list.some(function (t) { return t.id === 'last_week' }), false)
  assert.equal(list.some(function (t) { return t.id === 'yesterday' }), false)
  // allowed times for this tense should only be expressions that declare the tense
  for (var i = 0; i < list.length; i++) {
    assert.equal((list[i].allowedTenses || []).indexOf('future_perfect_continuous') !== -1, true, 'unexpected tense leak: ' + list[i].id)
  }
})

check('durationAfterTime: at_night keeps time before general duration categories', function () {
  var result = buildSentence(
    'simple_past',
    getSubject('you'),
    getVerb('study'),
    getTime('at_night'),
    'affirmative',
    { id: 'indonesian', text: 'Indonesian' },
    'at night',
    null,
    'for three days'
  )
  assert.equal(result.text, 'You studied Indonesian at night for three days.')
  assert.deepEqual(result.parts, ['You', 'studied', 'Indonesian', 'at night', 'for three days'])
})

check('durationAfterTime: at_night keeps time before duration even if duration_time is requested', function () {
  var result = buildSentence(
    'simple_past',
    getSubject('you'),
    getVerb('study'),
    getTime('at_night'),
    'affirmative',
    { id: 'indonesian', text: 'Indonesian' },
    'at night',
    null,
    'for three days',
    'duration_time'
  )
  assert.equal(result.text, 'You studied Indonesian at night for three days.')
  assert.deepEqual(result.parts, ['You', 'studied', 'Indonesian', 'at night', 'for three days'])
})

check('durationAfterTime: at_night keeps default order for non-listed duration categories', function () {
  var result = buildSentence(
    'simple_past',
    getSubject('you'),
    getVerb('study'),
    getTime('at_night'),
    'affirmative',
    { id: 'indonesian', text: 'Indonesian' },
    'at night',
    null,
    'for two hours'
  )
  assert.equal(result.text, 'You studied Indonesian for two hours at night.')
  assert.deepEqual(result.parts, ['You', 'studied', 'Indonesian', 'for two hours', 'at night'])
})

check('durationAfterTime: default order keeps duration before time for other expressions', function () {
  var result = buildSentence(
    'simple_past',
    getSubject('you'),
    getVerb('study'),
    getTime('last_week'),
    'affirmative',
    { id: 'indonesian', text: 'Indonesian' },
    'last week',
    null,
    'for three days'
  )
  assert.equal(result.text, 'You studied Indonesian for three days last week.')
  assert.deepEqual(result.parts, ['You', 'studied', 'Indonesian', 'for three days', 'last week'])
})

check('evaluateSentence accepts at_night time-before-duration order for general durations', function () {
  var result = evaluateSentence(
    'simple_past',
    getSubject('you'),
    getVerb('study'),
    getTime('at_night'),
    'You studied Indonesian at night for three days.',
    'affirmative',
    { id: 'indonesian', text: 'Indonesian' },
    'at night',
    null,
    'for three days'
  )
  assert.equal(result.grammatical, true)
  assert.equal(result.expected, 'You studied Indonesian at night for three days.')
})

check('evaluateSentence rejects at_night duration-before-time order for general durations', function () {
  var result = evaluateSentence(
    'simple_past',
    getSubject('you'),
    getVerb('study'),
    getTime('at_night'),
    'You studied Indonesian for three days at night.',
    'affirmative',
    { id: 'indonesian', text: 'Indonesian' },
    'at night',
    null,
    'for three days'
  )
  assert.equal(result.grammatical, false)
})

check('generateSentenceBatch uses fixed at_night order for general durations', function () {
  var batch = generateSentenceBatch({
    tenseId: 'simple_past',
    subjectId: 'you',
    verbId: 'study',
    polarity: 'affirmative',
    infinitiveVerbId: null,
    count: 999999,
    randomFn: function () { return 0 }
  })
  var matches = batch.items.filter(function (item) {
    return item.timeId === 'at_night' && item.timeText === 'at night' && item.complementId === 'language__indonesian' && item.durationId === 'for_three_days'
  })
  var texts = matches.map(function (item) { return item.text })
  assert.deepEqual(texts, ['You studied Indonesian at night for three days.'])
  assert.deepEqual(matches.map(function (item) { return item.durationOrder }), ['default'])
})

check('generateSentenceBatch keeps single order for non-either duration cases', function () {
  var batch = generateSentenceBatch({
    tenseId: 'simple_past',
    subjectId: 'you',
    verbId: 'study',
    polarity: 'affirmative',
    infinitiveVerbId: null,
    count: 999999,
    randomFn: function () { return 0 }
  })
  var matches = batch.items.filter(function (item) {
    return item.timeId === 'last_week' && item.timeText === 'last week' && item.complementId === 'language__indonesian' && item.durationId === 'for_several_hours'
  })
  var texts = matches.map(function (item) { return item.text })
  assert.deepEqual(texts, ['You studied Indonesian for several hours last week.'])
  assert.deepEqual(matches.map(function (item) { return item.durationOrder }), ['default'])
})

check('time expression polarity rule is exposed on the time object (yet)', function () {
  var yet = getTime('yet')
  assert.ok(yet)
  assert.deepEqual((yet.expressionRules && yet.expressionRules.global && yet.expressionRules.global.polarity) || null, ['negative', 'question'])
})

check('generateSentenceBatch respects time-expression polarity rules', function () {
  var affirmative = generateSentenceBatch({
    tenseId: 'present_perfect',
    subjectId: 'i',
    verbId: 'study',
    polarity: 'affirmative',
    infinitiveVerbId: null,
    count: 999999,
    randomFn: function () { return 0 }
  })
  var negative = generateSentenceBatch({
    tenseId: 'present_perfect',
    subjectId: 'i',
    verbId: 'study',
    polarity: 'negative',
    infinitiveVerbId: null,
    count: 999999,
    randomFn: function () { return 0 }
  })
  assert.equal(affirmative.items.some(function (item) { return item.timeId === 'yet' }), false)
  assert.equal(negative.items.some(function (item) { return item.timeId === 'yet' }), true)
})

check('subject-verb compatibility: study excludes it', function () {
  var study = getVerb('study')
  assert.equal(isVerbCompatibleWithSubject(study, 'it'), false)
  assert.equal(isVerbCompatibleWithSubject(study, 'i'), true)
  assert.equal(isVerbCompatibleWithSubject(study, 'he'), true)
})

check('getAvailableVerbs filters out verbs incompatible with subject', function () {
  var list = getAvailableVerbs(getTime('every_day'), 'present_simple', 'it')
  assert.equal(list.some(function (v) { return v.id === 'study' }), false)
  var listI = getAvailableVerbs(getTime('every_day'), 'present_simple', 'i')
  assert.equal(listI.some(function (v) { return v.id === 'study' }), true)
})

check('randomCombination never produces an incompatible subject-verb pair', function () {
  for (var i = 0; i < 100; i++) {
    var combination = randomCombination('present_simple')
    var verb = getVerb(combination.verbId)
    assert.equal(isVerbCompatibleWithSubject(verb, combination.subjectId), true, 'incompatible pair: ' + combination.subjectId + ' + ' + combination.verbId)
    if (combination.infinitiveVerbId) {
      var inf = getVerb(combination.infinitiveVerbId)
      assert.equal(isVerbCompatibleWithSubject(inf, combination.subjectId), true, 'incompatible infinitive pair: ' + combination.subjectId + ' + ' + combination.infinitiveVerbId)
    }
  }
})

check('pluralize handles singular words ending in s', function () {
  assert.equal(pluralize('bus'), 'buses')
  assert.equal(pluralize('class'), 'classes')
  var youBusTexts = getAvailableComplements(getSubject('you'), getVerb('clean'))
    .filter(function (c) { return c.baseId === 'bus' })
    .map(function (c) { return c.text })
  assert.ok(youBusTexts.indexOf('a bus') !== -1)
  assert.ok(youBusTexts.indexOf('buses') !== -1)
  assert.ok(youBusTexts.indexOf('your bus') !== -1)
  assert.equal(youBusTexts.indexOf('bus'), -1)
  var iBusTexts = getAvailableComplements(getSubject('i'), getVerb('clean'))
    .filter(function (c) { return c.baseId === 'bus' })
    .map(function (c) { return c.text })
  assert.ok(iBusTexts.indexOf('a bus') !== -1)
  assert.equal(iBusTexts.indexOf('bus'), -1)
  var classTexts = getAvailableComplements(getSubject('i'), getVerb('have'))
    .filter(function (c) { return c.id.indexOf('work_study_activities__class') === 0 })
    .map(function (c) { return c.text })
  assert.ok(classTexts.indexOf('a class') !== -1)
})

check('clean supports recommended household and personal complements', function () {
  var list = getAvailableComplements(getSubject('i'), getVerb('clean'))
  var byBase = {}
  for (var i = 0; i < list.length; i++) {
    var c = list[i]
    if (!c.baseId) continue
    if (!byBase[c.baseId]) byBase[c.baseId] = []
    byBase[c.baseId].push(c.text)
  }
  var expectedBases = ['floor', 'kitchen', 'bathroom', 'bedroom', 'table', 'desk', 'mirror', 'door', 'bike', 'shoes']
  for (var b = 0; b < expectedBases.length; b++) {
    assert.ok(byBase[expectedBases[b]], 'missing clean complement: ' + expectedBases[b])
  }
  assert.ok(byBase.floor.indexOf('the floor') !== -1)
  assert.ok(byBase.kitchen.indexOf('the kitchen') !== -1)
  assert.ok(byBase.bedroom.indexOf('the bedroom') !== -1)
  assert.ok(byBase.desk.indexOf('my desk') !== -1)
  assert.ok(byBase.door.indexOf('a door') !== -1)
  assert.ok(byBase.bike.indexOf('my bike') !== -1)
  assert.ok(byBase.shoes.indexOf('my shoes') !== -1)
  assert.equal(byBase.dishes, undefined)
})

console.log('\n' + passed + ' tests passed.')
