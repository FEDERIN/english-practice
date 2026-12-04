import { useState, useEffect } from 'react'
import { speak } from '../services/tts.js'
import { durations as durationsList } from '../data/durations.js'
import {
  subjects,
  verbs,
  timeExpressions,
  tenses,
  complements,
  getSubject,
  getVerb,
  getTime,
  getComplement,
  complementValueId,
  articleFor,
  pluralize,
  buildSentence,
  evaluateSentence,
  randomCombination,
  verbsForTime,
  timesForVerb,
  durationsForVerb,
} from '../data/sentenceBuilder.js'
import { VERB_CAP, TIME_CAP, COMPLEMENT_CAP, DURATION_CAP } from '../data/pickerCaps.js'

function getExpressionRules(time) {
  if (!time || !time.expressionRules) return null

  return time.expressionRules;
}

function requiresComplementFor(time, tenseId) {
  var rules = getExpressionRules(time)
  if (!rules) return false
  return !!((rules.global && rules.global.requiresComplement) || (rules[tenseId] && rules[tenseId].requiresComplement))
}

function applyExpressionRules(combination, tenseId, time, durationId, complementId, availableComplements, previousComplementId) {
  var rules = getExpressionRules(time)
  if (!rules) return combination

  var next = Object.assign({}, combination)

  function pickRequiredComplement() {
    if (Array.isArray(availableComplements)) {
      if (previousComplementId && previousComplementId !== 'none') {
        for (var p = 0; p < availableComplements.length; p++) {
          if (availableComplements[p] && availableComplements[p].id === previousComplementId) return previousComplementId
        }
      }
      for (var i = 0; i < availableComplements.length; i++) {
        if (availableComplements[i] && availableComplements[i].id !== 'none') return availableComplements[i].id
      }
    }
    return 'none'
  }

  // Global rules
  if (rules.global) {
    var globalRules = rules.global
    if (globalRules.notCompatibleWithDuration && durationId && durationId !== 'none') {
      next.durationId = 'none'
    }
    if (globalRules.requiresComplement && (!complementId || complementId === 'none')) {
      next.complementId = pickRequiredComplement()
    }
  }

  // Tense-specific rules
  if (rules[tenseId]) {
    var tenseRules = rules[tenseId]
    if (tenseRules.notCompatibleWithDuration && durationId && durationId !== 'none') {
      next.durationId = 'none'
    }
    if (tenseRules.requiresComplement && (!complementId || complementId === 'none')) {
      next.complementId = pickRequiredComplement()
    }
  }

  return next
}

function applyDurationRules(combination, tenseId, time, durationId) {
  // When a duration is selected, check if current time is compatible
  if (durationId && durationId !== 'none' && time) {
    var rules = getExpressionRules(time)
    if (rules && rules.global && rules.global.notCompatibleWithDuration) {
      // Duration incompatible with this time expression: clear time
      var next = Object.assign({}, combination)
      next.timeId = null
      next.timeText = ''
      return next
    }
  }
  return combination
}

function keepSelectedVisible(arr, selectedId, cap) {
  if (!selectedId || selectedId === 'none') return
  var limit = Math.min(arr.length, cap)
  for (var i = 0; i < limit; i++) {
    if (arr[i] && arr[i].id === selectedId) return
  }
  if (arr.length < cap) return
  for (var u = 0; u < arr.length; u++) {
    if (arr[u].id === selectedId) {
      arr[cap - 1] = arr[u]
      return
    }
  }
}

function shuffleVerbs(list, selectedId) {
  var seen = {}
  var unique = []
  for (var u = 0; u < list.length; u++) {
    if (!seen[list[u].id]) { seen[list[u].id] = true; unique.push(list[u]) }
  }
  var arr = unique.slice()
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1))
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t
  }
  keepSelectedVisible(arr, selectedId, VERB_CAP)
  var finalSeen = {}
  var final = []
  for (var f = 0; f < arr.length && final.length < VERB_CAP; f++) {
    if (!finalSeen[arr[f].id]) { finalSeen[arr[f].id] = true; final.push(arr[f]) }
  }
  return final
}

