import assert from 'node:assert/strict'
import {
  getExpressionRules,
  requiresComplementFor,
  isDurationCompatibleWithTime,
  applyExpressionRules,
  applyDurationRules,
  isTimeCompatibleWithComplement,
  applyComplementTimeRules,
  isDurationCompatibleWithComplement,
  applyComplementDurationRules,
  isDurationTimeReferenceSatisfied,
  pickTimeForDurationRequirement,
  isTimeCompatibleWithPolarity,
  isTimeBlockedByVerbComplementRule,
  isTimeBlockedByValueComplementRule,
  isDurationBlockedByVerbComplementRule,
  isDurationBlockedByValueComplementRule,
} from '../src/hooks/builderRules.js'
import { deriveBuilderState, sameCombination } from '../src/hooks/builderDerived.js'
import { getComplement, getTime, getVerb, loadAllComplements } from '../src/data/sentenceBuilder.js'
import { timeExpressionIdsByDaypart, timeExpressionIdsForBlockedDayparts } from '../src/data/timeExpressionDayparts.js'
import { professionsCategory } from '../src/data/vocabulary/professions.js'
import { complement as experienceJobComplement } from '../src/data/complements/experience_job.js'

await loadAllComplements()

var passed = 0
function check(name, fn) {
  fn()
  passed++
  console.log('  ok - ' + name)
}

console.log('Builder rules')

check('requiresComplementFor detects global and tense-specific rules', function () {
  var globalTime = { expressionRules: { global: { complement: { required: { all: true } } } } }
  var tenseTime = { expressionRules: { present_simple: { complement: { required: { all: true } } } } }
  assert.equal(requiresComplementFor(globalTime, 'present_simple'), true)
  assert.equal(requiresComplementFor(tenseTime, 'present_simple'), true)
  assert.equal(requiresComplementFor(tenseTime, 'past_simple'), false)
  assert.equal(requiresComplementFor({ id: 'none' }, 'present_simple'), false)
})

check('isTimeCompatibleWithPolarity respects expressionRules polarity', function () {
  var yetLike = { expressionRules: { global: { polarity: ['negative', 'question'] } } }
  assert.equal(isTimeCompatibleWithPolarity(yetLike, 'present_perfect', 'negative'), true)
  assert.equal(isTimeCompatibleWithPolarity(yetLike, 'present_perfect', 'question'), true)
  assert.equal(isTimeCompatibleWithPolarity(yetLike, 'present_perfect', 'affirmative'), false)
  assert.equal(isTimeCompatibleWithPolarity(yetLike, 'present_perfect', 'question_negative'), false)
  assert.equal(isTimeCompatibleWithPolarity({ id: 'today' }, 'present_perfect', 'affirmative'), true)
})

check('N-times-per-period frequencies are blocked in negative (standalone contrastive)', function () {
  var blocked = ['once_a_day', 'twice_a_day', 'once_a_week', 'twice_a_week', 'three_times_a_month', 'one_morning_every_week']
  blocked.forEach(function (id) {
    var t = getTime(id)
    assert.ok(t, 'missing time: ' + id)
    assert.equal(isTimeCompatibleWithPolarity(t, 'present_simple', 'negative'), false, id + ' negative')
    assert.equal(isTimeCompatibleWithPolarity(t, 'present_simple', 'question_negative'), false, id + ' question_negative')
    assert.equal(isTimeCompatibleWithPolarity(t, 'present_simple', 'affirmative'), true, id + ' affirmative')
    assert.equal(isTimeCompatibleWithPolarity(t, 'present_simple', 'question'), true, id + ' question')
  })

  var allowedInNegative = ['every_day', 'every_week', 'every_two_days']
  allowedInNegative.forEach(function (id) {
    var t = getTime(id)
    assert.ok(t, 'missing time: ' + id)
    assert.equal(isTimeCompatibleWithPolarity(t, 'present_simple', 'negative'), true, id + ' should stay allowed in negative')
  })

  var outNeg = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'negative',
    combination: { subjectId: 'i', verbId: 'work', timeId: 'once_a_day', timeText: 'once a day', complementId: 'work_on_project__on_a_project', durationId: 'for_three_hours', infinitiveVerbId: null },
  })
  assert.equal(outNeg.availableTimes.some(function (t) { return t.id === 'once_a_day' }), false)
  assert.equal(outNeg.availableTimes.some(function (t) { return t.id === 'twice_a_day' }), false)
  assert.equal(outNeg.availableTimes.some(function (t) { return t.id === 'once_a_week' }), false)
  assert.notEqual(outNeg.combination.timeId, 'once_a_day')

  var outAff = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'i', verbId: 'work', timeId: 'once_a_day', timeText: 'once a day', complementId: 'work_on_project__on_a_project', durationId: 'for_three_hours', infinitiveVerbId: null },
  })
  assert.ok(outAff.availableTimes.some(function (t) { return t.id === 'once_a_day' }))
})

check('deriveBuilderState clears time incompatible with polarity', function () {
  var out = deriveBuilderState({
    tenseId: 'present_perfect',
    polarity: 'affirmative',
    combination: { subjectId: 'i', verbId: 'study', timeId: 'yet', timeText: 'yet', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(out.combination.timeId, null)
})

check('plural subject keeps possessive complement option for plural_subjects complements', function () {
  var outWe = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'we', verbId: 'drive', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  var weCarPoss = outWe.availableComplements.filter(function (c) { return c.id === 'car__possessive' })[0]
  assert.ok(weCarPoss)
  assert.equal(weCarPoss.text, 'our car')
  assert.ok(outWe.availableComplements.some(function (c) { return c.id === 'car__car__plural' }))
  assert.equal(outWe.availableComplements.some(function (c) { return c.id === 'car__car__a' }), false)

  var outThey = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'drive', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  var theyCarPoss = outThey.availableComplements.filter(function (c) { return c.id === 'car__possessive' })[0]
  assert.ok(theyCarPoss)
  assert.equal(theyCarPoss.text, 'their car')

  var outI = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'i', verbId: 'drive', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(outI.availableComplements.some(function (c) { return c.id === 'car__possessive' }))
  assert.ok(outI.availableComplements.some(function (c) { return c.id === 'car__car__a' }))
  assert.equal(outI.availableComplements.some(function (c) { return c.id === 'car__car__plural' }), false)
})

check('applyExpressionRules clears duration when not compatible (global)', function () {
  var time = { expressionRules: { global: { duration: { compatible: false } } } }
  var combo = { timeId: 'currently', durationId: 'for_2_hours', complementId: 'book__a' }
  var next = applyExpressionRules(combo, 'present_continuous', time, 'for_2_hours', 'book__a', [])
  assert.equal(next.durationId, 'none')
  assert.equal(next.complementId, 'book__a')
})

check('applyExpressionRules restores previous complement when requiresComplement applies', function () {
  var time = { expressionRules: { present_simple: { complement: { required: { all: true } } } } }
  var combo = { timeId: 'currently', durationId: 'none', complementId: 'none' }
  var available = [{ id: 'none' }, { id: 'book__a' }, { id: 'work__none' }]
  var next = applyExpressionRules(combo, 'present_simple', time, 'none', 'none', available, 'work__none')
  assert.equal(next.complementId, 'work__none')
})

check('applyExpressionRules picks first available complement when previous is unavailable', function () {
  var time = { expressionRules: { present_simple: { complement: { required: { all: true } } } } }
  var combo = { timeId: 'currently', durationId: 'none', complementId: 'none' }
  var available = [{ id: 'none' }, { id: 'book__a' }, { id: 'work__none' }]
  var next = applyExpressionRules(combo, 'present_simple', time, 'none', 'none', available, 'missing__none')
  assert.equal(next.complementId, 'book__a')
})

check('applyExpressionRules falls back to none when no complement is available', function () {
  var time = { expressionRules: { present_simple: { complement: { required: { all: true } } } } }
  var combo = { timeId: 'currently', durationId: 'none', complementId: 'none' }
  var next = applyExpressionRules(combo, 'present_simple', time, 'none', 'none', [{ id: 'none' }], 'none')
  assert.equal(next.complementId, 'none')
})

check('applyDurationRules clears non-compatible time when duration is selected', function () {
  var time = { id: 'currently', expressionRules: { global: { duration: { compatible: false } } } }
  var combo = { timeId: 'currently', timeText: 'currently', durationId: 'for_2_hours', complementId: 'none' }
  var next = applyDurationRules(combo, 'present_continuous', time, 'for_2_hours')
  assert.equal(next.timeId, null)
  assert.equal(next.timeText, '')
  assert.equal(next.durationId, 'for_2_hours')
})

check('applyDurationRules keeps time when compatible', function () {
  var time = { id: 'today', expressionRules: { global: {} } }
  var combo = { timeId: 'today', timeText: 'today', durationId: 'for_2_hours', complementId: 'none' }
  var next = applyDurationRules(combo, 'present_continuous', time, 'for_2_hours')
  assert.equal(next, combo)
})

check('sameCombination compares relevant fields', function () {
  var a = { subjectId: 'i', verbId: 'work', timeId: 'now', complementId: 'none', timeText: 'now', infinitiveVerbId: null, durationId: 'none' }
  var b = Object.assign({}, a)
  assert.equal(sameCombination(a, b), true)
  b.durationId = 'for_2_hours'
  assert.equal(sameCombination(a, b), false)
})

check('deriveBuilderState does not mutate input combination', function () {
  var input = {
    tenseId: 'present_simple',
    combination: { subjectId: 'i', verbId: 'work', timeId: 'none', complementId: 'none', timeText: '', infinitiveVerbId: null, durationId: 'none' },
  }
  var copy = Object.assign({}, input.combination)
  deriveBuilderState(input)
  assert.deepEqual(input.combination, copy)
})

check('deriveBuilderState normalizes invalid duration to none', function () {
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    combination: { subjectId: 'i', verbId: 'work', timeId: 'none', complementId: 'none', timeText: '', infinitiveVerbId: null, durationId: 'for_2_hours' },
  })
  assert.equal(out.combination.durationId, 'none')
})

check('deriveBuilderState normalizes invalid time with deterministic randomFn', function () {
  var base = deriveBuilderState({
    tenseId: 'present_simple',
    combination: { subjectId: 'i', verbId: 'work', timeId: 'none', complementId: 'none', timeText: '', infinitiveVerbId: null, durationId: 'none' },
  })
  var invalid = null
  for (var i = 0; i < base.availableTimes.length; i++) { /* just to be sure */ }
  // pick a time expression that exists but is not in availableTimes for this case
  var candidates = ['yesterday', 'last_week', 'two_days_ago', 'tomorrow', 'next_week']
  for (var c = 0; c < candidates.length; c++) {
    if (!base.availableTimes.some(function (t) { return t.id === candidates[c] })) { invalid = candidates[c]; break }
  }
  assert.ok(invalid, 'expected at least one invalid candidate')
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    combination: { subjectId: 'i', verbId: 'work', timeId: invalid, complementId: 'none', timeText: invalid, infinitiveVerbId: null, durationId: 'none' },
    randomFn: function () { return 0 },
  })
  assert.notEqual(out.combination.timeId, invalid)
  assert.ok(out.availableTimes.some(function (t) { return t.id === out.combination.timeId }))
})

check('deriveBuilderState clears infinitiveVerbId when main verb does not take infinitive', function () {
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    combination: { subjectId: 'i', verbId: 'work', timeId: 'none', complementId: 'none', timeText: '', infinitiveVerbId: 'study', durationId: 'none' },
  })
  assert.equal(out.combination.infinitiveVerbId, null)
  assert.equal(out.infinitiveVerb, null)
})

check('duration category compatibility blocks only non-matching duration categories', function () {
  var time = { expressionRules: { global: { duration: { compatible: { categories: ['general_duration'] } } } } }
  assert.equal(isDurationCompatibleWithTime(time, 'present_simple', 'for_nine_hours', 'daily_duration'), false)
  assert.equal(isDurationCompatibleWithTime(time, 'present_simple', 'for_two_weeks', 'general_duration'), true)
  // Category-specific rule: without a duration category, only blanket rules block.
  assert.equal(isDurationCompatibleWithTime(time, 'present_simple'), true)

  var combo = { timeId: 'every_year', durationId: 'for_nine_hours', complementId: 'none' }
  var next = applyExpressionRules(combo, 'present_simple', time, 'for_nine_hours', 'none', [{ id: 'none' }], 'none', 'daily_duration')
  assert.equal(next.durationId, 'none')

  var combo2 = { timeId: 'every_year', durationId: 'for_two_weeks', complementId: 'none' }
  var next2 = applyExpressionRules(combo2, 'present_simple', time, 'for_two_weeks', 'none', [{ id: 'none' }], 'none', 'general_duration')
  assert.equal(next2.durationId, 'for_two_weeks')

  var combo3 = { timeId: 'every_year', durationId: 'for_nine_hours', complementId: 'none' }
  var next3 = applyDurationRules(combo3, 'present_simple', time, 'for_nine_hours', 'daily_duration')
  assert.equal(next3.timeId, null)
})

check('expressionRules appliesTo.notVerbs skips rule for that main verb', function () {
  var time = { expressionRules: { global: { appliesTo: { notVerbs: ['sleep'] }, duration: { compatible: { categories: ['daily_duration_medium', 'daily_duration_short', 'general_duration_short', 'general_duration_long', 'past_duration', 'specific_time_of_day', 'occurrence_frequency'] } } } } }
  assert.equal(isDurationCompatibleWithTime(time, 'present_simple', 'for_nine_hours', 'daily_duration_long', 'sleep'), true)
  assert.equal(isDurationCompatibleWithTime(time, 'present_simple', 'for_nine_hours', 'daily_duration_long', 'study'), false)
  var combo = { timeId: 'once_a_day', durationId: 'for_nine_hours', complementId: 'none' }
  var nextSleep = applyExpressionRules(combo, 'present_simple', time, 'for_nine_hours', 'none', [{ id: 'none' }], 'none', 'daily_duration_long', 'sleep')
  assert.equal(nextSleep.durationId, 'for_nine_hours')
  var nextStudy = applyExpressionRules(combo, 'present_simple', time, 'for_nine_hours', 'none', [{ id: 'none' }], 'none', 'daily_duration_long', 'study')
  assert.equal(nextStudy.durationId, 'none')
})

