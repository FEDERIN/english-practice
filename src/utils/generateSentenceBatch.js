import { getSubject, getVerb, getTime, buildSentence, timesForVerb, durationsForVerb, timeExpressions, resolveDurationOrder, isVerbLevelAllowed, tenses, verbs, isVerbCompatibleWithSubject } from '../data/sentenceBuilder.js'
import { getAvailableComplements } from '../hooks/builderDerived.js'
import { requiresComplementFor, isDurationCompatibleWithTime, isTimeCompatibleWithComplement, isDurationCompatibleWithComplement, isDurationTimeReferenceSatisfied, pickTimeForDurationRequirement, isTimeCompatibleWithPolarity, isTimeBlockedByVerbComplementRule, isDurationBlockedByVerbComplementRule, isTimeBlockedByValueComplementRule, isDurationBlockedByValueComplementRule } from '../hooks/builderRules.js'

var CONTINUOUS_TENSES = {
  present_continuous: true,
  past_continuous: true,
  future_continuous: true,
  present_perfect_continuous: true,
  past_perfect_continuous: true,
  future_perfect_continuous: true,
}
var POLARITIES = ['affirmative', 'negative', 'question', 'question_negative']

function timeTextVariants(time) {
  if (!time) return ['']
  if (Array.isArray(time.text)) return time.text.slice()
  return [time.text || '']
}

function shuffleWithRandom(list, randomFn) {
  var arr = list.slice()
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(randomFn() * (i + 1))
    var t = arr[i]
    arr[i] = arr[j]
    arr[j] = t
  }
  return arr
}

function pickRandom(list, randomFn) {
  if (!list || !list.length) return null
  return list[Math.floor(randomFn() * list.length)]
}

function buildInfinitivePool(mainVerb, subject, selectedVerbLevels) {
  if (!mainVerb || !mainVerb.takesInfinitive) return [null]
  var excluded = (mainVerb && mainVerb.infinitiveExcluded) || []
  function allowed(v) {
    if (!v || v.noInfinitive || v.id === mainVerb.id) return false
    if (excluded.indexOf(v.id) !== -1) return false
    if (!isVerbCompatibleWithSubject(v, subject.id)) return false
    if (!isVerbLevelAllowed(v, selectedVerbLevels)) return false
    return true
  }
  var pool = verbs.filter(allowed)
  if (!pool.length) {
    pool = verbs.filter(function (v) {
      if (!v || v.noInfinitive || v.id === mainVerb.id) return false
      if (excluded.indexOf(v.id) !== -1) return false
      if (!isVerbCompatibleWithSubject(v, subject.id)) return false
      return true
    })
  }
  if (!pool.length) {
    pool = verbs.filter(function (v) {
      if (!v || v.noInfinitive || v.id === mainVerb.id) return false
      if (excluded.indexOf(v.id) !== -1) return false
      return true
    })
  }
  return [null].concat(pool)
}

function resolveTensePool(options, mainVerb) {
  if (options.tenseId) {
    var fixed = null
    for (var i = 0; i < tenses.length; i++) {
      if (tenses[i].id === options.tenseId) { fixed = tenses[i]; break }
    }
    return fixed ? [fixed] : []
  }
  return tenses.filter(function (t) {
    if (mainVerb && mainVerb.stative && CONTINUOUS_TENSES[t.id]) return false
    return true
  })
}

function resolvePolarityPool(options) {
  if (options.polarity) return [options.polarity]
  return POLARITIES.slice()
}

function resolveInfinitivePool(options, mainVerb, subject, selectedVerbLevels) {
  if (Object.prototype.hasOwnProperty.call(options, 'infinitiveVerbId')) {
    if (!options.infinitiveVerbId) return [null]
    var fixed = getVerb(options.infinitiveVerbId)
    return fixed && !fixed.noInfinitive ? [fixed] : [null]
  }
  return buildInfinitivePool(mainVerb, subject, selectedVerbLevels)
}