function shuffleTimes(list, selectedId, selectedText) {
  var seen = {}
  var unique = []
  for (var u = 0; u < list.length; u++) {
    var key = list[u].id + '|' + (Array.isArray(list[u].text) ? list[u].text.join(',') : list[u].text)
    if (!seen[key]) { seen[key] = true; unique.push(list[u]) }
  }
  var arr = unique.slice()
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1))
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t
  }
  if (selectedId) {
    var selInArr = arr.slice(0, TIME_CAP).some(function (x) { return x.id === selectedId })
    if (!selInArr) {
      var sel = unique.filter(function (x) { return x.id === selectedId })[0]
      if (sel) arr[TIME_CAP - 1] = sel
    }
  }
  var final = []
  var finalSeen = {}
  for (var f = 0; f < arr.length && final.length < TIME_CAP; f++) {
    var k = arr[f].id + '|' + (Array.isArray(arr[f].text) ? arr[f].text.join(',') : arr[f].text)
    if (!finalSeen[k]) { finalSeen[k] = true; final.push(arr[f]) }
  }
  return final
}

function shuffleComplements(list, selectedId) {
  var noneItem = null
  var rest = []
  for (var u = 0; u < list.length; u++) {
    if (list[u].id === 'none') { if (!noneItem) noneItem = list[u] }
    else rest.push(list[u])
  }
  var seen = {}
  var unique = []
  for (var v = 0; v < rest.length; v++) {
    if (!seen[rest[v].id]) { seen[rest[v].id] = true; unique.push(rest[v]) }
  }
  var arr = unique.slice()
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1))
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t
  }
  keepSelectedVisible(arr, selectedId, COMPLEMENT_CAP - 1)
  var final = []
  if (noneItem) final.push(noneItem)
  var finalSeen = {}
  for (var f = 0; f < arr.length && final.length < COMPLEMENT_CAP; f++) {
    if (arr[f] && !finalSeen[arr[f].id]) { finalSeen[arr[f].id] = true; final.push(arr[f]) }
  }
  return final
}

function shuffleDurations(list, selectedId) {
  var noneItem = null
  var rest = []
  for (var u = 0; u < list.length; u++) {
    if (list[u].id === 'none') { if (!noneItem) noneItem = list[u] }
    else rest.push(list[u])
  }
  var seen = {}
  var unique = []
  for (var v = 0; v < rest.length; v++) {
    if (!seen[rest[v].id]) { seen[rest[v].id] = true; unique.push(rest[v]) }
  }
  var arr = unique.slice()
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1))
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t
  }
  keepSelectedVisible(arr, selectedId, DURATION_CAP - 1)
  var final = []
  if (noneItem) final.push(noneItem)
  var finalSeen = {}
  for (var f = 0; f < arr.length && final.length < DURATION_CAP; f++) {
    if (!finalSeen[arr[f].id]) { finalSeen[arr[f].id] = true; final.push(arr[f]) }
  }
  return final
}