check('complement noTimeWithArticles blocks time expressions for matching article', function () {
  var theComplement = { id: 'lesson__the', article: 'the', noTimeWithArticles: ['the'] }
  var aComplement = { id: 'lesson__a', article: 'a', noTimeWithArticles: ['the'] }
  var possComplement = { id: 'lesson__possessive', article: 'possessive', possessive: true, noTimeWithArticles: ['the'] }
  assert.equal(isTimeCompatibleWithComplement(theComplement), false)
  assert.equal(isTimeCompatibleWithComplement(aComplement), true)
  assert.equal(isTimeCompatibleWithComplement(possComplement), true)
  var combo = { timeId: 'every_day', timeText: 'every day', complementId: 'lesson__the' }
  var next = applyComplementTimeRules(combo, theComplement)
  assert.equal(next.timeId, null)
  assert.equal(next.timeText, '')
  var next2 = applyComplementTimeRules(combo, aComplement)
  assert.equal(next2.timeId, 'every_day')
})

check('complement noTimeWithArticles supports granular timeExpressionIds by article', function () {
  var rule = {
    the: true,
    possessive: { timeExpressionIds: ['this_week', 'this_month', 'this_year'] },
    a: { timeExpressionIds: ['this_week', 'this_month', 'this_year'] },
  }
  var theC = { id: 'lesson__the', article: 'the', noTimeWithArticles: rule }
  var possC = { id: 'lesson__possessive', article: 'possessive', noTimeWithArticles: rule }
  var aC = { id: 'lesson__a', article: 'a', noTimeWithArticles: rule }
  var today = { id: 'today', categoryId: 'current_period' }
  var thisMonth = { id: 'this_month', categoryId: 'current_period' }
  assert.equal(isTimeCompatibleWithComplement(theC, today), false)
  assert.equal(isTimeCompatibleWithComplement(possC, today), true)
  assert.equal(isTimeCompatibleWithComplement(possC, thisMonth), false)
  assert.equal(isTimeCompatibleWithComplement(aC, thisMonth), false)
  assert.equal(isTimeCompatibleWithComplement(aC, today), true)
  var combo = { timeId: 'this_month', timeText: 'this month', complementId: 'lesson__possessive' }
  var next = applyComplementTimeRules(combo, possC, thisMonth)
  assert.equal(next.timeId, null)
  var keep = applyComplementTimeRules({ timeId: 'today', timeText: 'today', complementId: 'lesson__possessive' }, possC, today)
  assert.equal(keep.timeId, 'today')
})

check('duration.excludeIds blocks only listed duration ids', function () {
  var time = { expressionRules: { global: { duration: { excludeIds: ['all_afternoon'] } } } }
  assert.equal(isDurationCompatibleWithTime(time, 'simple_past', 'all_afternoon', 'past_duration'), false)
  assert.equal(isDurationCompatibleWithTime(time, 'simple_past', 'all_night', 'past_duration'), true)
  var combo = { timeId: 'last_night', durationId: 'all_afternoon', complementId: 'none' }
  var next = applyExpressionRules(combo, 'simple_past', time, 'all_afternoon', 'none', [{ id: 'none' }], 'none', 'past_duration')
  assert.equal(next.durationId, 'none')
})

check('complement article rules can block durationIds', function () {
  var rule = {
    the: true,
    possessive: { timeExpressionIds: ['this_month'], durationIds: ['for_several_months'] },
    a: { timeExpressionIds: ['this_month'], durationIds: ['for_several_months'] },
  }
  var poss = { id: 'lesson__possessive', article: 'possessive', noTimeWithArticles: rule }
  var theC = { id: 'lesson__the', article: 'the', noTimeWithArticles: rule }
  assert.equal(isDurationCompatibleWithComplement(poss, { id: 'for_several_months', categoryId: 'general_duration_short' }), false)
  assert.equal(isDurationCompatibleWithComplement(poss, { id: 'for_two_weeks', categoryId: 'general_duration_short' }), true)
  // legacy true means "no time" only, not durations
  assert.equal(isDurationCompatibleWithComplement(theC, { id: 'for_two_weeks', categoryId: 'general_duration_short' }), true)
  var combo = { durationId: 'for_several_months', complementId: 'lesson__possessive' }
  var next = applyComplementDurationRules(combo, poss, { id: 'for_several_months', categoryId: 'general_duration_short' })
  assert.equal(next.durationId, 'none')
})

check('city complement rule blocks configured time/duration categories and supports bool all-durations', function () {
  var aCity = getComplement('city__a', { id: 'you' })
  var cities = getComplement('city__plural', { id: 'you' })
  var myCity = getComplement('city__possessive', { id: 'i' })
  var theCity = getComplement('city__the', { id: 'you' })

  var onceADay = getTime('once_a_day')
  var everyMorning = getTime('every_morning')
  var inTheMorning = getTime('in_the_morning')
  var onMondayMorning = getTime('every_monday_morning')
  var everyDay = getTime('every_day')
  var tomorrow = getTime('tomorrow')

  assert.deepEqual(aCity.noTimeWithArticles.a.durationCategoryIds, ['daily_duration_long', 'daily_duration_medium', 'daily_duration_short', 'general_duration_short', 'general_duration_long'])

  // timeCategoryIds / timeExpressionIds blocking
  assert.equal(isTimeCompatibleWithComplement(aCity, onceADay), false)
  assert.equal(isTimeCompatibleWithComplement(cities, onceADay), false)
  assert.equal(isTimeCompatibleWithComplement(myCity, onceADay), false)
  assert.equal(isTimeCompatibleWithComplement(aCity, inTheMorning), false)
  assert.equal(isTimeCompatibleWithComplement(aCity, onMondayMorning), false)
  assert.equal(isTimeCompatibleWithComplement(cities, everyMorning), false)
  assert.equal(isTimeCompatibleWithComplement(aCity, everyDay), false) // daily_frequency

  // allowed examples
  assert.equal(isTimeCompatibleWithComplement(aCity, tomorrow), true)
  assert.equal(isTimeCompatibleWithComplement(cities, tomorrow), true)
  assert.equal(isTimeCompatibleWithComplement(myCity, tomorrow), true)

  // durationCategoryIds blocking
  assert.equal(isDurationCompatibleWithComplement(aCity, { id: 'for_several_hours', categoryId: 'daily_duration_long' }), false)
  assert.equal(isDurationCompatibleWithComplement(cities, { id: 'for_two_hours', categoryId: 'daily_duration_medium' }), false)
  assert.equal(isDurationCompatibleWithComplement(myCity, { id: 'for_three_days', categoryId: 'general_duration_short' }), false)
  assert.equal(isDurationCompatibleWithComplement(aCity, { id: 'for_several_months', categoryId: 'general_duration_long' }), false)
  // outside blocked categories
  assert.equal(isDurationCompatibleWithComplement(aCity, { id: 'all_morning', categoryId: 'past_duration' }), true)
  assert.equal(isDurationCompatibleWithComplement(cities, { id: 'one_morning', categoryId: 'specific_time_of_day' }), true)
  assert.equal(isDurationCompatibleWithComplement(theCity, { id: 'for_two_hours', categoryId: 'daily_duration_medium' }), false) // the.durationCategoryIds: true bloquea todas

  // bool true means block all durations
  var blockAll = { id: 'x__a', article: 'a', noTimeWithArticles: { a: { durationCategoryIds: true } } }
  assert.equal(isDurationCompatibleWithComplement(blockAll, { id: 'one_morning', categoryId: 'specific_time_of_day' }), false)
  var blockAllByIds = { id: 'x__a', article: 'a', noTimeWithArticles: { a: { durationIds: true } } }
  assert.equal(isDurationCompatibleWithComplement(blockAllByIds, { id: 'one_morning', categoryId: 'specific_time_of_day' }), false)
})

check('complement noTimeWithArticles rules apply per complement value', function () {
  var aHotel = getComplement('hotel__a', { id: 'you' })
  var hotels = getComplement('hotel__plural', { id: 'you' })
  var theHotel = getComplement('hotel__the', { id: 'you' })
  var aPark = getComplement('place__park__a', { id: 'you' })
  var onceADay = getTime('once_a_day')
  var inTheMorning = getTime('in_the_morning')
  var tomorrow = getTime('tomorrow')

  assert.ok(aHotel && aHotel.noTimeWithArticles, 'hotel rule merged')
  assert.equal(isTimeCompatibleWithComplement(aHotel, onceADay), false)
  assert.equal(isTimeCompatibleWithComplement(hotels, onceADay), false)
  assert.equal(isTimeCompatibleWithComplement(theHotel, onceADay), false)
  assert.equal(isTimeCompatibleWithComplement(aHotel, inTheMorning), false)
  assert.equal(isTimeCompatibleWithComplement(aHotel, tomorrow), true)
  assert.equal(isTimeCompatibleWithComplement(hotels, tomorrow), true)

  // sibling value in same category must not inherit hotel rule
  assert.equal(!!(aPark && aPark.noTimeWithArticles), false)
  assert.equal(isTimeCompatibleWithComplement(aPark, onceADay), true)
})

check('meal_occasions meal verbs block monthly/yearly time expressions', function () {
  var breakfast = getComplement('meal_occasions__breakfast', { id: 'i' })
  assert.ok(breakfast && breakfast.verbRules && breakfast.verbRules.have)
  assert.equal(isTimeBlockedByVerbComplementRule(breakfast, 'have', getTime('in_the_morning')), false)
  assert.equal(isTimeBlockedByVerbComplementRule(breakfast, 'have', getTime('every_day')), false)
  assert.equal(isTimeBlockedByVerbComplementRule(breakfast, 'have', getTime('every_month')), true)
  assert.equal(isTimeBlockedByVerbComplementRule(breakfast, 'have', getTime('every_year')), true)
  assert.equal(isTimeBlockedByVerbComplementRule(breakfast, 'eat', getTime('every_month')), true)
  assert.equal(isTimeBlockedByVerbComplementRule(breakfast, 'cook', getTime('every_year')), true)
  assert.equal(isTimeBlockedByVerbComplementRule(breakfast, 'cook', getTime('every_day')), false)
})

check('meal_occasions breakfast valueRules block non-breakfast time expressions', function () {
  var breakfast = getComplement('meal_occasions__breakfast', { id: 'i' })
  var lunch = getComplement('meal_occasions__lunch', { id: 'i' })
  assert.ok(breakfast && breakfast.valueRules && breakfast.valueRules.timeExpression)
  assert.equal(isTimeBlockedByValueComplementRule(breakfast, getTime('at_night')), true)
  assert.equal(isTimeBlockedByValueComplementRule(breakfast, getTime('every_night')), true)
  assert.equal(isTimeBlockedByValueComplementRule(breakfast, getTime('in_the_afternoon')), true)
  assert.equal(isTimeBlockedByValueComplementRule(breakfast, getTime('in_the_morning')), false)
  assert.equal(isTimeBlockedByValueComplementRule(breakfast, getTime('every_day')), false)
  assert.equal(isDurationBlockedByValueComplementRule(breakfast, { id: 'for_three_hours', categoryId: 'daily_duration_medium' }), true)
  assert.equal(isDurationBlockedByValueComplementRule(breakfast, { id: 'for_two_hours', categoryId: 'daily_duration_medium' }), true)
  assert.equal(isDurationBlockedByValueComplementRule(breakfast, { id: 'for_an_hour', categoryId: 'daily_duration_short' }), false)
  assert.equal(isDurationBlockedByValueComplementRule(lunch, { id: 'for_three_hours', categoryId: 'daily_duration_medium' }), true)
})

check('meal_occasions duration valueRules replicate standard and shorten supper', function () {
  function blockedDuration(value, id, categoryId) {
    return isDurationBlockedByValueComplementRule(getComplement('meal_occasions__' + value, { id: 'i' }), { id: id, categoryId: categoryId })
  }
  ;['breakfast', 'lunch', 'dinner'].forEach(function (value) {
    assert.equal(blockedDuration(value, 'for_15_minutes', 'daily_duration_short'), true)
    assert.equal(blockedDuration(value, 'for_a_few_minutes', 'daily_duration_short'), true)
    assert.equal(blockedDuration(value, 'for_three_hours', 'daily_duration_medium'), true)
    assert.equal(blockedDuration(value, 'for_two_hours', 'daily_duration_medium'), true)
    assert.equal(blockedDuration(value, 'for_four_hours', 'daily_duration_medium'), true)
    assert.equal(blockedDuration(value, 'for_an_hour', 'daily_duration_short'), false)
    assert.equal(blockedDuration(value, 'for_30_minutes', 'daily_duration_short'), false)
  })
  // supper is shorter: only daily_duration_short allowed
  assert.equal(blockedDuration('supper', 'for_15_minutes', 'daily_duration_short'), true)
  assert.equal(blockedDuration('supper', 'for_a_few_minutes', 'daily_duration_short'), true)
  assert.equal(blockedDuration('supper', 'for_two_hours', 'daily_duration_medium'), true)
  assert.equal(blockedDuration('supper', 'for_three_hours', 'daily_duration_medium'), true)
  assert.equal(blockedDuration('supper', 'for_four_hours', 'daily_duration_medium'), true)
  assert.equal(blockedDuration('supper', 'for_an_hour', 'daily_duration_short'), false)
  assert.equal(blockedDuration('supper', 'for_30_minutes', 'daily_duration_short'), false)

  var brunch = getComplement('brunch', { id: 'i' })
  assert.equal(isDurationBlockedByValueComplementRule(brunch, { id: 'for_15_minutes', categoryId: 'daily_duration_short' }), true)
  assert.equal(isDurationBlockedByValueComplementRule(brunch, { id: 'for_two_hours', categoryId: 'daily_duration_medium' }), true)
  assert.equal(isDurationBlockedByValueComplementRule(brunch, { id: 'for_four_hours', categoryId: 'daily_duration_medium' }), true)
  assert.equal(isDurationBlockedByValueComplementRule(brunch, { id: 'for_30_minutes', categoryId: 'daily_duration_short' }), false)
})