function makeCombo(tenseId, polarity, subject, verb, infinitiveVerb, finalTimeObj, finalTimeText, durationChoice, complement, durationOrder) {
  var durationText = durationChoice.id === 'none' ? '' : (durationChoice.text || '')
  var built = buildSentence(tenseId, subject, verb, finalTimeObj, polarity, complement, finalTimeText, infinitiveVerb, durationText, durationOrder === 'default' ? undefined : durationOrder)
  return {
    text: built.text,
    tenseId: tenseId,
    polarity: polarity,
    subjectId: subject.id,
    verbId: verb.id,
    infinitiveVerbId: infinitiveVerb ? infinitiveVerb.id : null,
    timeId: finalTimeObj ? finalTimeObj.id : null,
    timeText: finalTimeText || '',
    durationId: durationChoice.id,
    complementId: complement.id,
    durationOrder: durationOrder,
  }
}

function buildContextChoices(ctx) {
  var tenseId = ctx.tenseId
  var polarity = ctx.polarity
  var subject = ctx.subject
  var verb = ctx.verb
  var infinitiveVerb = ctx.infinitiveVerb
  var complementVerb = infinitiveVerb || verb
  var ruleVerbId = complementVerb.id

  var availableTimes = timesForVerb(ruleVerbId, tenseId)
  if (polarity) {
    availableTimes = availableTimes.filter(function (t) { return isTimeCompatibleWithPolarity(t, tenseId, polarity) })
  }
  var availableDurations = durationsForVerb(ruleVerbId, tenseId)
  var availableComplements = getAvailableComplements(subject, complementVerb)

  var timeChoices = [{ time: null, timeText: '' }]
  for (var t = 0; t < availableTimes.length; t++) {
    var variants = timeTextVariants(availableTimes[t])
    for (var v = 0; v < variants.length; v++) {
      timeChoices.push({ time: availableTimes[t], timeText: variants[v] })
    }
  }

  var durationChoices = [{ id: 'none', text: '', categoryId: null, requiresTimeReference: null }]
  for (var d = 0; d < availableDurations.length; d++) {
    durationChoices.push({ id: availableDurations[d].id, text: availableDurations[d].text || '', categoryId: availableDurations[d].categoryId || null, requiresTimeReference: availableDurations[d].requiresTimeReference || null })
  }

  var complementChoices = availableComplements.length ? availableComplements : [{ id: 'none', text: '' }]
  var allTimesForTense = timeExpressions.filter(function (item) {
    return (item.allowedTenses || []).indexOf(tenseId) !== -1
  })
  var availableTimeIdSet = {}
  for (var ati = 0; ati < availableTimes.length; ati++) {
    if (availableTimes[ati] && availableTimes[ati].id) availableTimeIdSet[availableTimes[ati].id] = true
  }

  return {
    tenseId: tenseId,
    polarity: polarity,
    subject: subject,
    verb: verb,
    infinitiveVerb: infinitiveVerb,
    complementVerb: complementVerb,
    ruleVerbId: ruleVerbId,
    timeChoices: timeChoices,
    durationChoices: durationChoices,
    complementChoices: complementChoices,
    allTimesForTense: allTimesForTense,
    availableTimes: availableTimes,
    availableTimeIdSet: availableTimeIdSet,
  }
}

