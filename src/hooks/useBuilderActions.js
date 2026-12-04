import { verbs, timeExpressions, getTime, randomCombination, timesForVerb } from '../data/sentenceBuilder.js'
import { VERB_CAP } from '../data/pickerCaps.js'
import { requiresComplementFor, applyExpressionRules, applyDurationRules } from './builderRules.js'
import { shuffleVerbs, shuffleTimes } from './builderPickers.js'

export function useBuilderActions(params) {
  var tenseId = params.tenseId
  var activeCombination = params.activeCombination
  var selectedTimeText = params.selectedTimeText
  var availableVerbs = params.availableVerbs
  var availableComplements = params.availableComplements

  var setTenseId = params.setTenseId
  var setCombination = params.setCombination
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
    setPart('verbId', match.id)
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
    var resetTimes = timesForVerb(combo.verbId, tenseToUse)
    setDisplayedTimes(shuffleTimes(resetTimes && resetTimes.length ? resetTimes : timeExpressions, null, ''))
    setVerbSearch('')
    setInfinitiveVerbSearch('')
    setTimeSearch('')
    setComplementSearch('')
    setDurationSearch('')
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
        if (deduped.length >= VERB_CAP) deduped.pop()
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
        if (dedupedInf.length >= VERB_CAP) dedupedInf.pop()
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
    setPiecesCopied(false)
  }

  return { findVerb, handleVerbSearch, handleInfinitiveVerbSearch, reset, setPart }
}