check('meal_occasions valueRules match each meal time window', function () {
  function blocked(value, timeId) {
    return isTimeBlockedByValueComplementRule(getComplement('meal_occasions__' + value, { id: 'i' }), getTime(timeId))
  }
  // lunch: afternoon allowed; morning/evening/night blocked
  assert.equal(blocked('lunch', 'in_the_afternoon'), false)
  assert.equal(blocked('lunch', 'every_afternoon'), false)
  assert.equal(blocked('lunch', 'on_weekend_afternoons'), false)
  assert.equal(blocked('lunch', 'in_the_morning'), true)
  assert.equal(blocked('lunch', 'every_morning'), true)
  assert.equal(blocked('lunch', 'in_the_evening'), true)
  assert.equal(blocked('lunch', 'at_night'), true)
  assert.equal(blocked('lunch', 'every_night'), true)
  assert.equal(blocked('lunch', 'every_day'), false)
  // dinner: evening/night allowed; morning/afternoon blocked
  assert.equal(blocked('dinner', 'in_the_evening'), false)
  assert.equal(blocked('dinner', 'every_evening'), false)
  assert.equal(blocked('dinner', 'at_night'), false)
  assert.equal(blocked('dinner', 'every_night'), false)
  assert.equal(blocked('dinner', 'in_the_morning'), true)
  assert.equal(blocked('dinner', 'in_the_afternoon'), true)
  assert.equal(blocked('dinner', 'every_afternoon'), true)
  assert.equal(blocked('dinner', 'on_weekend_mornings'), true)
  assert.equal(blocked('dinner', 'every_day'), false)
  // supper: same window as dinner
  assert.equal(blocked('supper', 'in_the_evening'), false)
  assert.equal(blocked('supper', 'at_night'), false)
  assert.equal(blocked('supper', 'in_the_morning'), true)
  assert.equal(blocked('supper', 'in_the_afternoon'), true)
  // brunch: morning allowed (not generic daily_frequency); afternoon/evening/night blocked
  function blockedBrunch(timeId) {
    return isTimeBlockedByValueComplementRule(getComplement('brunch', { id: 'i' }), getTime(timeId))
  }
  assert.equal(blockedBrunch('in_the_morning'), false)
  assert.equal(blockedBrunch('every_morning'), true)
  assert.equal(blockedBrunch('in_the_afternoon'), true)
  assert.equal(blockedBrunch('every_afternoon'), true)
  assert.equal(blockedBrunch('in_the_evening'), true)
  assert.equal(blockedBrunch('every_evening'), true)
  assert.equal(blockedBrunch('at_night'), true)
  assert.equal(blockedBrunch('every_night'), true)
  assert.equal(blockedBrunch('every_day'), false)
  // weekday + daypart expressions are covered by the const
  assert.equal(blocked('breakfast', 'every_monday_morning'), false)
  assert.equal(blocked('breakfast', 'every_friday_night'), true)
  assert.equal(blocked('breakfast', 'every_monday_afternoon'), true)
  assert.equal(blocked('lunch', 'every_monday_afternoon'), false)
  assert.equal(blocked('lunch', 'every_monday_morning'), true)
  assert.equal(blocked('dinner', 'every_friday_night'), false)
  assert.equal(blocked('dinner', 'every_monday_evening'), false)
  assert.equal(blocked('dinner', 'every_monday_morning'), true)
  assert.equal(blockedBrunch('every_monday_morning'), false)
  assert.equal(blockedBrunch('every_monday_afternoon'), true)
  assert.equal(blockedBrunch('every_friday_evening'), true)
  assert.equal(blockedBrunch('every_friday_night'), true)
  assert.equal(blocked('supper', 'every_monday_evening'), false)
  assert.equal(blocked('supper', 'every_monday_night'), false)
  assert.equal(blocked('supper', 'every_monday_afternoon'), true)
  assert.equal(blocked('breakfast', 'twice_a_day'), true)
  assert.equal(blocked('lunch', 'twice_a_day'), true)
  assert.equal(blockedBrunch('twice_a_day'), true)
  // blocked ids must exist and have no duplicates
  ;['breakfast', 'lunch', 'dinner', 'supper'].forEach(function (value) {
    var ids = getComplement('meal_occasions__' + value, { id: 'i' }).valueRules.timeExpression.blockIds
    assert.equal(new Set(ids).size, ids.length, 'duplicate blockIds for ' + value)
    ids.forEach(function (id) { assert.ok(getTime(id), 'unknown time expression ' + id + ' for ' + value) })
  })
  var brunchIds = getComplement('brunch', { id: 'i' }).valueRules.timeExpression.blockIds
  assert.equal(new Set(brunchIds).size, brunchIds.length, 'duplicate blockIds for brunch')
  brunchIds.forEach(function (id) { assert.ok(getTime(id), 'unknown time expression ' + id + ' for brunch') })
})

check('food_items valueRules block unnatural meal durations and midnight snack dayparts', function () {
  function blockedTime(value, timeId) {
    return isTimeBlockedByValueComplementRule(getComplement('food_items__' + value, { id: 'i' }), getTime(timeId))
  }
  function blockedDuration(value, id, categoryId) {
    return isDurationBlockedByValueComplementRule(getComplement('food_items__' + value, { id: 'i' }), { id: id, categoryId: categoryId })
  }
  // midnight snack only at night (and not the redundant "at night")
  assert.equal(isTimeBlockedByValueComplementRule(getComplement('snacks__midnight_snack', { id: 'i' }), getTime('in_the_afternoon')), true)
  assert.equal(isTimeBlockedByValueComplementRule(getComplement('snacks__midnight_snack', { id: 'i' }), getTime('every_tuesday_afternoon')), true)
  assert.equal(isTimeBlockedByValueComplementRule(getComplement('snacks__midnight_snack', { id: 'i' }), getTime('in_the_mornings')), true)
  assert.equal(isTimeBlockedByValueComplementRule(getComplement('snacks__midnight_snack', { id: 'i' }), getTime('every_evening')), true)
  assert.equal(isTimeBlockedByValueComplementRule(getComplement('snacks__midnight_snack', { id: 'i' }), getTime('every_night')), false)
  assert.equal(isTimeBlockedByValueComplementRule(getComplement('snacks__midnight_snack', { id: 'i' }), getTime('at_night')), true)
  assert.equal(isTimeBlockedByValueComplementRule(getComplement('snacks__midnight_snack', { id: 'i' }), getTime('twice_a_day')), true)
  assert.equal(isTimeBlockedByValueComplementRule(getComplement('snacks__snack', { id: 'i' }), getTime('in_the_afternoon')), false)
  // durations
  assert.equal(isDurationBlockedByValueComplementRule(getComplement('snacks__snack', { id: 'i' }), { id: 'for_four_hours', categoryId: 'daily_duration_medium' }), true)
  assert.equal(isDurationBlockedByValueComplementRule(getComplement('snacks__snack', { id: 'i' }), { id: 'for_three_days', categoryId: 'general_duration_short' }), true)
  assert.equal(isDurationBlockedByValueComplementRule(getComplement('snacks__snack', { id: 'i' }), { id: 'for_a_week', categoryId: 'general_duration_short' }), true)
  assert.equal(isDurationBlockedByValueComplementRule(getComplement('snacks__snack', { id: 'i' }), { id: 'for_30_minutes', categoryId: 'daily_duration_short' }), false)
  assert.equal(isDurationBlockedByValueComplementRule(getComplement('snacks__midnight_snack', { id: 'i' }), { id: 'for_two_hours', categoryId: 'daily_duration_medium' }), true)
  // meal
  assert.equal(blockedDuration('meal', 'for_a_few_minutes', 'daily_duration_short'), true)
  assert.equal(blockedDuration('meal', 'for_four_hours', 'daily_duration_medium'), true)
  assert.equal(blockedDuration('meal', 'for_an_hour', 'daily_duration_short'), false)
})

check('uncountable_drink drink allows only daily time expressions', function () {
  var water = getComplement('uncountable_drink__water', { id: 'i' })
  var mineral = getComplement('uncountable_drink__mineral_water', { id: 'i' })
  var beer = getComplement('uncountable_drink__beer', { id: 'i' })

  function blockedByDrink(c, timeId) {
    var t = getTime(timeId)
    return isTimeBlockedByVerbComplementRule(c, 'drink', t) || isTimeBlockedByValueComplementRule(c, t)
  }

  // water/mineral water: daily only
  assert.equal(blockedByDrink(water, 'every_day'), false)
  assert.equal(blockedByDrink(water, 'every_morning'), false)
  assert.equal(blockedByDrink(water, 'in_the_morning'), false)
  assert.equal(blockedByDrink(water, 'once_a_day'), false)
  assert.equal(blockedByDrink(water, 'twice_a_day'), false)
  assert.equal(blockedByDrink(water, 'at_night'), false)
  assert.equal(blockedByDrink(water, 'every_week'), true)
  assert.equal(blockedByDrink(water, 'twice_a_week'), true)
  assert.equal(blockedByDrink(water, 'every_monday'), true)
  assert.equal(blockedByDrink(water, 'every_month'), true)
  assert.equal(blockedByDrink(water, 'every_year'), true)
  assert.equal(blockedByDrink(water, 'one_night_every_week'), true)
  assert.equal(blockedByDrink(water, 'every_weekend'), true)
  assert.equal(blockedByDrink(mineral, 'every_week'), true)
  assert.equal(blockedByDrink(mineral, 'every_day'), false)

  // beer: not restricted to daily-only, but keeps drink-level yearly/month block
  assert.equal(blockedByDrink(beer, 'one_night_every_week'), false)
  assert.equal(blockedByDrink(beer, 'every_weekend'), false)
  assert.equal(blockedByDrink(beer, 'every_month'), true)
  assert.equal(blockedByDrink(beer, 'every_year'), true)

  // rule applies to drink only
  assert.equal(isTimeBlockedByVerbComplementRule(water, 'pour', getTime('every_week')), false)
})

check('new have complements block unnatural duration/frequency patterns', function () {
  function blockedDuration(complementId, id, categoryId) {
    return isDurationBlockedByValueComplementRule(getComplement(complementId, { id: 'i' }), { id: id, categoryId: categoryId })
  }
  assert.equal(blockedDuration('salad_sandwich__salad', 'for_three_hours', 'daily_duration_medium'), true)
  assert.equal(blockedDuration('salad_sandwich__sandwich', 'for_four_hours', 'daily_duration_medium'), true)
  assert.equal(blockedDuration('salad_sandwich__wrap', 'for_an_hour', 'daily_duration_short'), true)
  assert.equal(blockedDuration('salad_sandwich__fruit_salad', 'for_an_hour', 'daily_duration_short'), true)
  assert.equal(blockedDuration('snacks__snack', 'for_an_hour', 'daily_duration_short'), true)
  assert.equal(blockedDuration('drink_servings__glass_of_juice', 'for_two_hours', 'daily_duration_medium'), true)
  assert.equal(blockedDuration('daily_activities__shower', 'for_four_hours', 'daily_duration_medium'), true)
  assert.equal(blockedDuration('daily_activities__bath', 'for_a_week', 'general_duration_short'), true)
  assert.equal(blockedDuration('health_conditions__fever', 'for_a_few_minutes', 'daily_duration_short'), true)
  assert.equal(blockedDuration('personal_experiences__bad_day', 'for_four_hours', 'daily_duration_medium'), true)
  assert.equal(blockedDuration('work_study_activities__job', 'for_three_hours', 'daily_duration_medium'), true)
  assert.equal(blockedDuration('work_study_activities__discussion', 'for_a_week', 'general_duration_short'), true)

  var meetingThe = getComplement('meeting__the', { id: 'i' })
  assert.equal(isTimeCompatibleWithComplement(meetingThe, getTime('every_monday_afternoon')), false)
  var projectThe = getComplement('project__the', { id: 'i' })
  assert.equal(isTimeCompatibleWithComplement(projectThe, getTime('once_a_day')), false)

  var brother = getComplement('relationships_have__brother', { id: 'i' })
  assert.ok(brother)
  assert.equal(brother.possessive, undefined)

  var haveOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'he', verbId: 'have', timeId: 'every_wednesday_afternoon', timeText: 'every Wednesday afternoon', complementId: 'possessions__computer__possessive', durationId: 'none', infinitiveVerbId: null },
  })
  // possession have blocks time expressions
  assert.equal(haveOut.combination.timeId, null)
})

check('dessert complement is separate from food_items and not used with have', function () {
  var dessert = getComplement('dessert', { id: 'i' })
  assert.ok(dessert)
  assert.equal(dessert.text, 'dessert')
  assert.equal(isDurationBlockedByValueComplementRule(dessert, { id: 'for_an_hour', categoryId: 'daily_duration_short' }), true)
  assert.equal(isDurationBlockedByValueComplementRule(dessert, { id: 'for_30_minutes', categoryId: 'daily_duration_short' }), false)

  var haveOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'have', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(haveOut.availableComplements.some(function (c) { return c.id === 'dessert' || c.baseId === 'dessert' || c.id === 'food_items__dessert' }), false)

  var eatOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'eat', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(eatOut.availableComplements.some(function (c) { return c.id === 'dessert' || c.baseId === 'dessert' }))
})

check('timeExpressionDayparts groups time expression ids by daypart', function () {
  assert.ok(timeExpressionIdsByDaypart.morning.indexOf('every_morning') !== -1)
  assert.ok(timeExpressionIdsByDaypart.morning.indexOf('in_the_morning') !== -1)
  assert.ok(timeExpressionIdsByDaypart.morning.indexOf('in_the_mornings') !== -1)
  assert.ok(timeExpressionIdsByDaypart.morning.indexOf('every_friday_morning') !== -1)
  assert.ok(timeExpressionIdsByDaypart.afternoon.indexOf('every_afternoon') !== -1)
  assert.ok(timeExpressionIdsByDaypart.evening.indexOf('in_the_evenings') !== -1)
  assert.ok(timeExpressionIdsByDaypart.night.indexOf('at_night') !== -1)
  assert.equal(timeExpressionIdsByDaypart.night.indexOf('last_night'), -1)
  assert.equal(timeExpressionIdsByDaypart.night.indexOf('by_last_night'), -1)
  var all = []
  Object.keys(timeExpressionIdsByDaypart).forEach(function (part) {
    timeExpressionIdsByDaypart[part].forEach(function (id) {
      assert.equal(all.indexOf(id), -1, 'duplicate across dayparts: ' + id)
      all.push(id)
      assert.ok(getTime(id), 'unknown time expression id: ' + id)
    })
  })
  var blocked = timeExpressionIdsForBlockedDayparts(['morning'], ['three_times_a_month'])
  assert.ok(blocked.indexOf('every_friday_night') !== -1)
  assert.equal(blocked.indexOf('every_monday_morning'), -1)
  assert.equal(blocked.indexOf('three_times_a_month'), blocked.lastIndexOf('three_times_a_month'))
  assert.ok(blocked.indexOf('three_times_a_month') !== -1)
  assert.deepEqual(timeExpressionIdsForBlockedDayparts(['morning', 'afternoon', 'evening', 'night'], ['three_times_a_month']), ['three_times_a_month'])
})