function tryBuildCombo(ctxChoices, timeChoice, durationChoice, complement) {
  var tenseId = ctxChoices.tenseId
  var polarity = ctxChoices.polarity
  var subject = ctxChoices.subject
  var verb = ctxChoices.verb
  var infinitiveVerb = ctxChoices.infinitiveVerb
  var complementVerb = ctxChoices.complementVerb
  var ruleVerbId = ctxChoices.ruleVerbId
  var timeObj = timeChoice.time
  var resolvedTimeObj = timeObj
  var resolvedTimeText = timeChoice.timeText || ''
  var needsFallbackTimeRef = false

  if (durationChoice.id !== 'none' && resolvedTimeObj && !isDurationCompatibleWithTime(resolvedTimeObj, tenseId, durationChoice.id, durationChoice.categoryId, ruleVerbId)) {
    return []
  }
  if (durationChoice.id !== 'none' && !isDurationTimeReferenceSatisfied(durationChoice, tenseId, resolvedTimeObj ? resolvedTimeObj.id : null)) {
    if (resolvedTimeObj) return []
    needsFallbackTimeRef = true
  }

  var baseNeedsComplement = requiresComplementFor(resolvedTimeObj, tenseId, ruleVerbId) || !!(complementVerb && complementVerb.requiresComplement)
  var finalTimeObj = resolvedTimeObj
  var finalTimeText = resolvedTimeText

  if (needsFallbackTimeRef) {
    var pickedTime = pickTimeForDurationRequirement(
      ctxChoices.availableTimes,
      ctxChoices.allTimesForTense,
      tenseId,
      durationChoice.id,
      durationChoice.categoryId,
      ruleVerbId,
      complement,
      polarity
    )
    if (!pickedTime) return []
    if (ctxChoices.availableTimeIdSet[pickedTime.id]) return []
    finalTimeObj = pickedTime
    finalTimeText = Array.isArray(pickedTime.text) ? pickedTime.text[0] : (pickedTime.text || '')
  }

  var needsComplement = needsFallbackTimeRef
    ? (requiresComplementFor(finalTimeObj, tenseId, ruleVerbId) || !!(complementVerb && complementVerb.requiresComplement))
    : baseNeedsComplement
  if (needsComplement && complement.id === 'none') return []
  if (finalTimeObj && !isTimeCompatibleWithComplement(complement, finalTimeObj)) return []
  if (finalTimeObj && isTimeBlockedByVerbComplementRule(complement, complementVerb.id, finalTimeObj)) return []
  if (finalTimeObj && isTimeBlockedByValueComplementRule(complement, finalTimeObj)) return []
  if (durationChoice.id !== 'none' && !isDurationCompatibleWithComplement(complement, { id: durationChoice.id, categoryId: durationChoice.categoryId })) return []
  if (durationChoice.id !== 'none' && isDurationBlockedByVerbComplementRule(complement, complementVerb.id, { id: durationChoice.id, categoryId: durationChoice.categoryId })) return []
  if (durationChoice.id !== 'none' && isDurationBlockedByValueComplementRule(complement, { id: durationChoice.id, categoryId: durationChoice.categoryId })) return []
  if (durationChoice.id !== 'none' && finalTimeObj && !isDurationCompatibleWithTime(finalTimeObj, tenseId, durationChoice.id, durationChoice.categoryId, ruleVerbId)) return []

  var durationText = durationChoice.id === 'none' ? '' : (durationChoice.text || '')
  var orderMode = resolveDurationOrder(finalTimeObj, tenseId, durationChoice.id === 'none' ? null : durationChoice.id, durationChoice.categoryId || null, durationText)
  var orderVariants = []
  if (durationText && orderMode === 'either') {
    orderVariants = ['time_duration', 'duration_time']
  } else {
    orderVariants = ['default']
  }

  var out = []
  for (var ov = 0; ov < orderVariants.length; ov++) {
    out.push(makeCombo(tenseId, polarity, subject, verb, infinitiveVerb, finalTimeObj, finalTimeText, durationChoice, complement, orderVariants[ov]))
  }
  return out
}

function appendCombosForContext(ctx, combos) {
  var ctxChoices = buildContextChoices(ctx)
  for (var ti = 0; ti < ctxChoices.timeChoices.length; ti++) {
    var timeChoice = ctxChoices.timeChoices[ti]
    for (var di = 0; di < ctxChoices.durationChoices.length; di++) {
      var durationChoice = ctxChoices.durationChoices[di]
      for (var ci = 0; ci < ctxChoices.complementChoices.length; ci++) {
        var built = tryBuildCombo(ctxChoices, timeChoice, durationChoice, ctxChoices.complementChoices[ci])
        for (var bi = 0; bi < built.length; bi++) combos.push(built[bi])
      }
    }
  }
}

