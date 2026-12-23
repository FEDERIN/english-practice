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
} from '../src/hooks/builderRules.js'
import { deriveBuilderState, sameCombination } from '../src/hooks/builderDerived.js'
import { getComplement, getTime, getVerb, loadAllComplements } from '../src/data/sentenceBuilder.js'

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

check('complementRules apply by value slug for multi-value complements', function () {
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

console.log('\n' + passed + ' tests passed.')