check('verbRules governs and valueRules narrows only the remaining times', function () {
  var breakfastOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'i', verbId: 'have', timeId: null, timeText: '', complementId: 'meal_occasions__breakfast', durationId: 'none', infinitiveVerbId: null },
  })
  var breakfastIds = breakfastOut.availableTimes.map(function (t) { return t.id })
  assert.ok(breakfastIds.indexOf('in_the_morning') !== -1)
  assert.ok(breakfastIds.indexOf('every_day') !== -1)
  assert.equal(breakfastIds.indexOf('every_month'), -1) // verbRules (have)
  assert.equal(breakfastIds.indexOf('every_year'), -1) // verbRules (have)
  assert.equal(breakfastIds.indexOf('at_night'), -1) // valueRules (breakfast)
  assert.equal(breakfastIds.indexOf('every_night'), -1) // valueRules (breakfast)
  var breakfastDurationIds = breakfastOut.availableDurations.map(function (d) { return d.id })
  assert.equal(breakfastDurationIds.length, 0) // have + meal blocks duration

  var lunchOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'i', verbId: 'have', timeId: null, timeText: '', complementId: 'meal_occasions__lunch', durationId: 'none', infinitiveVerbId: null },
  })
  var lunchIds = lunchOut.availableTimes.map(function (t) { return t.id })
  assert.equal(lunchIds.indexOf('every_month'), -1) // verbRules still governs
  assert.equal(lunchIds.indexOf('at_night'), -1) // valueRules (lunch)
  assert.equal(lunchIds.indexOf('in_the_morning'), -1) // valueRules (lunch)
  assert.ok(lunchIds.indexOf('in_the_afternoon') !== -1) // lunch window
  var lunchDurationIds = lunchOut.availableDurations.map(function (d) { return d.id })
  assert.equal(lunchDurationIds.length, 0) // have + meal blocks duration

  // cook still gets meal duration rules (eat has no durations globally)
  var cookBreakfastOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'i', verbId: 'cook', timeId: null, timeText: '', complementId: 'meal_occasions__breakfast', durationId: 'none', infinitiveVerbId: null },
  })
  var cookBreakfastDurationIds = cookBreakfastOut.availableDurations.map(function (d) { return d.id })
  assert.equal(cookBreakfastDurationIds.indexOf('for_three_hours'), -1) // valueRules duration (breakfast)
  assert.equal(cookBreakfastDurationIds.indexOf('for_two_hours'), -1) // valueRules duration (breakfast)
  assert.ok(cookBreakfastDurationIds.indexOf('for_an_hour') !== -1)
})

check('valueRules cannot re-allow categories blocked by verbRules', function () {
  var complement = {
    verbRules: { have: { timeExpression: { allowCategories: ['time_of_day'] } } },
    valueRules: { timeExpression: { allowCategories: ['time_of_day', 'daily_frequency'] } },
  }
  var inTheMorning = getTime('in_the_morning')
  var everyMorning = getTime('every_morning')
  assert.equal(isTimeBlockedByVerbComplementRule(complement, 'have', inTheMorning), false)
  assert.equal(isTimeBlockedByVerbComplementRule(complement, 'have', everyMorning), true)
  assert.equal(isTimeBlockedByValueComplementRule(complement, inTheMorning), false)
  assert.equal(isTimeBlockedByValueComplementRule(complement, everyMorning), false)
  // verbRules runs first; valueRules only filters what remains
  var afterVerb = [inTheMorning, everyMorning].filter(function (t) {
    return !isTimeBlockedByVerbComplementRule(complement, 'have', t)
  })
  var afterValue = afterVerb.filter(function (t) {
    return !isTimeBlockedByValueComplementRule(complement, t)
  })
  assert.deepEqual(afterValue.map(function (t) { return t.id }), ['in_the_morning'])
})

check('requiresTimeReference blocks duration without time expression', function () {
  var duration = { id: 'for_eight_hours', requiresTimeReference: { present_simple: true } }
  assert.equal(isDurationTimeReferenceSatisfied(duration, 'present_simple', null), false)
  assert.equal(isDurationTimeReferenceSatisfied(duration, 'present_simple', 'every_day'), true)
  assert.equal(isDurationTimeReferenceSatisfied(duration, 'past_continuous', null), true)

  var globalDuration = { id: 'one_afternoon', requiresTimeReference: { global: true } }
  assert.equal(isDurationTimeReferenceSatisfied(globalDuration, 'present_simple', null), false)
  assert.equal(isDurationTimeReferenceSatisfied(globalDuration, 'past_continuous', null), false)
  assert.equal(isDurationTimeReferenceSatisfied(globalDuration, 'present_simple', 'every_monday'), true)
})

check('scoped requiresComplement applies only to allowed verbs', function () {
  var time = { id: 'this_month', expressionRules: { global: { complement: { required: { verbs: ['study'] } }, duration: { compatible: { categories: ['daily_duration_long', 'daily_duration_medium', 'daily_duration_short', 'general_duration_short', 'past_duration', 'specific_time_of_day', 'occurrence_frequency'] } } } } }
  assert.equal(requiresComplementFor(time, 'present_continuous', 'study'), true)
  assert.equal(requiresComplementFor(time, 'present_continuous', 'work'), false)

  var studyCombo = applyExpressionRules({ complementId: 'none', durationId: 'for_several_months' }, 'present_continuous', time, 'for_several_months', 'none', [{ id: 'none' }, { id: 'math' }], 'none', 'general_duration_long', 'study')
  assert.equal(studyCombo.durationId, 'none')
  assert.equal(studyCombo.complementId, 'math')

  var workCombo = applyExpressionRules({ complementId: 'none', durationId: 'for_several_months' }, 'present_continuous', time, 'for_several_months', 'none', [{ id: 'none' }, { id: 'math' }], 'none', 'general_duration_long', 'work')
  assert.equal(workCombo.durationId, 'none')
  assert.equal(workCombo.complementId, 'none')
})

check('pickTimeForDurationRequirement prefers available list, then complete list, then null', function () {
  var available = [
    { id: 'every_day', categoryId: 'daily_frequency', allowedTenses: ['present_simple'] },
  ]
  var complete = [
    { id: 'yesterday', categoryId: 'specific_past', allowedTenses: ['simple_past'] },
    { id: 'every_day', categoryId: 'daily_frequency', allowedTenses: ['present_simple'] },
  ]
  var picked = pickTimeForDurationRequirement(available, complete, 'present_simple', 'for_two_hours', 'general_duration_short', 'study', null)
  assert.equal(picked.id, 'every_day')

  var availableNoMatch = [
    { id: 'blocked', categoryId: 'blocked_cat', allowedTenses: ['present_simple'], expressionRules: { global: { duration: { compatible: { categories: ['daily_duration_long', 'daily_duration_medium', 'daily_duration_short', 'general_duration_long', 'past_duration', 'specific_time_of_day', 'occurrence_frequency'] } } } } },
  ]
  var completeWithFallback = [
    { id: 'blocked', categoryId: 'blocked_cat', allowedTenses: ['present_simple'], expressionRules: { global: { duration: { compatible: { categories: ['daily_duration_long', 'daily_duration_medium', 'daily_duration_short', 'general_duration_long', 'past_duration', 'specific_time_of_day', 'occurrence_frequency'] } } } } },
    { id: 'every_week', categoryId: 'periodic_frequency', allowedTenses: ['present_simple'] },
  ]
  var fallback = pickTimeForDurationRequirement(availableNoMatch, completeWithFallback, 'present_simple', 'for_two_hours', 'general_duration_short', 'study', null)
  assert.equal(fallback.id, 'every_week')

  var none = pickTimeForDurationRequirement(availableNoMatch, availableNoMatch, 'present_simple', 'for_two_hours', 'general_duration_short', 'study', null)
  assert.equal(none, null)
})

check('present_simple blocks bounded general durations with daily count and at night', function () {
  var twice = getTime('twice_a_day')
  var atNight = getTime('at_night')
  var everyMonth = getTime('every_month')
  assert.equal(isDurationCompatibleWithTime(twice, 'present_simple', 'for_three_days', 'general_duration_short', 'clean'), false)
  assert.equal(isDurationCompatibleWithTime(twice, 'present_simple', 'for_a_week', 'general_duration_short', 'clean'), false)
  assert.equal(isDurationCompatibleWithTime(twice, 'simple_past', 'for_three_days', 'general_duration_short', 'clean'), true)
  assert.equal(isDurationCompatibleWithTime(twice, 'present_simple', 'for_30_minutes', 'daily_duration_short', 'clean'), true)
  assert.equal(isDurationCompatibleWithTime(atNight, 'present_simple', 'for_three_days', 'general_duration_short', 'clean'), false)
  assert.equal(isDurationCompatibleWithTime(atNight, 'simple_past', 'for_three_days', 'general_duration_short', 'study'), true)
  assert.equal(isDurationCompatibleWithTime(atNight, 'present_simple', 'for_30_minutes', 'daily_duration_short', 'clean'), true)
  assert.equal(isDurationCompatibleWithTime(everyMonth, 'present_simple', 'for_three_days', 'general_duration_short', 'clean'), false)
  assert.equal(isDurationCompatibleWithTime(everyMonth, 'present_simple', 'for_a_week', 'general_duration_short', 'clean'), false)
})

check('specific_time_of_day duration is blocked for conflicting frequency time expressions', function () {
  var repeated = { id: 'twice_a_week', categoryId: 'repeated_frequency', expressionRules: { global: { duration: { compatible: { categories: ['daily_duration_long', 'general_duration_short', 'general_duration_long', 'past_duration', 'occurrence_frequency'] } } } } }
  var onceDaily = { id: 'once_a_day', categoryId: 'once_daily', expressionRules: { global: { duration: { compatible: { categories: ['daily_duration_medium', 'daily_duration_short', 'general_duration_short', 'general_duration_long', 'past_duration', 'occurrence_frequency'] } } } } }
  assert.equal(isDurationCompatibleWithTime(repeated, 'present_simple', 'one_morning', 'specific_time_of_day', 'study'), false)
  assert.equal(isDurationCompatibleWithTime(onceDaily, 'present_simple', 'one_morning', 'specific_time_of_day', 'study'), false)
})

check('deriveBuilderState exposes compatible duration ids when a time is selected', function () {
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    combination: {
      subjectId: 'i',
      verbId: 'study',
      timeId: 'in_the_evening',
      timeText: 'in the evening',
      complementId: 'none',
      durationId: 'none',
    },
  })
  assert.equal(!!out.time, true)
  assert.equal(!!out.compatibleDurationIds, true)
  assert.equal(out.compatibleDurationIds.none, true)
  // in_the_evening (time_of_day default) allows daily_duration_short and daily_duration_medium
  var hasShort = out.availableDurations.some(function (d) { return out.compatibleDurationIds[d.id] === true && (d.categoryId === 'daily_duration_short' || d.categoryId === 'daily_duration_medium') })
  assert.equal(hasShort, true)
  // daily_duration_long should not be marked compatible for in_the_evening default rule
  var hasLongMarked = out.availableDurations.some(function (d) { return out.compatibleDurationIds[d.id] === true && d.categoryId === 'daily_duration_long' })
  assert.equal(hasLongMarked, false)
  assert.equal(out.compatibleTimeIds, null)
})

check('deriveBuilderState exposes compatible time ids when a duration is selected and time has no value', function () {
  var out = deriveBuilderState({
    tenseId: 'past_continuous',
    combination: {
      subjectId: 'i',
      verbId: 'study',
      timeId: null,
      timeText: '',
      complementId: 'none',
      durationId: 'for_15_minutes',
    },
  })
  // for_15_minutes does not require a time reference, so time can remain none
  assert.equal(out.time, null)
  assert.equal(out.duration && out.duration.id, 'for_15_minutes')
  assert.equal(!!out.compatibleTimeIds, true)
  assert.equal(out.compatibleDurationIds, null)
  // all marked times must actually be compatible by rule
  Object.keys(out.compatibleTimeIds).forEach(function (id) {
    var t = out.availableTimes.filter(function (x) { return x.id === id })[0]
    if (!t) return
    assert.equal(isDurationCompatibleWithTime(t, 'past_continuous', 'for_15_minutes', out.duration.categoryId || null, 'study'), true)
  })
})

check('compatible.idsVerb allows only listed duration IDs for that verb', function () {
  var time = { expressionRules: { global: { duration: { compatible: { idsVerb: { run: ['for_two_hours'] }, categories: ['daily_duration_long'] } } } } }
  assert.equal(isDurationCompatibleWithTime(time, 'present_simple', 'for_two_hours', 'daily_duration_medium', 'run'), true)
  assert.equal(isDurationCompatibleWithTime(time, 'present_simple', 'for_one_hour', 'daily_duration_short', 'run'), false)
  // other verbs fall back to categories
  assert.equal(isDurationCompatibleWithTime(time, 'present_simple', 'for_nine_hours', 'daily_duration_long', 'study'), true)
  assert.equal(isDurationCompatibleWithTime(time, 'present_simple', 'for_two_hours', 'daily_duration_medium', 'study'), false)
})

check('deriveBuilderState blocks duration when verb.excludeDuration is true (first block)', function () {
  var verb = getVerb('work')
  var original = verb.excludeDuration
  verb.excludeDuration = true
  try {
    var out = deriveBuilderState({
      tenseId: 'simple_past',
      polarity: 'affirmative',
      combination: {
        subjectId: 'i',
        verbId: 'work',
        timeId: null,
        timeText: '',
        complementId: 'none',
        durationId: 'for_two_hours',
        infinitiveVerbId: null,
      },
    })
    assert.equal(out.combination.durationId, 'none')
    assert.deepEqual(out.availableDurations, [])
  } finally {
    if (original === undefined) delete verb.excludeDuration
    else verb.excludeDuration = original
  }
})