export function generateSentenceBatch(options) {
  options = options || {}
  var subject = getSubject(options.subjectId)
  var verb = getVerb(options.verbId)
  var count = typeof options.count === 'number' ? options.count : 100
  var randomFn = typeof options.randomFn === 'function' ? options.randomFn : Math.random
  var selectedVerbLevels = options.selectedVerbLevels

  if (!subject || !verb) return { items: [], totalAvailable: 0 }
  if (!isVerbLevelAllowed(verb, selectedVerbLevels)) return { items: [], totalAvailable: 0 }

  var tensePool = resolveTensePool(options, verb)
  var polarityPool = resolvePolarityPool(options)
  var infinitivePool = resolveInfinitivePool(options, verb, subject, selectedVerbLevels)
  if (!tensePool.length || !polarityPool.length || !infinitivePool.length) return { items: [], totalAvailable: 0 }

  var fixedTense = options.tenseId ? tensePool[0] : null
  var fixedPolarity = options.polarity || null
  var fixedInfinitive = Object.prototype.hasOwnProperty.call(options, 'infinitiveVerbId') ? infinitivePool[0] : undefined

  // Legacy fixed mode: preserve previous exhaustive behavior.
  var isFixedMode = !!(fixedTense && fixedPolarity && fixedInfinitive !== undefined)
  if (isFixedMode) {
    var combos = []
    appendCombosForContext({
      tenseId: fixedTense.id,
      polarity: fixedPolarity,
      subject: subject,
      verb: verb,
      infinitiveVerb: fixedInfinitive,
    }, combos)

    var arr = combos.slice()
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(randomFn() * (i + 1))
      var tmp = arr[i]
      arr[i] = arr[j]
      arr[j] = tmp
    }

    var seen = {}
    var unique = []
    var totalUnique = 0
    for (var k = 0; k < arr.length; k++) {
      var key = arr[k].tenseId + '|' + arr[k].polarity + '|' + arr[k].text + '|' + arr[k].timeId + '|' + arr[k].timeText + '|' + arr[k].durationId + '|' + arr[k].complementId + '|' + arr[k].infinitiveVerbId
      if (seen[key]) continue
      seen[key] = true
      totalUnique++
      if (unique.length < count) unique.push(Object.assign({ index: unique.length + 1 }, arr[k]))
    }
    return { items: unique, totalAvailable: totalUnique }
  }

  // Generic mode: subject + main verb fixed, everything else sampled.
  var out = []
  var seenGen = {}
  var attempts = 0
  var maxAttempts = Math.max(3000, count * 200)
  while (out.length < count && attempts < maxAttempts) {
    attempts++
    var tense = fixedTense || pickRandom(tensePool, randomFn)
    var polarity = fixedPolarity || pickRandom(polarityPool, randomFn)
    var infinitiveVerb = fixedInfinitive !== undefined ? fixedInfinitive : pickRandom(infinitivePool, randomFn)
    if (!tense || !polarity) continue

    var ctxChoices = buildContextChoices({ tenseId: tense.id, polarity: polarity, subject: subject, verb: verb, infinitiveVerb: infinitiveVerb })
    var timeChoice = pickRandom(ctxChoices.timeChoices, randomFn)
    var durationChoice = pickRandom(ctxChoices.durationChoices, randomFn)
    var complement = pickRandom(ctxChoices.complementChoices, randomFn)
    if (!timeChoice || !durationChoice || !complement) continue

    var built = tryBuildCombo(ctxChoices, timeChoice, durationChoice, complement)
    if (!built.length) continue
    var pick = pickRandom(built, randomFn)
    if (!pick) continue
    var gkey = pick.tenseId + '|' + pick.polarity + '|' + pick.text + '|' + pick.timeId + '|' + pick.timeText + '|' + pick.durationId + '|' + pick.complementId + '|' + pick.infinitiveVerbId
    if (seenGen[gkey]) continue
    seenGen[gkey] = true
    out.push(Object.assign({ index: out.length + 1 }, pick))
  }

  return { items: out, totalAvailable: out.length }
}

export function sentenceBatchToTxt(items) {
  return items.map(function (item) {
    return item.index + '. ' + item.text
  }).join('\n')
}

export function sentenceBatchToJson(items) {
  return JSON.stringify(items, null, 2)
}