export function useBuilder(onExit, recordAnswer) {
  var [tenseId, setTenseId] = useState('future_continuous')
  var [polarity, setPolarity] = useState('affirmative')
  var [combination, setCombination] = useState(function () {
    var combo = randomCombination('future_continuous')
    combo.timeId = null
    combo.timeText = ''
    combo.infinitiveVerbId = null
    combo.durationId = 'none'
    return combo
  })
  var [sentence, setSentence] = useState('')
  var [result, setResult] = useState(null)
  var [lastKey, setLastKey] = useState('')
  var [copied, setCopied] = useState(false)
  var [piecesCopied, setPiecesCopied] = useState(false)
  var [isPlaying, setIsPlaying] = useState(false)
  var [ruleNotice, setRuleNotice] = useState('')
  var [verbSearch, setVerbSearch] = useState('')
  var [infinitiveVerbSearch, setInfinitiveVerbSearch] = useState('')
  var [timeSearch, setTimeSearch] = useState('')
  var [complementSearch, setComplementSearch] = useState('')
  var [durationSearch, setDurationSearch] = useState('')
  var [displayedVerbs, setDisplayedVerbs] = useState(function () {
    return shuffleVerbs(verbs, (combination && combination.verbId) || 'study')
  })
  var [displayedInfinitiveVerbs, setDisplayedInfinitiveVerbs] = useState(function () {
    var mainId = (combination && combination.verbId) || null
    var pool = verbs.filter(function (v) { return v.id !== mainId })
    return shuffleVerbs(pool, combination && combination.infinitiveVerbId)
  })
  var [displayedTimes, setDisplayedTimes] = useState(function () {
    return shuffleTimes(timeExpressions, combination && combination.timeId, combination && combination.timeText)
  })
  var [displayedComplements, setDisplayedComplements] = useState([])
  var [displayedDurations, setDisplayedDurations] = useState(function () {
    return shuffleDurations(durationsList, 'none')
  })

  useEffect(function () {
    setDisplayedTimes(shuffleTimes(availableTimes, combination && combination.timeId, combination && combination.timeText))
  }, [tenseId, (combination && combination.verbId)])

  // derived
  var tense = tenses.filter(function (item) { return item.id === tenseId })[0]
  var subject = getSubject(combination.subjectId)
  var verb = getVerb(combination.verbId)
  var time = getTime(combination.timeId)
  var complement = getComplement(combination.complementId || 'none')
  var duration = (combination.durationId && combination.durationId !== 'none') ? (durationsList.filter(function (d) { return d.id === combination.durationId })[0] || null) : null
  var infinitiveVerb = combination.infinitiveVerbId ? getVerb(combination.infinitiveVerbId) : null
  var selectedTimeText = combination.timeText || (time && Array.isArray(time.text) ? time.text[0] : (time ? time.text : ''))

  var complementVerb = infinitiveVerb || verb
  function expandComplement(item) {
    if (Array.isArray(item.value)) {
      var out = []
      var articles = Array.isArray(item.articles) ? item.articles : null
      item.value.forEach(function (value) {
        if (item.applyArticle) {
          var computed = articleFor(value)
          var prefix = complementValueId(item.id, value)
          var variants = [computed, '']
          variants.forEach(function (art) {
            var text = art ? (art + ' ' + value) : pluralize(value)
            out.push({
              id: prefix + '__' + (art ? art : 'plural'),
              text: text,
              verbs: item.verbs,
              countable: item.countable,
              plural_subjects: item.plural_subjects,
              baseId: item.id,
              article: art,
              label: item.label,
              context: item.context,
              note: item.note,
            })
          })
        } else if (articles && articles.length) {
          articles.forEach(function (art) {
            var text = art ? (art + ' ' + value) : pluralize(value)
            var baseId = item.value.length === 1 ? item.id : complementValueId(item.id, value)
            out.push({
              id: baseId + '__' + (art ? art : 'plural'),
              text: text,
              verbs: item.verbs,
              countable: item.countable,
              plural_subjects: item.plural_subjects,
              baseId: item.id,
              article: art,
              label: item.label,
              context: item.context,
              note: item.note,
            })
          })
        } else {
          out.push({
            id: complementValueId(item.id, value),
            text: value,
            verbs: item.verbs,
            countable: item.countable,
            plural_subjects: item.plural_subjects,
            baseId: item.id,
            label: item.label,
            context: item.context,
            note: item.note,
          })
        }
      })
      return out
    }
    if (item.id === 'none' || !item.articles || !item.articles.length) return [item]
    var out2 = []
    item.articles.forEach(function (art) {
      var text = art ? (art + ' ' + item.text) : pluralize(item.text)
      var id = item.id + '__' + (art ? art : 'plural')
      out2.push({ id: id, text: text, verbs: item.verbs, baseId: item.id, article: art, plural_subjects: item.plural_subjects })
    })
    return out2
  }
  var availableComplements = complements
    .filter(function (item) {
      if (item.id === 'none' && complementVerb && complementVerb.requiresComplement) return false
      if (item.id === 'none') return true
      return item.verbs.indexOf(complementVerb.id) !== -1
    })
    .reduce(function (acc, item) { return acc.concat(expandComplement(item)) }, [])

  var pluralSubject = subject && (subject.id === 'we' || subject.id === 'they')
  var ambiguousSubject = subject && subject.id === 'you'
  if (!ambiguousSubject) {
    availableComplements = availableComplements.filter(function (item) {
      if (!item.plural_subjects) return true
      var isPluralVariant = item.article === ''
      return pluralSubject ? isPluralVariant : !isPluralVariant
    })
  }

  if (!availableComplements.some(function (item) { return item.id === (combination.complementId || 'none') })) {
    var selectedId = combination.complementId || 'none'
    var familyPrefix = selectedId.replace(/__(plural|a|an|the)$/, '')
    var family = availableComplements.filter(function (item) {
      return item.id !== 'none' && item.id.indexOf(familyPrefix + '__') === 0
    })
    var allowedTenses = family.filter(function (item) { return item.article === '' })[0] || family[0]
    if (allowedTenses) {
      combination.complementId = allowedTenses.id
      complement = getComplement(allowedTenses.id)
    } else if (availableComplements.length && availableComplements[0].id !== 'none') {
      combination.complementId = availableComplements[0].id
      complement = getComplement(availableComplements[0].id)
    } else {
      combination.complementId = 'none'
      complement = getComplement('none')
    }
  }
  var availableVerbs = verbsForTime(time, tenseId)
  var continuousTenses = ['present_continuous', 'past_continuous', 'future_continuous', 'present_perfect_continuous', 'past_perfect_continuous', 'future_perfect_continuous']
  if (continuousTenses.indexOf(tenseId) !== -1) {
    var nonStative = availableVerbs.filter(function (item) { return !item.stative })
    if (nonStative.length) availableVerbs = nonStative
  }
  availableVerbs = availableVerbs.filter(function (item) { return !item.infinitiveOnly })
  if (availableVerbs.length && !availableVerbs.some(function (item) { return item.id === combination.verbId })) {
    combination.verbId = availableVerbs[0].id
    verb = getVerb(combination.verbId)
  }
  var filterVerbId = infinitiveVerb ? infinitiveVerb.id : verb.id
  var allowedVerbsForTime = null
  if (time && time.allowedVerbs) {
    var g = time.allowedVerbs.global
    var t = time.allowedVerbs[tenseId]
    if (Array.isArray(g) || Array.isArray(t)) {
      var merged = []
      if (Array.isArray(g)) merged = merged.concat(g)
      if (Array.isArray(t)) merged = merged.concat(t)
      var seen = {}
      allowedVerbsForTime = []
      for (var i = 0; i < merged.length; i++) {
        if (!seen[merged[i]]) { seen[merged[i]] = true; allowedVerbsForTime.push(merged[i]) }
      }
    }
  }
  var availableTimes = timesForVerb(filterVerbId, tenseId)
  var availableDurations = durationsForVerb(filterVerbId, tenseId)
  
  if (combination.durationId && combination.durationId !== 'none' && !availableDurations.some(function (d) { return d.id === combination.durationId })) {
    combination.durationId = 'none'
  }

  if (time && !availableTimes.some(function (item) { return item.id === time.id })) {
    var newTimeId = availableTimes[Math.floor(Math.random() * availableTimes.length)].id
    var newTime = getTime(newTimeId)
    var updatedCombo = applyExpressionRules(combination, tenseId, newTime, combination.durationId, combination.complementId || 'none', availableComplements, combination.complementId || 'none')

    combination.timeId = updatedCombo.timeId
    combination.durationId = updatedCombo.durationId
    combination.complementId = updatedCombo.complementId
    time = newTime
    combination.timeText = time && Array.isArray(time.text) ? time.text[0] : (time ? time.text : '')
    selectedTimeText = combination.timeText
    complement = getComplement(combination.complementId || 'none')
    built = null
  }

  var built = buildSentence(tenseId, subject, verb, time, polarity, complement, selectedTimeText, infinitiveVerb, duration && duration.id !== 'none' ? duration.text : '')
  var isQuestion = polarity === 'question' || polarity === 'question_negative'
  var piecesText = built.parts.join(' ') + (isQuestion ? '?' : '')

  // effects for complements/durations/infinitive
  useEffect(function () {
    setDisplayedComplements(shuffleComplements(availableComplements, combination && (combination.complementId || 'none')))
  }, [tenseId, (combination && combination.verbId), (combination && combination.infinitiveVerbId), (combination && combination.subjectId)])

  useEffect(function () {
    var sel = combination && (combination.complementId || 'none')
    if (!sel || sel === 'none') return
    if (displayedComplements.some(function (c) { return c.id === sel })) return
    if (!availableComplements.some(function (c) { return c.id === sel })) return
    setDisplayedComplements(shuffleComplements(availableComplements, sel))
  }, [combination && combination.complementId])

  useEffect(function () {
    setDisplayedDurations(shuffleDurations(availableDurations, combination && (combination.durationId || 'none')))
  }, [tenseId, (combination && combination.verbId)])

  // The search boxes filter options that depend on the tense and the selected
  // verb. When those options change, a filter typed for the previous verb
  // usually matches nothing and the panel looks broken with an empty list, so
  // drop the filters instead. The verb search is left alone: it is where the
  // verb change comes from.
  useEffect(function () {
    setTimeSearch('')
    setComplementSearch('')
    setDurationSearch('')
    setInfinitiveVerbSearch('')
  }, [tenseId, (combination && combination.verbId), (combination && combination.infinitiveVerbId)])

  useEffect(function () {
    var v = verbs.filter(function (item) { return item.id === combination.verbId })[0]
    if (v && v.takesInfinitive) {
      setDisplayedInfinitiveVerbs(shuffleVerbs(verbs.filter(function (v) { return v.id !== combination.verbId }), combination.infinitiveVerbId || null))
    } else {
      if (combination.infinitiveVerbId) {
        setCombination(function (prev) {
          return { subjectId: prev.subjectId, verbId: prev.verbId, timeId: prev.timeId, complementId: prev.complementId || 'none', timeText: prev.timeText, infinitiveVerbId: null, durationId: prev.durationId || 'none' }
        })
      }
    }
  }, [combination.verbId])

  function findVerb(term) {
    var q = String(term || '').trim().toLowerCase()
    if (!q) return null
    var pool = availableVerbs.length ? availableVerbs : verbs
    var exact = pool.filter(function (v) { return v.id.toLowerCase() === q })[0]
    if (exact) return exact
    var startsId = pool.filter(function (v) { return v.id.toLowerCase().indexOf(q) === 0 })[0]
    if (startsId) return startsId
    var startsBase = pool.filter(function (v) { return v.base.toLowerCase().indexOf(q) === 0 })[0]
    if (startsBase) return startsBase
    return pool.filter(function (v) { return v.id.toLowerCase().indexOf(q) !== -1 || v.base.toLowerCase().indexOf(q) !== -1 })[0] || null
  }

  function handleVerbSearch(term) {
    setVerbSearch(term)
    var match = findVerb(term)
    if (!match) return
    setCombination(function (prev) {
      var sel = verbs.filter(function (v) { return v.id === match.id })[0]
      return { subjectId: prev.subjectId, verbId: match.id, timeId: prev.timeId, complementId: 'none', timeText: prev.timeText, infinitiveVerbId: (sel && sel.takesInfinitive) ? (prev.infinitiveVerbId || null) : null, durationId: 'none' }
    })
    setDisplayedVerbs(function (prev) {
      var without = prev.filter(function (v) { return v.id !== match.id })
      var next = without.slice(0, 8)
      next.push(match)
      return next
    })
  }

  function handleInfinitiveVerbSearch(term) {
    setInfinitiveVerbSearch(term)
    var q = String(term || '').trim().toLowerCase()
    if (!q) return
    var mainId = combination && combination.verbId
    var pool = verbs.filter(function (v) { return v.id !== mainId })
    var match =
      pool.filter(function (v) { return v.id.toLowerCase() === q })[0] ||
      pool.filter(function (v) { return v.id.toLowerCase().indexOf(q) === 0 })[0] ||
      pool.filter(function (v) { return v.base.toLowerCase().indexOf(q) === 0 })[0] ||
      pool.filter(function (v) { return v.id.toLowerCase().indexOf(q) !== -1 || v.base.toLowerCase().indexOf(q) !== -1 })[0] ||
      null
    if (!match) return
    setPart('infinitiveVerbId', match.id)
  }

  function reset(tenseToUse) {
    setTenseId(tenseToUse)
    var combo = randomCombination(tenseToUse)
    combo.timeId = null
    combo.timeText = ''
    combo.durationId = 'none'
    if (combination && combination.verbId) {
      combo.verbId = combination.verbId
    }
    setCombination(combo)
    setDisplayedTimes(shuffleTimes(timeExpressions, null, ''))
    setVerbSearch('')
    setInfinitiveVerbSearch('')
    setTimeSearch('')
    setComplementSearch('')
    setDurationSearch('')
    setSentence('')
    setResult(null)
    setLastKey('')
    setCopied(false)
    setPiecesCopied(false)
    setRuleNotice('')
  }

  function setPart(part, id, text) {

    
    var next = {
      subjectId: combination.subjectId,
      verbId: combination.verbId,
      timeId: combination.timeId,
      complementId: combination.complementId || 'none',
      timeText: combination.timeText || selectedTimeText,
      infinitiveVerbId: combination.infinitiveVerbId,
      durationId: combination.durationId || 'none',
    }
    next[part] = id
    if (part === 'timeId') {
      next.timeText = text || ''
      // Don't clear duration/complement here - let applyExpressionRules decide based on rules
    }
    if (part === 'verbId') {
      next.complementId = 'none'
      next.durationId = 'none'
      next.timeId = 'none'
      var sel = verbs.filter(function (v) { return v.id === id })[0]
      if (sel && displayedVerbs.indexOf(sel) === -1) {
        var deduped = displayedVerbs.slice()
        if (deduped.length >= 9) deduped.pop()
        deduped.push(sel)
        setDisplayedVerbs(deduped)
      }
      var selVerb = verbs.filter(function (v) { return v.id === id })[0]
      next.infinitiveVerbId = null
      if (selVerb && selVerb.takesInfinitive) {
        setDisplayedInfinitiveVerbs(shuffleVerbs(verbs, null))
      }
    }
    if (part === 'infinitiveVerbId') {
      var selInf = verbs.filter(function (v) { return v.id === id })[0]
      if (selInf && displayedInfinitiveVerbs.indexOf(selInf) === -1) {
        var dedupedInf = displayedInfinitiveVerbs.slice()
        if (dedupedInf.length >= 9) dedupedInf.pop()
        dedupedInf.push(selInf)
        setDisplayedInfinitiveVerbs(dedupedInf)
      }
    }
    var updated
    if (part === 'durationId') {
      // When selecting duration: first check time compatibility
      updated = applyDurationRules(next, tenseId, getTime(next.timeId), next.durationId)
      // Then apply expression rules for other checks (but don't clear duration here)
      updated = applyExpressionRules(updated, tenseId, getTime(updated.timeId), updated.durationId, updated.complementId || 'none', availableComplements, combination.complementId || 'none')
    } else {
      updated = applyExpressionRules(next, tenseId, getTime(next.timeId), next.durationId, next.complementId || 'none', availableComplements, combination.complementId || 'none')
    }

    var prevComplement = combination.complementId || 'none'
    var updatedTime = getTime(updated.timeId)
    var notice = ''
    var requiresComplement = requiresComplementFor(updatedTime, tenseId)
    var triggeredByTime = part === 'timeId' && prevComplement === 'none'
    var triggeredByComplementNone = part === 'complementId' && id === 'none'
    if (requiresComplement && updated.complementId !== 'none' && (triggeredByTime || triggeredByComplementNone)) {
      notice = 'This time expression requires a complement, so "none" can\'t be selected.'
    }

    setRuleNotice(notice)
    setCombination(updated)

    setResult(null)
    setLastKey('')
    setCopied(false)
    setPiecesCopied(false)
  }

  function check(event) {
    event.preventDefault()
    if (!sentence.trim()) return
    var evaluation = evaluateSentence(tenseId, subject, verb, time, sentence, polarity, complement, selectedTimeText, infinitiveVerb, duration && duration.id !== 'none' ? duration.text : '')
    setResult(evaluation)
    var key = [tenseId, combination.subjectId, combination.verbId, combination.timeId, String(sentence || '').trim().toLowerCase()].join('|')
    if (key !== lastKey) {
      recordAnswer(tenseId, evaluation.grammatical)
      setLastKey(key)
    }
  }

  function copyAiPrompt() {
    if (!result) return
    var text = result.aiPrompt
    function fallback() {
      var area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', 'readonly')
      area.style.position = 'fixed'
      area.style.top = '-1000px'
      document.body.appendChild(area)
      area.select()
      try { document.execCommand('copy') } catch (error) {}
      document.body.removeChild(area)
      setCopied(true)
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { setCopied(true) }).catch(fallback)
    } else {
      fallback()
    }
  }

  return {
    // state
    tenseId, setTenseId, polarity, setPolarity, combination, setCombination, sentence, setSentence,
    result, setResult, lastKey, setLastKey, copied, setCopied, piecesCopied, setPiecesCopied,
    isPlaying, setIsPlaying, ruleNotice, setRuleNotice, verbSearch, setVerbSearch, infinitiveVerbSearch, setInfinitiveVerbSearch,
    timeSearch, setTimeSearch, complementSearch, setComplementSearch, durationSearch, setDurationSearch,
    displayedVerbs, setDisplayedVerbs, displayedInfinitiveVerbs, setDisplayedInfinitiveVerbs,
    displayedTimes, setDisplayedTimes, displayedComplements, setDisplayedComplements,
    displayedDurations, setDisplayedDurations,
    // derived
    tense, subject, verb, time, complement, duration, infinitiveVerb, selectedTimeText, allowedVerbsForTime,
    complementVerb, availableComplements, availableVerbs, availableTimes, availableDurations,
    built, isQuestion, piecesText,
    // handlers
    findVerb, handleVerbSearch, handleInfinitiveVerbSearch, reset, setPart, check, copyAiPrompt,
    // shuffles
    shuffleVerbs, shuffleTimes, shuffleComplements, shuffleDurations,
    // data
    subjects, verbs, timeExpressions, tenses, complements, durationsList,
    continuousTenses: ['present_continuous', 'past_continuous', 'future_continuous', 'present_perfect_continuous', 'past_perfect_continuous', 'future_perfect_continuous'],
    // exit
    onExit, recordAnswer,
  }
}