check('belong excludes duration', function () {
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'love', timeId: 'every_wednesday_evening', timeText: 'every Wednesday evening', complementId: 'none', durationId: 'for_thirty_minutes', infinitiveVerbId: 'belong' },
  })
  assert.equal(out.combination.durationId, 'none')
  assert.deepEqual(out.availableDurations, [])
})

check('know excludes duration', function () {
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'love', timeId: 'every_tuesday_afternoon', timeText: 'every Tuesday afternoon', complementId: 'none', durationId: 'for_three_hours', infinitiveVerbId: 'know' },
  })
  assert.equal(out.combination.durationId, 'none')
  assert.deepEqual(out.availableDurations, [])
})

check('believe requires complement, excludes duration, and is excluded as love infinitive', function () {
  var believe = getVerb('believe')
  assert.equal(believe.requiresComplement, true)
  assert.equal(believe.excludeDuration, true)
  assert.ok((getVerb('love').infinitiveExcluded || []).indexOf('believe') !== -1)
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'love', timeId: null, timeText: '', complementId: 'none', durationId: 'for_a_few_minutes', infinitiveVerbId: 'believe' },
  })
  assert.equal(out.availableComplements.some(function (c) { return c.id === 'none' }), false)
  assert.ok(out.availableComplements.some(function (c) { return c.baseId === 'story' }))
  assert.equal(out.combination.durationId, 'none')
  assert.equal(out.combination.timeId, null)
})

check('prefer requires complement and excludes duration', function () {
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'prefer', timeId: 'every_day', timeText: 'every day', complementId: 'none', durationId: 'for_three_hours', infinitiveVerbId: null },
  })
  assert.equal(out.availableComplements.some(function (c) { return c.id === 'none' }), false)
  assert.ok(out.availableComplements.some(function (c) { return c.baseId === 'hobbies' }))
  assert.equal(out.combination.durationId, 'none')
  assert.deepEqual(out.availableDurations, [])
})

check('main verb is not filtered by time when infinitive carries the time rule', function () {
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: {
      subjectId: 'he',
      verbId: 'love',
      timeId: 'every_day',
      timeText: 'every day',
      complementId: 'meal_occasions__breakfast',
      durationId: 'for_an_hour',
      infinitiveVerbId: 'cook',
    },
  })
  assert.equal(out.combination.verbId, 'love')
  assert.equal(out.combination.infinitiveVerbId, 'cook')
  assert.equal(out.combination.complementId, 'meal_occasions__breakfast')
  assert.ok(out.availableVerbs.some(function (v) { return v.id === 'love' }))
})

check('love takes infinitive and uses infinitive verb for time/complement rules', function () {
  var love = getVerb('love')
  assert.equal(love.takesInfinitive, true)
  assert.equal(love.requiresComplement, true)

  var withoutInf = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'i', verbId: 'love', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(withoutInf.availableComplements.some(function (c) { return c.id === 'none' }), false)
  assert.equal(withoutInf.availableTimes.length, 0)

  var withInf = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'i', verbId: 'love', timeId: 'every_week', timeText: 'every week', complementId: 'none', durationId: 'none', infinitiveVerbId: 'travel' },
  })
  assert.equal(withInf.availableComplements.some(function (c) { return c.id === 'none' }), true)
  assert.ok(withInf.availableTimes.some(function (t) { return t.id === 'every_week' }))
  assert.equal(withInf.combination.timeId, 'every_week')
})

check('transitive verbs require and receive a complement', function () {
  var required = ['cancel', 'see', 'want', 'tell', 'submit', 'receive', 'promise', 'refuse', 'know', 'own', 'belong', 'exacerbate']
  required.forEach(function (id) {
    assert.equal(getVerb(id).requiresComplement, true, id + ' should require a complement')
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'she', verbId: id, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.equal(out.availableComplements.some(function (c) { return c.id === 'none' }), false, id + ' should not allow none')
    assert.ok(out.availableComplements.some(function (c) { return c.id !== 'none' }), id + ' should have a complement')
  })
})

check('as_profession attaches to practice/serve/train/qualify and uses as + subject agreement', function () {
  ['practice', 'serve', 'train', 'qualify'].forEach(function (verbId) {
    var singular = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'she', verbId: verbId, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.ok(singular.availableComplements.some(function (c) { return c.text === 'as a pharmacist' }), verbId + ' should offer singular role')
    assert.equal(singular.availableComplements.some(function (c) { return c.text === 'as pharmacists' }), false, verbId + ' should not offer plural role for singular subject')

    var plural = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'we', verbId: verbId, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.ok(plural.availableComplements.some(function (c) { return c.text === 'as pharmacists' }), verbId + ' should offer plural role')
    assert.equal(plural.availableComplements.some(function (c) { return c.text === 'as a pharmacist' }), false, verbId + ' should not offer singular role for plural subject')
  })
})

check('country destinations use to for travel/fly/return but not visit', function () {
  ['travel', 'fly', 'move', 'return'].forEach(function (id) {
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'she', verbId: id, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    var countryComps = out.availableComplements.filter(function (c) { return c.id !== 'none' })
    assert.ok(countryComps.some(function (c) { return c.text === 'to Iceland' }), id + ' should offer to Iceland')
    assert.equal(countryComps.some(function (c) { return c.text === 'Iceland' }), false, id + ' should not offer bare Iceland')
  })
  var visit = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'visit', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(visit.availableComplements.some(function (c) { return c.text === 'Iceland' }))
  assert.equal(visit.availableComplements.some(function (c) { return c.text === 'to Iceland' }), false)
})

check('love blocks indefinite singular articles but keeps plural and definite forms', function () {
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'love', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(out.availableComplements.some(function (c) { return c.id === 'movie__a' }), false)
  assert.equal(out.availableComplements.some(function (c) { return c.id === 'book__a' }), false)
  assert.ok(out.availableComplements.some(function (c) { return c.id === 'movie__the' }))
  assert.ok(out.availableComplements.some(function (c) { return c.id === 'movie__plural' }))
  assert.ok(out.availableComplements.some(function (c) { return c.baseId === 'music' }))
})

check('definite email/song are blocked with habitual time expressions', function () {
  var emailThe = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'write', timeId: 'every_morning', timeText: 'every morning', complementId: 'email__the', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(emailThe.availableTimes.some(function (t) { return t.id === 'every_morning' }), false)
  var emailPlural = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'write', timeId: 'every_morning', timeText: 'every morning', complementId: 'email__plural', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(emailPlural.availableTimes.some(function (t) { return t.id === 'every_morning' }))
  var songThe = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'compose', timeId: 'every_morning', timeText: 'every morning', complementId: 'song__the', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(songThe.availableTimes.some(function (t) { return t.id === 'every_morning' }), false)
})

check('buy/sell house and buy car block short durations while other car verbs keep them', function () {
  var sellHouse = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'sell', timeId: null, timeText: '', complementId: 'house__a', durationId: 'for_a_few_minutes', infinitiveVerbId: null },
  })
  assert.equal(sellHouse.combination.durationId, 'none')
  assert.equal(sellHouse.availableDurations.some(function (d) { return d.id === 'for_a_few_minutes' }), false)

  var buyCar = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'buy', timeId: null, timeText: '', complementId: 'car__a', durationId: 'for_an_hour', infinitiveVerbId: null },
  })
  assert.equal(buyCar.combination.durationId, 'none')
  assert.equal(buyCar.availableDurations.some(function (d) { return d.id === 'for_an_hour' }), false)

  var fixCar = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'fix', timeId: null, timeText: '', complementId: 'car__a', durationId: 'for_an_hour', infinitiveVerbId: null },
  })
  assert.ok(fixCar.availableDurations.some(function (d) { return d.id === 'for_an_hour' }))
})

check('depart, promise, refuse, own and want exclude durations', function () {
  ;['depart', 'promise', 'refuse', 'own', 'want'].forEach(function (id) {
    assert.equal(getVerb(id).excludeDuration, true, id + ' should exclude duration')
  })
})

check('would_like is not offered as an infinitive', function () {
  assert.equal(getVerb('would_like').noInfinitive, true)
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'love', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(out.availableInfinitiveVerbs.some(function (v) { return v.id === 'would_like' }), false)
})

check('room possessive follows the subject instead of hardcoded my', function () {
  var theyOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'decorate', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(theyOut.availableComplements.some(function (c) { return c.text === 'their room' }))
  assert.equal(theyOut.availableComplements.some(function (c) { return c.text === 'my room' }), false)

  var iOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'i', verbId: 'decorate', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(iOut.availableComplements.some(function (c) { return c.text === 'my room' }))
})

check('expect, mean, undermine, update and rent require and receive complements', function () {
  ;['expect', 'mean', 'undermine', 'update', 'rent'].forEach(function (id) {
    assert.equal(getVerb(id).requiresComplement, true, id + ' should require a complement')
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'they', verbId: id, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.equal(out.availableComplements.some(function (c) { return c.id === 'none' }), false, id + ' should not allow none')
    assert.ok(out.availableComplements.some(function (c) { return c.id !== 'none' }), id + ' should have a complement')
  })
})

check('receive excludes duration', function () {
  assert.equal(getVerb('receive').excludeDuration, true)
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'receive', timeId: null, timeText: '', complementId: 'message__a', durationId: 'for_a_week', infinitiveVerbId: null },
  })
  assert.equal(out.combination.durationId, 'none')
  assert.deepEqual(out.availableDurations, [])
})

check('complete task blocks long durations but keeps daily ones', function () {
  var taskComp = getComplement('task__a')
  assert.ok(taskComp)
  assert.equal(isDurationBlockedByVerbComplementRule(taskComp, 'complete', { id: 'for_a_month', categoryId: 'month_duration_long' }), true)
  assert.equal(isDurationBlockedByVerbComplementRule(taskComp, 'complete', { id: 'for_three_days', categoryId: 'general_duration_short' }), true)
  assert.equal(isDurationBlockedByVerbComplementRule(taskComp, 'complete', { id: 'for_an_hour', categoryId: 'daily_duration_short' }), false)
})

check('special_occasions blocks multi-day durations but keeps same-day ones', function () {
  var christmas = getTime('at_christmas_every_year')
  assert.ok(christmas)
  assert.equal(isDurationCompatibleWithTime(christmas, 'present_simple', 'for_three_days', 'general_duration_short', 'decide'), false)
  assert.equal(isDurationCompatibleWithTime(christmas, 'present_simple', 'for_a_month', 'month_duration_long', 'plan'), false)
  assert.equal(isDurationCompatibleWithTime(christmas, 'present_simple', 'for_nine_hours', 'daily_duration_long', 'sleep'), true)
})

check('country destinations block daily durations but keep multi-day ones', function () {
  var destComp = getComplement('country_destination__to_cambodia')
  assert.ok(destComp)
  assert.equal(isDurationBlockedByVerbComplementRule(destComp, 'travel', { id: 'for_15_minutes', categoryId: 'daily_duration_short' }), true)
  assert.equal(isDurationBlockedByVerbComplementRule(destComp, 'move', { id: 'for_two_hours', categoryId: 'daily_duration_medium' }), true)
  assert.equal(isDurationBlockedByVerbComplementRule(destComp, 'travel', { id: 'for_three_days', categoryId: 'general_duration_short' }), false)
})

check('country destinations block daily time expressions but keep less frequent ones', function () {
  var destComp = getComplement('country_destination__to_cambodia')
  assert.ok(destComp)
  ;['travel', 'fly', 'move', 'return'].forEach(function (verbId) {
    ;['every_day', 'every_night', 'every_morning', 'every_afternoon', 'every_evening', 'twice_a_day', 'in_the_mornings', 'in_the_afternoons', 'in_the_evenings', 'once_a_day', 'every_two_days', 'every_other_night'].forEach(function (timeId) {
      assert.equal(isTimeBlockedByVerbComplementRule(destComp, verbId, getTime(timeId)), true, verbId + ' should block ' + timeId)
    })
    ;['every_year', 'every_month', 'every_week', 'every_weekend', 'every_monday', 'once_a_week', 'in_the_morning', 'at_night'].forEach(function (timeId) {
      assert.equal(isTimeBlockedByVerbComplementRule(destComp, verbId, getTime(timeId)), false, verbId + ' should keep ' + timeId)
    })
  })
})

check('possessive complements follow the subject for window, family, friend, grandparents and relatives', function () {
  ;[
    { verbId: 'close', subjectId: 'he', expected: 'his window', forbidden: 'my window' },
    { verbId: 'close', subjectId: 'she', expected: 'her window', forbidden: 'my window' },
    { verbId: 'close', subjectId: 'they', expected: 'their window', forbidden: 'my window' },
    { verbId: 'call', subjectId: 'he', expected: 'his grandparents', forbidden: 'my grandparents' },
    { verbId: 'call', subjectId: 'i', expected: 'my family', forbidden: 'their family' },
  ].forEach(function (testCase) {
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: testCase.subjectId, verbId: testCase.verbId, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.ok(out.availableComplements.some(function (c) { return c.text === testCase.expected }), testCase.expected)
    assert.equal(out.availableComplements.some(function (c) { return c.text === testCase.forbidden }), false, testCase.forbidden)
  })
})

check('remember, decide, answer, ask, listen, sell, repeat, fix, lock and unlock require complements', function () {
  ;['remember', 'decide', 'answer', 'ask', 'listen', 'sell', 'repeat', 'fix', 'lock', 'unlock'].forEach(function (id) {
    assert.equal(getVerb(id).requiresComplement, true, id + ' should require a complement')
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'they', verbId: id, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.equal(out.availableComplements.some(function (c) { return c.id === 'none' }), false, id + ' should not allow none')
    assert.ok(out.availableComplements.some(function (c) { return c.id !== 'none' }), id + ' should have a complement')
  })
})

check('arrive and send exclude duration', function () {
  assert.equal(getVerb('arrive').excludeDuration, true)
  assert.equal(getVerb('send').excludeDuration, true)
  ;['arrive', 'send'].forEach(function (id) {
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'they', verbId: id, timeId: null, timeText: '', complementId: 'message__a', durationId: 'for_an_hour', infinitiveVerbId: null },
    })
    assert.equal(out.combination.durationId, 'none', id + ' should clear duration')
    assert.deepEqual(out.availableDurations, [], id + ' should have no durations')
  })
})

