import { getSubject, getVerb, getTime, buildSentence, timesForVerb, durationsForVerb } from '../data/sentenceBuilder.js'
import { getAvailableComplements } from '../hooks/builderDerived.js'
import { requiresComplementFor, isDurationCompatibleWithTime, isTimeCompatibleWithComplement, isDurationCompatibleWithComplement, isDurationTimeReferenceSatisfied } from '../hooks/builderRules.js'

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

  if (!subject || !verb) return { items: [], totalAvailable: 0 }

  var complementVerb = infinitiveVerb || verb
  var availableTimes = timesForVerb(verb.id, tenseId)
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

  var combos = []
  for (var ti = 0; ti < timeChoices.length; ti++) {
    var timeChoice = timeChoices[ti]
    var timeObj = timeChoice.time
    var needsComplement = requiresComplementFor(timeObj, tenseId, verb.id) || !!(complementVerb && complementVerb.requiresComplement)

    for (var di = 0; di < durationChoices.length; di++) {
      var durationChoice = durationChoices[di]
      if (durationChoice.id !== 'none' && timeObj && !isDurationCompatibleWithTime(timeObj, tenseId, durationChoice.id, durationChoice.categoryId, verb.id)) {
        continue
      }
      if (durationChoice.id !== 'none' && !isDurationTimeReferenceSatisfied(durationChoice, tenseId, timeObj ? timeObj.id : null)) {
        continue
      }

      for (var ci = 0; ci < complementChoices.length; ci++) {
        var complement = complementChoices[ci]
        if (needsComplement && complement.id === 'none') continue
        if (timeObj && !isTimeCompatibleWithComplement(complement, timeObj)) continue
        if (durationChoice.id !== 'none' && !isDurationCompatibleWithComplement(complement, { id: durationChoice.id, categoryId: durationChoice.categoryId })) continue

        var built = buildSentence(tenseId, subject, verb, timeObj, polarity, complement, timeChoice.timeText, infinitiveVerb, durationChoice.id === 'none' ? '' : durationChoice.text)
        combos.push({
          text: built.text,
          tenseId: tenseId,
          polarity: polarity,
          subjectId: subject.id,
          verbId: verb.id,
          infinitiveVerbId: infinitiveVerb ? infinitiveVerb.id : null,
          timeId: timeObj ? timeObj.id : null,
          timeText: timeChoice.timeText || '',
          durationId: durationChoice.id,
          complementId: complement.id,
        })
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


