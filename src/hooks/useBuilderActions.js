import { verbs, timeExpressions, getTime, evaluateSentence, randomCombination } from '../data/sentenceBuilder.js'
import { requiresComplementFor, applyExpressionRules, applyDurationRules } from './builderRules.js'
import { shuffleVerbs, shuffleTimes } from './builderPickers.js'

export function useBuilderActions(params) {
  var tenseId = params.tenseId
  var activeCombination = params.activeCombination
  var selectedTimeText = params.selectedTimeText
  var availableVerbs = params.availableVerbs
  var availableComplements = params.availableComplements
  var subject = params.subject
  var verb = params.verb
  var time = params.time
  var complement = params.complement
  var infinitiveVerb = params.infinitiveVerb
  var duration = params.duration
  var polarity = params.polarity
  var sentence = params.sentence
  var result = params.result
  var lastKey = params.lastKey

  var setTenseId = params.setTenseId
  var setCombination = params.setCombination
  var setSentence = params.setSentence
  var setResult = params.setResult
  var setLastKey = params.setLastKey
  var setCopied = params.setCopied
  var setPiecesCopied = params.setPiecesCopied
  var setRuleNotice = params.setRuleNotice
  var setVerbSearch = params.setVerbSearch
  var setInfinitiveVerbSearch = params.setInfinitiveVerbSearch
  var setTimeSearch = params.setTimeSearch
  var setComplementSearch = params.setComplementSearch
  var setDurationSearch = params.setDurationSearch
  var setDisplayedVerbs = params.setDisplayedVerbs
  var setDisplayedInfinitiveVerbs = params.setDisplayedInfinitiveVerbs
  var setDisplayedTimes = params.setDisplayedTimes
  var displayedVerbs = params.displayedVerbs
  var displayedInfinitiveVerbs = params.displayedInfinitiveVerbs
  var recordAnswer = params.recordAnswer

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
    var mainId = activeCombination && activeCombination.verbId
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
    if (activeCombination && activeCombination.verbId) {
      combo.verbId = activeCombination.verbId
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
      subjectId: activeCombination.subjectId,
      verbId: activeCombination.verbId,
      timeId: activeCombination.timeId,
      complementId: activeCombination.complementId || 'none',
      timeText: activeCombination.timeText || selectedTimeText,
      infinitiveVerbId: activeCombination.infinitiveVerbId,
      durationId: activeCombination.durationId || 'none',
    }
    next[part] = id
    if (part === 'timeId') {
      next.timeText = text || ''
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
      updated = applyDurationRules(next, tenseId, getTime(next.timeId), next.durationId)
      updated = applyExpressionRules(updated, tenseId, getTime(updated.timeId), updated.durationId, updated.complementId || 'none', availableComplements, activeCombination.complementId || 'none')
    } else {
      updated = applyExpressionRules(next, tenseId, getTime(next.timeId), next.durationId, next.complementId || 'none', availableComplements, activeCombination.complementId || 'none')
    }

    var prevComplement = activeCombination.complementId || 'none'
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
    var key = [tenseId, activeCombination.subjectId, activeCombination.verbId, activeCombination.timeId, String(sentence || '').trim().toLowerCase()].join('|')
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

  return { findVerb, handleVerbSearch, handleInfinitiveVerbSearch, reset, setPart, check, copyAiPrompt }
}