check('decide excludes duration', function () {
  assert.equal(getVerb('decide').excludeDuration, true)
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'decide', timeId: null, timeText: '', complementId: 'decision__on_a_plan', durationId: 'for_two_hours', infinitiveVerbId: null },
  })
  assert.equal(out.combination.durationId, 'none')
  assert.deepEqual(out.availableDurations, [])
})

check('new complements for remember, decide and listen load correctly', function () {
  var rememberOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'he', verbId: 'remember', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(rememberOut.availableComplements.some(function (c) { return c.text === 'his childhood' }))

  var decideOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'decide', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(decideOut.availableComplements.some(function (c) { return c.text === 'on a plan' }))

  var listenOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'listen', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(listenOut.availableComplements.some(function (c) { return c.text === 'to music' }))
})

check('love excludes unnatural infinitives but keeps natural activities', function () {
  var love = getVerb('love')
  var excluded = love.infinitiveExcluded || []
  ;['want', 'need', 'know', 'understand', 'mean', 'own', 'belong', 'hope', 'expect', 'agree', 'wait', 'depart', 'enjoy', 'promise'].forEach(function (id) {
    assert.ok(excluded.indexOf(id) !== -1, id + ' should be excluded from love infinitives')
  })
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'love', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  ;['want', 'need', 'know', 'understand', 'mean', 'own', 'belong', 'hope', 'expect', 'agree', 'wait', 'depart', 'enjoy', 'promise'].forEach(function (id) {
    assert.equal(out.availableInfinitiveVerbs.some(function (v) { return v.id === id }), false, id + ' should not be a love infinitive')
  })
  ;['study', 'travel', 'read', 'write', 'swim', 'cook', 'have', 'be', 'plan', 'decide', 'remember', 'own'].forEach(function (id) {
    if (id === 'own') return
    assert.ok(out.availableInfinitiveVerbs.some(function (v) { return v.id === id }), id + ' should remain available')
  })
})

check('go excludes stative, enjoyment and be verbs from its purpose infinitives', function () {
  var go = getVerb('go')
  assert.equal(go.takesInfinitive, true)
  var excluded = go.infinitiveExcluded || []
  ;['need', 'like', 'hate', 'love', 'want', 'know', 'understand', 'enjoy', 'be'].forEach(function (id) {
    assert.ok(excluded.indexOf(id) !== -1, id + ' should be excluded from go infinitives')
  })
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'i', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  ;['need', 'like', 'hate', 'love', 'want', 'know', 'understand', 'enjoy', 'be'].forEach(function (id) {
    assert.equal(out.availableInfinitiveVerbs.some(function (v) { return v.id === id }), false, id + ' should not be a go infinitive')
  })
  ;['see', 'buy', 'visit', 'eat'].forEach(function (id) {
    assert.ok(out.availableInfinitiveVerbs.some(function (v) { return v.id === id }), id + ' should remain available')
  })
})

check('look_at and order require a complement, including as go infinitives', function () {
  ;['look_at', 'order'].forEach(function (id) {
    assert.equal(getVerb(id).requiresComplement, true, id + ' should require a complement')
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'i', verbId: id, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.equal(out.availableComplements.some(function (c) { return c.id === 'none' }), false, id + ' should not allow none')
    assert.ok(out.availableComplements.some(function (c) { return c.id !== 'none' }), id + ' should have a complement')
  })
  ;['look_at', 'order'].forEach(function (id) {
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'i', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: id },
    })
    assert.equal(out.availableComplements.some(function (c) { return c.id === 'none' }), false, 'go + ' + id + ' should not allow none')
    assert.ok(out.availableComplements.some(function (c) { return c.id !== 'none' }), 'go + ' + id + ' should have a complement')
  })
})

check('do and save require a complement, including as go infinitives', function () {
  ;['do', 'save'].forEach(function (id) {
    assert.equal(getVerb(id).requiresComplement, true, id + ' should require a complement')
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'you', verbId: id, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.equal(out.availableComplements.some(function (c) { return c.id === 'none' }), false, id + ' should not allow none')
    assert.ok(out.availableComplements.some(function (c) { return c.id !== 'none' }), id + ' should have a complement')
  })
  ;['do', 'save'].forEach(function (id) {
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'you', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: id },
    })
    assert.equal(out.availableComplements.some(function (c) { return c.id === 'none' }), false, 'go + ' + id + ' should not allow none')
    assert.ok(out.availableComplements.some(function (c) { return c.id !== 'none' }), 'go + ' + id + ' should have a complement')
  })
})

check('profession blocks duration with be', function () {
  var profession = getComplement('profession')
  assert.equal(isDurationBlockedByVerbComplementRule(profession, 'be', { id: 'for_an_hour', categoryId: 'daily_duration_short' }), true)
})

check('go excludes point/body/valency verbs but keeps purposeful infinitives', function () {
  var go = getVerb('go')
  var excluded = go.infinitiveExcluded || []
  ;['get_up', 'stand', 'stand_up', 'sit_down', 'stop', 'hurry', 'resign', 'skip', 'exacerbate'].forEach(function (id) {
    assert.ok(excluded.indexOf(id) !== -1, id + ' should be excluded from go infinitives')
  })
  ;['inveigh', 'mix', 'decrease', 'buy', 'close', 'cancel'].forEach(function (id) {
    assert.equal(excluded.indexOf(id), -1, id + ' should remain available as go infinitive')
  })
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  ;['get_up', 'stand', 'stand_up', 'sit_down', 'stop', 'hurry', 'resign', 'skip', 'exacerbate'].forEach(function (id) {
    assert.equal(out.availableInfinitiveVerbs.some(function (v) { return v.id === id }), false, id + ' should not be a go infinitive')
  })
})

check('punctual verbs exclude durations in main and go-infinitive forms', function () {
  ;['skip', 'hurry', 'resign', 'close', 'cancel', 'exacerbate'].forEach(function (id) {
    assert.equal(getVerb(id).excludeDuration, true, id + ' should exclude duration')
    var main = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'they', verbId: id, timeId: 'every_night', timeText: 'every night', complementId: 'none', durationId: 'for_an_hour', infinitiveVerbId: null },
    })
    assert.equal(main.combination.durationId, 'none', id + ' main duration should clear')
    assert.equal(main.availableDurations.length, 0, id + ' main should have no durations')
    var asInfinitive = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'they', verbId: 'go', timeId: 'every_night', timeText: 'every night', complementId: 'none', durationId: 'for_15_minutes', infinitiveVerbId: id },
    })
    assert.equal(asInfinitive.combination.durationId, 'none', 'go + ' + id + ' duration should clear')
    assert.equal(asInfinitive.availableDurations.length, 0, 'go + ' + id + ' should have no durations')
  })
  var walk = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'walk', timeId: 'every_night', timeText: 'every night', complementId: 'none', durationId: 'for_an_hour', infinitiveVerbId: null },
  })
  assert.equal(walk.combination.durationId, 'for_an_hour')
})

check('inveigh, mix and decrease require and receive complements in main and go forms', function () {
  var expected = { inveigh: 'against injustice', mix: 'ingredients', decrease: 'their spending' }
  Object.keys(expected).forEach(function (id) {
    assert.equal(getVerb(id).requiresComplement, true, id + ' should require a complement')
    var main = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'they', verbId: id, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.equal(main.availableComplements.some(function (c) { return c.id === 'none' }), false, id + ' main should not allow none')
    assert.ok(main.availableComplements.some(function (c) { return c.text === expected[id] }), id + ' main should offer ' + expected[id])
    var asInfinitive = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'they', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: id },
    })
    assert.equal(asInfinitive.availableComplements.some(function (c) { return c.id === 'none' }), false, 'go + ' + id + ' should not allow none')
    assert.ok(asInfinitive.availableComplements.some(function (c) { return c.text === expected[id] }), 'go + ' + id + ' should offer ' + expected[id])
  })
})

check('definite book with time_of_day is blocked while indefinite article remains', function () {
  var definite = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'go', timeId: 'in_the_morning', timeText: 'in the morning', complementId: 'book__the', durationId: 'none', infinitiveVerbId: 'buy' },
  })
  assert.equal(definite.availableTimes.some(function (t) { return t.id === 'in_the_morning' }), false)
  assert.notEqual(definite.combination.timeId, 'in_the_morning')
  var indefinite = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'go', timeId: 'in_the_morning', timeText: 'in the morning', complementId: 'book__a', durationId: 'none', infinitiveVerbId: 'buy' },
  })
  assert.ok(indefinite.availableTimes.some(function (t) { return t.id === 'in_the_morning' }))
  assert.equal(indefinite.combination.timeId, 'in_the_morning')
})

check('skip no longer combines with fruits or vegetables but keeps meal occasions', function () {
  ;['fruits', 'vegetables', 'vegetables_uncountable'].forEach(function (id) {
    assert.equal((getComplement(id).verbs || []).indexOf('skip'), -1, 'skip should not be offered for ' + id)
  })
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'skip', timeId: 'every_night', timeText: 'every night', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(out.availableComplements.some(function (c) { return c.baseId === 'fruits' || c.baseId === 'vegetables' || c.baseId === 'vegetables_uncountable' }), false)
  assert.ok(out.availableComplements.some(function (c) { return c.baseId === 'meal_occasions' }))
})

check('go excludes non-purpose/eventive verbs but keeps purposeful action infinitives', function () {
  var go = getVerb('go')
  var excluded = go.infinitiveExcluded || []
  ;['concede', 'dissemble', 'promise', 'receive', 'wake_up', 'live', 'drop_out'].forEach(function (id) {
    assert.ok(excluded.indexOf(id) !== -1, id + ' should be excluded from go infinitives')
  })
  ;['boil', 'adapt', 'develop', 'grow', 'begin', 'finish', 'publish', 'give', 'follow', 'pour', 'offer', 'cut', 'claim', 'cook'].forEach(function (id) {
    assert.equal(excluded.indexOf(id), -1, id + ' should remain available as go infinitive')
  })
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  ;['concede', 'dissemble', 'promise', 'receive', 'wake_up', 'live', 'drop_out'].forEach(function (id) {
    assert.equal(out.availableInfinitiveVerbs.some(function (v) { return v.id === id }), false, id + ' should not be a go infinitive')
  })
})

check('reported go-purpose verbs require complements in main and go-infinitive forms', function () {
  var expected = {
    boil: 'water',
    adapt: 'to new situations',
    develop: 'a project',
    grow: 'plants',
    begin: 'a project',
    give: 'gifts',
    follow: 'the news',
    cut: 'wood',
  }
  Object.keys(expected).forEach(function (id) {
    assert.equal(getVerb(id).requiresComplement, true, id + ' should require a complement')
    var main = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'they', verbId: id, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.equal(main.availableComplements.some(function (c) { return c.id === 'none' }), false, id + ' main should not allow none')
    assert.ok(main.availableComplements.some(function (c) { return c.text === expected[id] }), id + ' main should offer ' + expected[id])
    var asInfinitive = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'they', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: id },
    })
    assert.equal(asInfinitive.availableComplements.some(function (c) { return c.id === 'none' }), false, 'go + ' + id + ' should not allow none')
    assert.ok(asInfinitive.availableComplements.some(function (c) { return c.text === expected[id] }), 'go + ' + id + ' should offer ' + expected[id])
  })
})

check('offer and claim require possessive complements but keep infinitive purpose uses', function () {
  ;['offer', 'claim'].forEach(function (id) {
    assert.equal(getVerb(id).requiresComplement, true, id + ' should require a complement')
    var main = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'he', verbId: id, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.equal(main.availableComplements.some(function (c) { return c.id === 'none' }), false, id + ' main should not allow none')
    assert.ok(main.availableComplements.some(function (c) { return /^(his|her|their|your|my|our) (services|help|support|prize|reward|refund|package)$/.test(c.text) }), id + ' should offer possessive complement')
    var asInfinitive = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'he', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: id },
    })
    assert.equal(asInfinitive.availableComplements.some(function (c) { return c.id === 'none' }), false, 'go + ' + id + ' should not allow none')
  })
  // offer/claim still take infinitives: when used as main verb with infinitive, complement belongs to infinitive verb
  var offerWithInf = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'he', verbId: 'offer', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: 'help' },
  })
  assert.ok(offerWithInf.availableComplements.some(function (c) { return c.id === 'none' }), 'offer to help should still allow none (infinitive controls complement)')
})

check('punctual/result verbs exclude durations in main and go-infinitive forms', function () {
  ;['finish', 'publish', 'grow', 'begin', 'live', 'drop_out', 'claim'].forEach(function (id) {
    assert.equal(getVerb(id).excludeDuration, true, id + ' should exclude duration')
    var main = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'they', verbId: id, timeId: 'every_night', timeText: 'every night', complementId: 'none', durationId: 'for_an_hour', infinitiveVerbId: null },
    })
    assert.equal(main.combination.durationId, 'none', id + ' main duration should clear')
    assert.equal(main.availableDurations.length, 0, id + ' main should have no durations')
    var asInfinitive = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'they', verbId: 'go', timeId: 'every_night', timeText: 'every night', complementId: 'none', durationId: 'for_15_minutes', infinitiveVerbId: id },
    })
    assert.equal(asInfinitive.combination.durationId, 'none', 'go + ' + id + ' duration should clear')
    assert.equal(asInfinitive.availableDurations.length, 0, 'go + ' + id + ' should have no durations')
  })
  var pour = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'they', verbId: 'pour', timeId: 'every_night', timeText: 'every night', complementId: 'none', durationId: 'for_an_hour', infinitiveVerbId: null },
  })
  assert.equal(pour.combination.durationId, 'for_an_hour')
})

check('vegetables block long cooking durations but allow short ones', function () {
  ;['zucchini','carrot','spinach','lettuce'].forEach(function (value) {
    var baseId = (value === 'spinach' || value === 'lettuce' || value === 'broccoli') ? 'vegetables_uncountable' : 'vegetables'
    var id = baseId + '__' + value + (baseId === 'vegetables' ? '__a' : '')
    var comp = getComplement(id, { id: 'he' })
    assert.ok(comp, 'complement should exist for ' + value)
    assert.equal(isDurationBlockedByValueComplementRule(comp, { id: 'for_four_hours', categoryId: 'daily_duration_medium' }), true, value + ' should block 4 hours')
    assert.equal(isDurationBlockedByValueComplementRule(comp, { id: 'for_two_hours', categoryId: 'daily_duration_medium' }), true, value + ' should block 2 hours')
    assert.equal(isDurationBlockedByValueComplementRule(comp, { id: 'for_30_minutes', categoryId: 'daily_duration_short' }), false, value + ' should allow 30 minutes')
  })
  var out = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'he', verbId: 'cook', timeId: 'every_other_night', timeText: 'every other night', complementId: 'vegetables__zucchini__a', durationId: 'for_four_hours', infinitiveVerbId: null },
  })
  assert.notEqual(out.combination.durationId, 'for_four_hours')
  assert.equal(out.availableDurations.some(function (d) { return d.id === 'for_four_hours' || d.id === 'for_three_hours' || d.id === 'for_two_hours' }), false)
  assert.ok(out.availableDurations.some(function (d) { return d.id === 'for_30_minutes' }))
})


