import { getSubject, getVerb, getTime, buildSentence, timesForVerb, durationsForVerb, timeExpressions, resolveDurationOrder, isVerbLevelAllowed } from '../data/sentenceBuilder.js'
import { getAvailableComplements } from '../hooks/builderDerived.js'
import { requiresComplementFor, isDurationCompatibleWithTime, isTimeCompatibleWithComplement, isDurationCompatibleWithComplement, isDurationTimeReferenceSatisfied, pickTimeForDurationRequirement, isTimeCompatibleWithPolarity, isTimeBlockedByVerbComplementRule, isDurationBlockedByVerbComplementRule, isTimeBlockedByValueComplementRule, isDurationBlockedByValueComplementRule } from '../hooks/builderRules.js'

function shuffle(list) {
  var arr = list.slice()
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1))
    var t = arr[i]
    arr[i] = arr[j]
    arr[j] = t
  }
  return arr
}

function timeTextVariants(time) {
  if (!time) return ['']
  if (Array.isArray(time.text)) return time.text.slice()
  return [time.text || '']
}

export function generateSentenceBatch(options) {
  var tenseId = options.tenseId
  var polarity = options.polarity || 'affirmative'
  var subject = getSubject(options.subjectId)
  var verb = getVerb(options.verbId)
  var infinitiveVerb = options.infinitiveVerbId ? getVerb(options.infinitiveVerbId) : null
  var count = typeof options.count === 'number' ? options.count : 100
  var randomFn = typeof options.randomFn === 'function' ? options.randomFn : Math.random
  var selectedVerbLevels = options.selectedVerbLevels

  if (!subject || !verb) return { items: [], totalAvailable: 0 }
  if (!isVerbLevelAllowed(verb, selectedVerbLevels)) return { items: [], totalAvailable: 0 }
  if (infinitiveVerb && !isVerbLevelAllowed(infinitiveVerb, selectedVerbLevels)) return { items: [], totalAvailable: 0 }

  var complementVerb = infinitiveVerb || verb
  var availableTimes = timesForVerb(verb.id, tenseId)
  if (polarity) {
    availableTimes = availableTimes.filter(function (t) { return isTimeCompatibleWithPolarity(t, tenseId, polarity) })
  }
  var availableDurations = durationsForVerb(verb.id, tenseId)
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

  var allTimesForTense = timeExpressions.filter(function (t) {
    return (t.allowedTenses || []).indexOf(tenseId) !== -1
  })
  var availableTimeIdSet = {}
  for (var ati = 0; ati < availableTimes.length; ati++) {
    if (availableTimes[ati] && availableTimes[ati].id) availableTimeIdSet[availableTimes[ati].id] = true
  }

  var combos = []
  for (var ti = 0; ti < timeChoices.length; ti++) {
    var timeChoice = timeChoices[ti]
    var timeObj = timeChoice.time

    for (var di = 0; di < durationChoices.length; di++) {
      var durationChoice = durationChoices[di]
      var resolvedTimeObj = timeObj
      var resolvedTimeText = timeChoice.timeText || ''
      var needsFallbackTimeRef = false

      if (durationChoice.id !== 'none' && resolvedTimeObj && !isDurationCompatibleWithTime(resolvedTimeObj, tenseId, durationChoice.id, durationChoice.categoryId, verb.id)) {
        continue
      }
      if (durationChoice.id !== 'none' && !isDurationTimeReferenceSatisfied(durationChoice, tenseId, resolvedTimeObj ? resolvedTimeObj.id : null)) {
        // requiresTimeReference active but no time selected: resolve per complement (available -> complete -> none)
        if (resolvedTimeObj) continue
        needsFallbackTimeRef = true
      }

      var baseNeedsComplement = requiresComplementFor(resolvedTimeObj, tenseId, verb.id) || !!(complementVerb && complementVerb.requiresComplement)

      for (var ci = 0; ci < complementChoices.length; ci++) {
        var complement = complementChoices[ci]
        var finalTimeObj = resolvedTimeObj
        var finalTimeText = resolvedTimeText

        if (needsFallbackTimeRef) {
          var pickedTime = pickTimeForDurationRequirement(
            availableTimes,
            allTimesForTense,
            tenseId,
            durationChoice.id,
            durationChoice.categoryId,
            verb.id,
            complement,
            polarity
          )
          if (!pickedTime) continue
          // If picked time is in available list, its own iteration will cover this pair.
          if (availableTimeIdSet[pickedTime.id]) continue
          finalTimeObj = pickedTime
          finalTimeText = Array.isArray(pickedTime.text) ? pickedTime.text[0] : (pickedTime.text || '')
        }

        var needsComplement = needsFallbackTimeRef
          ? (requiresComplementFor(finalTimeObj, tenseId, verb.id) || !!(complementVerb && complementVerb.requiresComplement))
          : baseNeedsComplement
        if (needsComplement && complement.id === 'none') continue
        if (finalTimeObj && !isTimeCompatibleWithComplement(complement, finalTimeObj)) continue
        if (finalTimeObj && isTimeBlockedByVerbComplementRule(complement, complementVerb.id, finalTimeObj)) continue
        if (finalTimeObj && isTimeBlockedByValueComplementRule(complement, finalTimeObj)) continue
        if (durationChoice.id !== 'none' && !isDurationCompatibleWithComplement(complement, { id: durationChoice.id, categoryId: durationChoice.categoryId })) continue
        if (durationChoice.id !== 'none' && isDurationBlockedByVerbComplementRule(complement, complementVerb.id, { id: durationChoice.id, categoryId: durationChoice.categoryId })) continue
        if (durationChoice.id !== 'none' && isDurationBlockedByValueComplementRule(complement, { id: durationChoice.id, categoryId: durationChoice.categoryId })) continue
        if (durationChoice.id !== 'none' && finalTimeObj && !isDurationCompatibleWithTime(finalTimeObj, tenseId, durationChoice.id, durationChoice.categoryId, verb.id)) continue

        var durationText = durationChoice.id === 'none' ? '' : (durationChoice.text || '')
        var orderMode = resolveDurationOrder(finalTimeObj, tenseId, durationChoice.id === 'none' ? null : durationChoice.id, durationChoice.categoryId || null, durationText)
        var orderVariants = []
        if (durationText && orderMode === 'either') {
          orderVariants = ['time_duration', 'duration_time']
        } else {
          orderVariants = ['default']
        }

        for (var ov = 0; ov < orderVariants.length; ov++) {
          var durationOrder = orderVariants[ov]
          var built = buildSentence(tenseId, subject, verb, finalTimeObj, polarity, complement, finalTimeText, infinitiveVerb, durationText, durationOrder === 'default' ? undefined : durationOrder)
          combos.push({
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
          })
        }
      }
    }
  }

  // stable-ish shuffle using randomFn
  var arr = combos.slice()
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(randomFn() * (i + 1))
    var tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }

  var seen = {}
  var unique = []
  for (var k = 0; k < arr.length && unique.length < count; k++) {
    var key = arr[k].text + '|' + arr[k].timeId + '|' + arr[k].timeText + '|' + arr[k].durationId + '|' + arr[k].complementId
    if (seen[key]) continue
    seen[key] = true
    unique.push(Object.assign({ index: unique.length + 1 }, arr[k]))
  }

  return { items: unique, totalAvailable: combos.length }
}

export function sentenceBatchToTxt(items) {
  return items.map(function (item) {
    return item.index + '. ' + item.text
  }).join('\n')
}

export function sentenceBatchToJson(items) {
  return JSON.stringify(items, null, 2)
}