check('reported punctual verbs exclude duration in main and go-infinitive forms (new batch)', function () {
  ;['open', 'smile', 'break_down', 'order', 'leave', 'unlock', 'save'].forEach(function (id) {
    assert.equal(getVerb(id).excludeDuration, true, id + ' should exclude duration')
    var main = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'she', verbId: id, timeId: 'every_night', timeText: 'every night', complementId: 'none', durationId: 'for_four_hours', infinitiveVerbId: null },
    })
    assert.equal(main.combination.durationId, 'none', id + ' main duration should clear')
    assert.equal(main.availableDurations.length, 0, id + ' main should have no durations')
    var asInf = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'she', verbId: 'go', timeId: 'every_night', timeText: 'every night', complementId: 'none', durationId: 'for_15_minutes', infinitiveVerbId: id },
    })
    assert.equal(asInf.combination.durationId, 'none', 'go + ' + id + ' duration should clear')
    assert.equal(asInf.availableDurations.length, 0, 'go + ' + id + ' should have no durations')
  })
  // nearby allowed cases
  var prepareFood = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'prepare', timeId: 'every_night', timeText: 'every night', complementId: 'food__food', durationId: 'for_two_hours', infinitiveVerbId: null },
  })
  assert.equal(prepareFood.combination.durationId, 'for_two_hours', 'prepare food should keep duration')
  var writeDoc = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'write', timeId: 'every_night', timeText: 'every night', complementId: 'document__a', durationId: 'for_four_hours', infinitiveVerbId: null },
  })
  assert.equal(writeDoc.combination.durationId, 'for_four_hours', 'write a document should keep duration')
})

check('reported verbs require complements in main and go-infinitive forms (new batch)', function () {
  var expected = {
    start: 'a project',
    diminish: 'the noise',
    refrain: 'from smoking',
    improve: 'her English',
    pretend: 'to be someone else',
  }
  Object.keys(expected).forEach(function (id) {
    assert.equal(getVerb(id).requiresComplement, true, id + ' should require a complement')
    var main = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'she', verbId: id, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.equal(main.availableComplements.some(function (c) { return c.id === 'none' }), false, id + ' main should not allow none')
    assert.ok(main.availableComplements.some(function (c) { return c.text === expected[id] }), id + ' main should offer ' + expected[id] + ' got: ' + main.availableComplements.map(function(c){return c.text}).slice(0,5).join('|'))
    var asInf = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'she', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: id },
    })
    assert.equal(asInf.availableComplements.some(function (c) { return c.id === 'none' }), false, 'go + ' + id + ' should not allow none')
    assert.ok(asInf.availableComplements.some(function (c) { return c.text === expected[id] }), 'go + ' + id + ' should offer ' + expected[id])
  })
  // pretend still takes infinitives: when main verb has infinitive, complement belongs to infinitive verb
  var pretendWithInf = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'pretend', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: 'sleep' },
  })
  assert.ok(pretendWithInf.availableComplements.some(function (c) { return c.id === 'none' }), 'pretend to sleep should still allow none (infinitive controls complement)')
})

check('go excludes leave and break_down but keeps open/order/smile/start/improve/pretend/unlock/diminish/refrain/save as purpose infinitives', function () {
  var go = getVerb('go')
  var excluded = go.infinitiveExcluded || []
  ;['leave', 'break_down'].forEach(function (id) {
    assert.ok(excluded.indexOf(id) !== -1, id + ' should be excluded from go infinitives')
  })
  ;['open', 'order', 'smile', 'start', 'improve', 'pretend', 'unlock', 'diminish', 'refrain', 'save', 'ask'].forEach(function (id) {
    assert.equal(excluded.indexOf(id), -1, id + ' should remain available as go infinitive')
  })
})

check('singular question blocks all durations but plural questions remain allowed', function () {
  var singularA = getComplement('question__a', { id: 'she' })
  var singularThe = getComplement('question__the', { id: 'she' })
  var plural = getComplement('question__plural', { id: 'she' })
  assert.equal(isDurationCompatibleWithComplement(singularA, { id: 'for_four_hours', categoryId: 'daily_duration_medium' }), false, 'a question should block 4 hours')
  assert.equal(isDurationCompatibleWithComplement(singularThe, { id: 'for_15_minutes', categoryId: 'daily_duration_short' }), false, 'the question should block 15 minutes')
  assert.equal(isDurationCompatibleWithComplement(plural, { id: 'for_four_hours', categoryId: 'daily_duration_medium' }), true, 'questions should allow 4 hours')
  var outSingular = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'ask', timeId: null, timeText: '', complementId: 'question__the', durationId: 'for_four_hours', infinitiveVerbId: null },
  })
  assert.notEqual(outSingular.combination.durationId, 'for_four_hours')
  assert.equal(outSingular.availableDurations.length, 0, 'singular question should expose no durations')
  var outPlural = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'ask', timeId: null, timeText: '', complementId: 'question__plural', durationId: 'for_four_hours', infinitiveVerbId: null },
  })
  assert.equal(outPlural.combination.durationId, 'for_four_hours')
  assert.ok(outPlural.availableDurations.some(function (d) { return d.id === 'for_four_hours' }))
})

check('consolidate requires complement in main and go-infinitive forms', function () {
  assert.equal(getVerb('consolidate').requiresComplement, true)
  var main = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'you', verbId: 'consolidate', timeId: 'every_sunday_morning', timeText: 'every Sunday morning', complementId: 'none', durationId: 'for_30_minutes', infinitiveVerbId: null },
  })
  assert.equal(main.availableComplements.some(function (c) { return c.id === 'none' }), false)
  assert.ok(main.availableComplements.some(function (c) { return c.text === 'your work' }), 'expected your work, got: ' + main.availableComplements.map(function(c){return c.text}).join('|'))
  var asInf = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'you', verbId: 'go', timeId: 'every_sunday_morning', timeText: 'every Sunday morning', complementId: 'none', durationId: 'for_30_minutes', infinitiveVerbId: 'consolidate' },
  })
  assert.equal(asInf.availableComplements.some(function (c) { return c.id === 'none' }), false)
  assert.ok(asInf.availableComplements.some(function (c) { return c.text === 'your work' }))
})

check('achieve goal blocks time expressions in main and go-infinitive forms', function () {
  var main = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'you', verbId: 'achieve', timeId: 'every_wednesday_afternoon', timeText: 'every Wednesday afternoon', complementId: 'goal__the', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(main.combination.timeId, null, 'achieve+goal should clear time')
  assert.equal(main.availableTimes.length, 0, 'achieve+goal should expose no times')
  var asInf = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'you', verbId: 'go', timeId: 'every_wednesday_afternoon', timeText: 'every Wednesday afternoon', complementId: 'goal__the', durationId: 'none', infinitiveVerbId: 'achieve' },
  })
  assert.equal(asInf.combination.timeId, null, 'go+achieve+goal should clear time')
  assert.equal(asInf.availableTimes.length, 0, 'go+achieve+goal should expose no times')
  // nearby allowed case: work toward project still allows weekday times
  var work = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'you', verbId: 'work', timeId: 'every_wednesday_afternoon', timeText: 'every Wednesday afternoon', complementId: 'work_on_project__a', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(work.combination.timeId, 'every_wednesday_afternoon')
})

check('make no longer offers fruits but keeps juice and other food complements', function () {
  var main = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'you', verbId: 'make', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(main.availableComplements.some(function (c) { return c.baseId === 'fruits' }), false)
  assert.ok(main.availableComplements.some(function (c) { return c.baseId === 'drink' && c.text === 'juice' }), 'make should still offer juice')
  var asInf = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'you', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: 'make' },
  })
  assert.equal(asInf.availableComplements.some(function (c) { return c.baseId === 'fruits' }), false)
  assert.ok(asInf.availableComplements.some(function (c) { return c.baseId === 'drink' && c.text === 'juice' }))
  // nearby allowed: eat/have/prepare/love still offer fruits
  ;['eat','have','prepare','love'].forEach(function (verbId) {
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'you', verbId: verbId, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.ok(out.availableComplements.some(function (c) { return c.baseId === 'fruits' }), verbId + ' should still offer fruits')
  })
})

check('diminish excludes the stress and the pain but keeps other targets', function () {
  var main = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'diminish', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  var texts = main.availableComplements.map(function (c) { return c.text })
  assert.equal(texts.indexOf('the stress') === -1, true, 'stress should be removed')
  assert.equal(texts.indexOf('the pain') === -1, true, 'pain should be removed')
  ;['the noise','the risk','the cost'].forEach(function (t) {
    assert.ok(texts.indexOf(t) !== -1, 'expected ' + t)
  })
  var asInf = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'you', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: 'diminish' },
  })
  var texts2 = asInf.availableComplements.map(function (c) { return c.text })
  assert.equal(texts2.indexOf('the stress') === -1, true)
  assert.equal(texts2.indexOf('the pain') === -1, true)
})

check('reported verbs require complements in main and go-infinitive forms (publish/attempt/try/endeavor)', function () {
  var expected = {
    publish: 'an article',
    attempt: 'a task',
    try: 'an exercise',
    endeavor: 'to solve the problem',
  }
  Object.keys(expected).forEach(function (id) {
    assert.equal(getVerb(id).requiresComplement, true, id + ' should require a complement')
    var main = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'we', verbId: id, timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
    })
    assert.equal(main.availableComplements.some(function (c) { return c.id === 'none' }), false, id + ' main should not allow none')
    assert.ok(main.availableComplements.some(function (c) { return c.text === expected[id] }), id + ' main should offer ' + expected[id] + ' got: ' + main.availableComplements.map(function(c){return c.text}).slice(0,8).join('|'))
    var asInf = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'we', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: id },
    })
    assert.equal(asInf.availableComplements.some(function (c) { return c.id === 'none' }), false, 'go + ' + id + ' should not allow none')
    assert.ok(asInf.availableComplements.some(function (c) { return c.text === expected[id] }), 'go + ' + id + ' should offer ' + expected[id])
  })
  // attempt/try/endeavor still take infinitives: complement belongs to infinitive verb
  ;[['attempt','sleep'],['try','sleep'],['endeavor','sleep']].forEach(function (pair) {
    var out = deriveBuilderState({
      tenseId: 'present_simple',
      polarity: 'affirmative',
      combination: { subjectId: 'we', verbId: pair[0], timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: pair[1] },
    })
    assert.ok(out.availableComplements.some(function (c) { return c.id === 'none' }), pair[0] + ' to ' + pair[1] + ' should still allow none (infinitive controls complement)')
  })
})

check('look_after takes child; look_at no longer takes child', function () {
  var lookAfter = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'we', verbId: 'look_after', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(lookAfter.availableComplements.some(function (c) { return c.baseId === 'child' && c.text === 'the child' }), 'look_after should offer the child')
  var goLookAfter = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'we', verbId: 'go', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: 'look_after' },
  })
  assert.ok(goLookAfter.availableComplements.some(function (c) { return c.baseId === 'child' }), 'go+look_after should offer child')

  var lookAt = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'we', verbId: 'look_at', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(lookAt.availableComplements.some(function (c) { return c.baseId === 'child' }), false, 'look_at should not offer child')
  assert.ok(lookAt.availableComplements.some(function (c) { return c.baseId === 'look_at_target' }), 'look_at should offer look_at_target')
  // nearby allowed
  var watch = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'watch', timeId:null, timeText:'', complementId:'none', durationId:'none', infinitiveVerbId:null } })
  assert.ok(watch.availableComplements.some(function (c) { return c.baseId === 'child' }), 'watch should still offer child')
})

check('the movie blocks habitual/recurrent times but keeps singular/plural movie options', function () {
  var theMovie = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'we', verbId: 'watch', timeId: 'once_a_day', timeText: 'once a day', complementId: 'movie__the', durationId: 'for_two_hours', infinitiveVerbId: null },
  })
  assert.equal(theMovie.availableTimes.some(function (t) { return t.id === 'once_a_day' }), false, 'the movie should not allow once_a_day')
  assert.notEqual(theMovie.combination.timeId, 'once_a_day')
  var aMovie = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'we', verbId: 'watch', timeId: 'once_a_day', timeText: 'once a day', complementId: 'movie__a', durationId: 'for_two_hours', infinitiveVerbId: null },
  })
  assert.ok(aMovie.availableTimes.some(function (t) { return t.id === 'once_a_day' }), 'a movie should allow once_a_day')
  var movies = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'we', verbId: 'watch', timeId: 'once_a_day', timeText: 'once a day', complementId: 'movie__plural', durationId: 'for_two_hours', infinitiveVerbId: null },
  })
  assert.ok(movies.availableTimes.some(function (t) { return t.id === 'once_a_day' }), 'movies plural should allow once_a_day')
})

check('jump excludes week-long durations; camp excludes short daily durations; main and go-infinitive', function () {
  var jump = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'jump', timeId:'every_month', timeText:'every month', complementId:'none', durationId:'for_a_week', infinitiveVerbId:null } })
  assert.equal(jump.availableDurations.some(function (d) { return d.id === 'for_a_week' || d.id === 'for_three_days' }), false)
  assert.ok(jump.availableDurations.some(function (d) { return d.id === 'for_30_minutes' || d.id === 'for_a_few_minutes' }))
  var goJump = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'go', timeId:'every_month', timeText:'every month', complementId:'none', durationId:'for_a_week', infinitiveVerbId:'jump' } })
  assert.equal(goJump.availableDurations.some(function (d) { return d.id === 'for_a_week' }), false)

  var camp = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'camp', timeId:'every_sunday_night', timeText:'every Sunday night', complementId:'none', durationId:'for_15_minutes', infinitiveVerbId:null } })
  assert.equal(camp.availableDurations.some(function (d) { return d.id === 'for_15_minutes' || d.id === 'for_30_minutes' || d.id === 'for_an_hour' || d.id === 'for_a_few_minutes' }), false)
  assert.ok(camp.availableDurations.some(function (d) { return d.id === 'for_a_week' || d.id === 'for_three_days' || d.id === 'for_several_hours' }))
  var goCamp = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'go', timeId:'every_sunday_night', timeText:'every Sunday night', complementId:'none', durationId:'for_15_minutes', infinitiveVerbId:'camp' } })
  assert.equal(goCamp.availableDurations.some(function (d) { return d.id === 'for_15_minutes' }), false)
})

check('boil blocks long cooking durations but allows short ones (main and go-infinitive)', function () {
  var main = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'boil', timeId:'every_morning', timeText:'every morning', complementId:'boil_item__potatoes', durationId:'for_four_hours', infinitiveVerbId:null } })
  assert.notEqual(main.combination.durationId, 'for_four_hours')
  assert.equal(main.availableDurations.some(function (d) { return d.id === 'for_four_hours' || d.id === 'for_three_hours' || d.id === 'for_two_hours' }), false)
  assert.ok(main.availableDurations.some(function (d) { return d.id === 'for_30_minutes' || d.id === 'for_15_minutes' || d.id === 'for_a_few_minutes' || d.id === 'for_an_hour' }))
  var asInf = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'go', timeId:'every_morning', timeText:'every morning', complementId:'boil_item__potatoes', durationId:'for_four_hours', infinitiveVerbId:'boil' } })
  assert.equal(asInf.availableDurations.some(function (d) { return d.id === 'for_four_hours' || d.id === 'for_three_hours' || d.id === 'for_two_hours' }), false)
})

check('apologize excludes duration (main and go-infinitive)', function () {
  assert.equal(getVerb('apologize').excludeDuration, true)
  var main = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'apologize', timeId:'every_sunday_evening', timeText:'every Sunday evening', complementId:'none', durationId:'for_an_hour', infinitiveVerbId:null } })
  assert.equal(main.combination.durationId, 'none')
  assert.equal(main.availableDurations.length, 0)
  var asInf = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'go', timeId:'every_sunday_evening', timeText:'every Sunday evening', complementId:'none', durationId:'for_an_hour', infinitiveVerbId:'apologize' } })
  assert.equal(asInf.combination.durationId, 'none')
})

check('make+drink blocks long durations but keeps short ones (main and go-infinitive)', function () {
  var main = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'make', timeId:'every_morning', timeText:'every morning', complementId:'drink__mate', durationId:'for_four_hours', infinitiveVerbId:null } })
  assert.notEqual(main.combination.durationId, 'for_four_hours')
  assert.equal(main.availableDurations.some(function (d) { return d.id === 'for_four_hours' || d.id === 'for_three_hours' || d.id === 'for_two_hours' }), false)
  assert.ok(main.availableDurations.some(function (d) { return d.id === 'for_15_minutes' || d.id === 'for_30_minutes' }))
  var asInf = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'go', timeId:'every_morning', timeText:'every morning', complementId:'drink__mate', durationId:'for_four_hours', infinitiveVerbId:'make' } })
  assert.equal(asInf.availableDurations.some(function (d) { return d.id === 'for_four_hours' }), false)
  // nearby allowed: drink verb still governed by its own rule, and make+meal still works
  var makeMeal = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'we', verbId:'make', timeId:'every_morning', timeText:'every morning', complementId:'meal_occasions__breakfast', durationId:'for_30_minutes', infinitiveVerbId:null } })
  assert.ok(makeMeal.availableDurations.some(function (d) { return d.id === 'for_30_minutes' }))
})

check('play excludes bowling (unnatural collocation) but keeps other playable sports; go offers bowling', function () {
  var play = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'i', verbId:'play', timeId:null, timeText:'', complementId:'none', durationId:'none', infinitiveVerbId:null } })
  assert.equal(play.availableComplements.some(function (c) { return c.text === 'bowling' }), false, 'play should not offer bowling')
  assert.ok(play.availableComplements.some(function (c) { return c.text === 'soccer' }), 'play should still offer soccer')
  assert.ok(play.availableComplements.some(function (c) { return c.text === 'tennis' }), 'play should still offer tennis')

  var go = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'i', verbId:'go', timeId:null, timeText:'', complementId:'none', durationId:'none', infinitiveVerbId:null } })
  assert.ok(go.availableComplements.some(function (c) { return c.text === 'bowling' }), 'go should offer bowling (natural alternative)')
})

check('play excludes curling (unnatural collocation) but keeps other playable sports; go offers curling', function () {
  var play = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'i', verbId:'play', timeId:null, timeText:'', complementId:'none', durationId:'none', infinitiveVerbId:null } })
  assert.equal(play.availableComplements.some(function (c) { return c.text === 'curling' }), false, 'play should not offer curling')
  assert.ok(play.availableComplements.some(function (c) { return c.text === 'ice hockey' }), 'play should still offer ice hockey')

  var go = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'i', verbId:'go', timeId:null, timeText:'', complementId:'none', durationId:'none', infinitiveVerbId:null } })
  assert.ok(go.availableComplements.some(function (c) { return c.text === 'curling' }), 'go should offer curling (natural alternative)')
})

check('every_month blocks multi-day general durations but keeps them in other contexts', function () {
  var everyMonth = getTime('every_month')
  assert.equal(isDurationCompatibleWithTime(everyMonth, 'present_simple', 'for_three_days', 'general_duration_short', 'play'), false)
  assert.equal(isDurationCompatibleWithTime(everyMonth, 'present_simple', 'for_a_week', 'general_duration_short', 'play'), false)

  var out = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'she', verbId:'play', timeId:'every_month', timeText:'every month', complementId:'sport__badminton', durationId:'for_three_days', infinitiveVerbId:null } })
  assert.equal(out.compatibleDurationIds.for_three_days, undefined)
  assert.equal(out.compatibleDurationIds.for_a_week, undefined)
  // nearby allowed: multi-day durations remain compatible in other contexts
  var later = getTime('later')
  assert.equal(isDurationCompatibleWithTime(later, 'simple_past', 'for_three_days', 'general_duration_short', 'play'), true)
  assert.equal(isDurationCompatibleWithTime(later, 'simple_past', 'for_a_week', 'general_duration_short', 'play'), true)
})

check('have + fruits/vegetables blocks duration but cook keeps it', function () {
  var haveCarrot = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'i', verbId:'have', timeId:'in_the_afternoons', timeText:'in the afternoons', complementId:'vegetables__carrot__a', durationId:'for_an_hour', infinitiveVerbId:null } })
  assert.equal(haveCarrot.combination.durationId, 'none', 'have + carrot should clear duration')
  assert.equal(haveCarrot.availableDurations.length, 0, 'have + carrot should expose no durations')

  var haveApple = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'i', verbId:'have', timeId:'in_the_afternoons', timeText:'in the afternoons', complementId:'fruits__apple__a', durationId:'for_an_hour', infinitiveVerbId:null } })
  assert.equal(haveApple.combination.durationId, 'none', 'have + apple should clear duration')
  assert.equal(haveApple.availableDurations.length, 0, 'have + apple should expose no durations')

  var haveSpinach = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'i', verbId:'have', timeId:'in_the_afternoons', timeText:'in the afternoons', complementId:'vegetables_uncountable__spinach', durationId:'for_an_hour', infinitiveVerbId:null } })
  assert.equal(haveSpinach.combination.durationId, 'none', 'have + spinach should clear duration')
  assert.equal(haveSpinach.availableDurations.length, 0, 'have + spinach should expose no durations')

  var cookCarrot = deriveBuilderState({ tenseId:'present_simple', polarity:'affirmative', combination:{ subjectId:'i', verbId:'cook', timeId:'in_the_afternoons', timeText:'in the afternoons', complementId:'vegetables__carrot__a', durationId:'for_15_minutes', infinitiveVerbId:null } })
  assert.equal(cookCarrot.combination.durationId, 'for_15_minutes', 'cook + carrot should keep short duration')
  assert.ok(cookCarrot.availableDurations.some(function (d) { return d.id === 'for_15_minutes' }), 'cook + carrot should offer short durations')
})
check('uncountable experience blocks time/duration in main and infinitive forms', function () {
  var comp = getComplement('experience_uncountable__experience_with_animals', { id: 'she' })
  assert.ok(comp)
  assert.equal(comp.text, 'experience with animals')
  assert.equal(comp.phraseType, 'noun_phrase')
  assert.equal(isTimeBlockedByValueComplementRule(comp, getTime('every_day')), true)
  assert.equal(isDurationBlockedByValueComplementRule(comp, { id: 'for_30_minutes', categoryId: 'daily_duration_short' }), true)

  var main = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'have', timeId: 'every_day', timeText: 'every day', complementId: 'experience_uncountable__experience_with_animals', durationId: 'for_30_minutes', infinitiveVerbId: null },
  })
  assert.equal(main.availableTimes.length, 0)
  assert.equal(main.availableDurations.length, 0)
  assert.equal(main.combination.timeId, null)
  assert.equal(main.combination.durationId, 'none')
  assert.equal(main.complement && main.complement.text, 'experience with animals')
  assert.equal(main.complement && main.complement.phraseType, 'noun_phrase')

  var asInfinitive = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'she', verbId: 'go', timeId: 'every_day', timeText: 'every day', complementId: 'experience_uncountable__experience_in_sales', durationId: 'for_30_minutes', infinitiveVerbId: 'have' },
  })
  assert.equal(asInfinitive.availableTimes.length, 0)
  assert.equal(asInfinitive.availableDurations.length, 0)
  assert.equal(asInfinitive.combination.timeId, null)
  assert.equal(asInfinitive.combination.durationId, 'none')
  assert.equal(asInfinitive.complement && asInfinitive.complement.text, 'experience in sales')
})
check('experience_job derives every role from professions vocabulary and blocks time/duration', function () {
  var comp = experienceJobComplement
  assert.equal(comp.id, 'experience_job')
  assert.equal(comp.textPrefix, 'experience as ')
  assert.equal(comp.applyArticle, true)
  assert.equal(comp.applyPlural, true)
  assert.equal(comp.plural_subjects, true)
  assert.equal(comp.value.length, professionsCategory.members.length)
  assert.equal(comp.value.length, 40)
  professionsCategory.members.forEach(function (member, index) {
    var article = /^[aeiou]/i.test(member.en) ? 'an' : 'a'
    var role = member.en
    var slug = role.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
    assert.equal(comp.value[index], role)
    assert.equal(comp.valueRules.timeExpression[slug].allowCategories.length, 0)
    assert.equal(comp.valueRules.duration[slug].allowCategories.length, 0)
    var singularComp = getComplement('experience_job__' + slug + '__' + article, { id: 'she' })
    assert.ok(singularComp)
    assert.equal(singularComp.text, 'experience as ' + article + ' ' + role)
    assert.equal(isTimeBlockedByValueComplementRule(singularComp, getTime('every_day')), true)
    assert.equal(isDurationBlockedByValueComplementRule(singularComp, { id: 'for_30_minutes', categoryId: 'daily_duration_short' }), true)
  })
})

check('experience_job agrees role number with subject (reported: We have experience as a paramedic)', function () {
  var pluralOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'negative',
    combination: { subjectId: 'we', verbId: 'have', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  var weTexts = pluralOut.availableComplements.filter(function (c) { return c.baseId === 'experience_job' }).map(function (c) { return c.text })
  assert.ok(weTexts.indexOf('experience as paramedics') !== -1)
  assert.equal(weTexts.indexOf('experience as a paramedic'), -1)

  var singularOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'negative',
    combination: { subjectId: 'i', verbId: 'have', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  var iTexts = singularOut.availableComplements.filter(function (c) { return c.baseId === 'experience_job' }).map(function (c) { return c.text })
  assert.ok(iTexts.indexOf('experience as a paramedic') !== -1)
  assert.equal(iTexts.indexOf('experience as paramedics'), -1)

  var youOut = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'you', verbId: 'have', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  var youTexts = youOut.availableComplements.filter(function (c) { return c.baseId === 'experience_job' }).map(function (c) { return c.text })
  assert.ok(youTexts.indexOf('experience as a paramedic') !== -1)
  assert.ok(youTexts.indexOf('experience as paramedics') !== -1)

  // Infinitive parity: have is infinitive verb, subject still governs role number.
  var asInfinitive = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'we', verbId: 'love', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: 'have' },
  })
  var infTexts = asInfinitive.availableComplements.filter(function (c) { return c.baseId === 'experience_job' }).map(function (c) { return c.text })
  assert.ok(infTexts.indexOf('experience as paramedics') !== -1)
  assert.equal(infTexts.indexOf('experience as a paramedic'), -1)
})
check('profession-role complements exclude it subject but keep valid it complements', function () {
  var serveIt = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'it', verbId: 'serve', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(serveIt.availableComplements.some(function (c) { return c.baseId === 'as_profession' }), false)

  var serveHe = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'he', verbId: 'serve', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(serveHe.availableComplements.some(function (c) { return c.baseId === 'as_profession' && c.text === 'as a doctor' }))

  var itWithRole = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'it', verbId: 'serve', timeId: null, timeText: '', complementId: 'as_profession__doctor__a', durationId: 'none', infinitiveVerbId: null },
  })
  assert.notEqual(itWithRole.combination.complementId, 'as_profession__doctor__a')
  assert.equal(itWithRole.availableSubjects.some(function (s) { return s.id === 'it' }), true)

  var heWithRole = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'he', verbId: 'serve', timeId: null, timeText: '', complementId: 'as_profession__doctor__a', durationId: 'none', infinitiveVerbId: null },
  })
  assert.equal(heWithRole.availableSubjects.some(function (s) { return s.id === 'it' }), false)

  var workIt = deriveBuilderState({
    tenseId: 'present_simple',
    polarity: 'affirmative',
    combination: { subjectId: 'it', verbId: 'work', timeId: null, timeText: '', complementId: 'none', durationId: 'none', infinitiveVerbId: null },
  })
  assert.ok(workIt.availableComplements.some(function (c) { return /computer/.test(c.text) }))
})

console.log('\n' + passed + ' tests passed.')


