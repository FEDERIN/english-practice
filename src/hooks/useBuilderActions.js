import { verbs, timeExpressions, getTime, randomCombination, timesForVerb, thirdPersonForm, ingForm, loadAllComplements } from '../data/sentenceBuilder.js'
import { durations as durationsList } from '../data/durations.js'
import { VERB_CAP } from '../data/pickerCaps.js'
import { requiresComplementFor, applyExpressionRules, applyDurationRules, applyComplementTimeRules, isTimeCompatibleWithComplement, applyComplementDurationRules, isDurationCompatibleWithComplement, isDurationTimeReferenceSatisfied, durationRequiresTimeReference, isDurationCompatibleWithTime, pickTimeForDurationRequirement, isTimeCompatibleWithPolarity, isTimeBlockedByVerbComplementRule, isDurationBlockedByVerbComplementRule, isTimeBlockedByValueComplementRule, isDurationBlockedByValueComplementRule } from './builderRules.js'
import { shuffleVerbs, shuffleTimes } from './builderPickers.js'
import { generateSentenceBatch, sentenceBatchToTxt, sentenceBatchToJson } from '../utils/generateSentenceBatch.js'

function durationCategoryIdOf(id) {
  if (!id || id === 'none') return null
  for (var i = 0; i < durationsList.length; i++) {
    if (durationsList[i].id === id) return durationsList[i].categoryId || null
  }
  return null
}

function downloadTextFile(filename, content, mimeType) {
  var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' })
  var url = URL.createObjectURL(blob)
  var link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function useBuilderActions(params) {
  var tenseId = params.tenseId
  var activeCombination = params.activeCombination
  var selectedTimeText = params.selectedTimeText
  var availableVerbs = params.availableVerbs
  var availableInfinitiveVerbs = params.availableInfinitiveVerbs || []
  var availableComplements = params.availableComplements
  var polarity = params.polarity
  var selectedVerbLevels = params.selectedVerbLevels
  var generatedBatch = params.generatedBatch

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
  var setGeneratedBatch = params.setGeneratedBatch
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
    var pool = (availableInfinitiveVerbs && availableInfinitiveVerbs.length)
      ? availableInfinitiveVerbs.filter(function (v) { return v.id !== mainId && !v.noInfinitive })
      : verbs.filter(function (v) { return v.id !== mainId && !v.noInfinitive })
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
    var combo = randomCombination(tenseToUse, selectedVerbLevels)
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
    if (typeof setGeneratedBatch === 'function') setGeneratedBatch(null)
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
      var selectedTimeObj = getTime(id)
      if (selectedTimeObj && !isTimeCompatibleWithPolarity(selectedTimeObj, tenseId, polarity)) {
        setRuleNotice('This time expression is not compatible with the selected polarity.')
        return
      }
      var complementVerbIdForTime = next.infinitiveVerbId || next.verbId
      var selectedComplementObjForTime = null
      for (var sci = 0; sci < (availableComplements || []).length; sci++) {
        if (availableComplements[sci].id === (next.complementId || 'none')) { selectedComplementObjForTime = availableComplements[sci]; break }
      }
      if (selectedTimeObj && selectedComplementObjForTime && isTimeBlockedByVerbComplementRule(selectedComplementObjForTime, complementVerbIdForTime, selectedTimeObj)) {
        setRuleNotice('This verb+complement rule blocks that time expression.')
        return
      }
      if (selectedTimeObj && selectedComplementObjForTime && isTimeBlockedByValueComplementRule(selectedComplementObjForTime, selectedTimeObj)) {
        setRuleNotice('This complement rule blocks that time expression.')
        return
      }
    }
    if (part === 'verbId') {
      next.complementId = 'none'
      next.durationId = 'none'
      next.timeId = 'none'
      var sel = verbs.filter(function (v) { return v.id === id })[0]
      if (sel && !displayedVerbs.some(function (d) { return d.id === sel.id })) {
        var deduped = displayedVerbs.slice()
        if (deduped.length >= VERB_CAP) deduped.pop()
        deduped.push(Object.assign({}, sel, { third: thirdPersonForm(sel), ing: ingForm(sel) }))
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
      if (selInf && !displayedInfinitiveVerbs.some(function (d) { return d.id === selInf.id })) {
        var dedupedInf = displayedInfinitiveVerbs.slice()
        if (dedupedInf.length >= VERB_CAP) dedupedInf.pop()
        dedupedInf.push(Object.assign({}, selInf, { third: thirdPersonForm(selInf), ing: ingForm(selInf) }))
        setDisplayedInfinitiveVerbs(dedupedInf)
      }
    }
    if (part === 'durationId' && id && id !== 'none') {
      var complementVerbIdForDuration = next.infinitiveVerbId || next.verbId
      var activeVerbForDuration = null
      for (var avd = 0; avd < verbs.length; avd++) {
        if (verbs[avd].id === complementVerbIdForDuration) { activeVerbForDuration = verbs[avd]; break }
      }
      if (activeVerbForDuration && activeVerbForDuration.excludeDuration === true) {
        setRuleNotice('This verb does not allow a duration.')
        return
      }

      var selectedDurationObjForRule = durationsList.filter(function (d) { return d.id === id })[0] || null
      var selectedComplementObjForDuration = null
      for (var scd = 0; scd < (availableComplements || []).length; scd++) {
        if (availableComplements[scd].id === (next.complementId || 'none')) { selectedComplementObjForDuration = availableComplements[scd]; break }
      }
      if (selectedDurationObjForRule && selectedComplementObjForDuration && isDurationBlockedByVerbComplementRule(selectedComplementObjForDuration, complementVerbIdForDuration, selectedDurationObjForRule)) {
        setRuleNotice('This verb+complement rule blocks that duration.')
        return
      }
      if (selectedDurationObjForRule && selectedComplementObjForDuration && isDurationBlockedByValueComplementRule(selectedComplementObjForDuration, selectedDurationObjForRule)) {
        setRuleNotice('This complement rule blocks that duration.')
        return
      }
    }
    var updated
    var nextDurationCategoryId = durationCategoryIdOf(next.durationId)
    var nextVerbId = next.verbId
    var nextRuleVerbId = next.infinitiveVerbId || next.verbId
    if (part === 'durationId') {
      updated = applyDurationRules(next, tenseId, getTime(next.timeId), next.durationId, nextDurationCategoryId, nextRuleVerbId)
      var updatedDurationCategoryId = durationCategoryIdOf(updated.durationId)
      updated = applyExpressionRules(updated, tenseId, getTime(updated.timeId), updated.durationId, updated.complementId || 'none', availableComplements, activeCombination.complementId || 'none', updatedDurationCategoryId, nextRuleVerbId)
    } else {
      updated = applyExpressionRules(next, tenseId, getTime(next.timeId), next.durationId, next.complementId || 'none', availableComplements, activeCombination.complementId || 'none', nextDurationCategoryId, nextRuleVerbId)
    }

    var prevComplement = activeCombination.complementId || 'none'
    var updatedComplementObj = null
    for (var ac = 0; ac < (availableComplements || []).length; ac++) {
      if (availableComplements[ac].id === (updated.complementId || 'none')) { updatedComplementObj = availableComplements[ac]; break }
    }
    var beforeComplementTimeRule = updated.timeId
    var blockedTimeObj = getTime(updated.timeId)
    updated = applyComplementTimeRules(updated, updatedComplementObj, blockedTimeObj)
    var beforeComplementDurationRule = updated.durationId
    var blockedDurationObj = (updated.durationId && updated.durationId !== 'none') ? (durationsList.filter(function (d) { return d.id === updated.durationId })[0] || null) : null
    updated = applyComplementDurationRules(updated, updatedComplementObj, blockedDurationObj)

    var complementVerbIdForRule = updated.infinitiveVerbId || updated.verbId
    var beforeVerbCompTimeRule = updated.timeId
    var blockedVerbCompTimeObj = getTime(updated.timeId)
    if (blockedVerbCompTimeObj && updatedComplementObj && isTimeBlockedByVerbComplementRule(updatedComplementObj, complementVerbIdForRule, blockedVerbCompTimeObj)) {
      updated = Object.assign({}, updated, { timeId: null, timeText: '' })
    }
    var beforeValueCompTimeRule = updated.timeId
    var blockedValueCompTimeObj = getTime(updated.timeId)
    if (blockedValueCompTimeObj && updatedComplementObj && isTimeBlockedByValueComplementRule(updatedComplementObj, blockedValueCompTimeObj)) {
      updated = Object.assign({}, updated, { timeId: null, timeText: '' })
    }
    var beforeVerbCompDurationRule = updated.durationId
    var blockedVerbCompDurationObj = (updated.durationId && updated.durationId !== 'none') ? (durationsList.filter(function (d) { return d.id === updated.durationId })[0] || null) : null
    if (blockedVerbCompDurationObj && updatedComplementObj && isDurationBlockedByVerbComplementRule(updatedComplementObj, complementVerbIdForRule, blockedVerbCompDurationObj)) {
      updated = Object.assign({}, updated, { durationId: 'none' })
    }
    var beforeValueCompDurationRule = updated.durationId
    var blockedValueCompDurationObj = (updated.durationId && updated.durationId !== 'none') ? (durationsList.filter(function (d) { return d.id === updated.durationId })[0] || null) : null
    if (blockedValueCompDurationObj && updatedComplementObj && isDurationBlockedByValueComplementRule(updatedComplementObj, blockedValueCompDurationObj)) {
      updated = Object.assign({}, updated, { durationId: 'none' })
    }

    var updatedTime = getTime(updated.timeId)
    var triggeredByComplementNone = part === 'complementId' && id === 'none'
    var triggeredByTime = part === 'timeId' && prevComplement === 'none'
    var requiresComplement = requiresComplementFor(updatedTime, tenseId, nextRuleVerbId)
    var clearedTimeBecauseComplementNone = false
    if (triggeredByComplementNone && requiresComplement) {
      updated.complementId = 'none'
      updated.timeId = 'none'
      updated.timeText = ''
      updatedTime = null
      requiresComplement = false
      clearedTimeBecauseComplementNone = true
    }

    var beforeTimeRefDurationRule = updated.durationId
    var timeRefAutoPicked = false
    var timeRefCleared = false
    var durationClearedByTimeNone = false
    if (updated.durationId && updated.durationId !== 'none') {
      var durationObjForTimeRef = durationsList.filter(function (d) { return d.id === updated.durationId })[0] || null
      if (durationObjForTimeRef && !isDurationTimeReferenceSatisfied(durationObjForTimeRef, tenseId, updated.timeId)) {
        var userClearedTime = part === 'timeId' && (!id || id === 'none')
        if (userClearedTime || clearedTimeBecauseComplementNone) {
          updated.durationId = 'none'
          durationClearedByTimeNone = true
        } else {
          var availableTimesForPick = timesForVerb(nextRuleVerbId, tenseId)
          var allTimesForTense = timeExpressions.filter(function (t) {
            return (t.allowedTenses || []).indexOf(tenseId) !== -1
          })
          var pickedTime = pickTimeForDurationRequirement(
            availableTimesForPick,
            allTimesForTense,
            tenseId,
            updated.durationId,
            durationObjForTimeRef.categoryId || null,
            nextRuleVerbId,
            updatedComplementObj,
            polarity
          )
          if (pickedTime) {
            updated.timeId = pickedTime.id
            updated.timeText = Array.isArray(pickedTime.text) ? pickedTime.text[0] : (pickedTime.text || '')
            updated = applyExpressionRules(updated, tenseId, pickedTime, updated.durationId, updated.complementId || 'none', availableComplements, activeCombination.complementId || 'none', durationObjForTimeRef.categoryId || null, nextRuleVerbId)
            timeRefAutoPicked = true
          } else {
            updated.timeId = null
            updated.timeText = ''
            updated.durationId = 'none'
            timeRefCleared = true
          }
        }
      }
    }
    var notice = ''
    if (clearedTimeBecauseComplementNone) {
      notice = 'This time expression requires a complement, so the time was cleared.'
    } else if (requiresComplement && updated.complementId !== 'none' && triggeredByTime) {
      notice = 'This time expression requires a complement, so "none" can\'t be selected.'
    }
    if (beforeComplementTimeRule && !updated.timeId && !isTimeCompatibleWithComplement(updatedComplementObj, blockedTimeObj)) {
      notice = 'This complement does not allow that time expression, so the time was cleared.'
    }
    if (beforeComplementDurationRule && beforeComplementDurationRule !== 'none' && updated.durationId === 'none' && !isDurationCompatibleWithComplement(updatedComplementObj, blockedDurationObj)) {
      notice = 'This complement does not allow that duration, so the duration was cleared.'
    }
    if (beforeVerbCompTimeRule && !updated.timeId && updatedComplementObj && isTimeBlockedByVerbComplementRule(updatedComplementObj, complementVerbIdForRule, blockedVerbCompTimeObj)) {
      notice = 'This verb+complement rule blocks that time expression, so the time was cleared.'
    } else if (beforeValueCompTimeRule && !updated.timeId && updatedComplementObj && isTimeBlockedByValueComplementRule(updatedComplementObj, blockedValueCompTimeObj)) {
      notice = 'This complement rule blocks that time expression, so the time was cleared.'
    }
    if (beforeVerbCompDurationRule && beforeVerbCompDurationRule !== 'none' && updated.durationId === 'none' && updatedComplementObj && isDurationBlockedByVerbComplementRule(updatedComplementObj, complementVerbIdForRule, blockedVerbCompDurationObj)) {
      notice = 'This verb+complement rule blocks that duration, so the duration was cleared.'
    } else if (beforeValueCompDurationRule && beforeValueCompDurationRule !== 'none' && updated.durationId === 'none' && updatedComplementObj && isDurationBlockedByValueComplementRule(updatedComplementObj, blockedValueCompDurationObj)) {
      notice = 'This complement rule blocks that duration, so the duration was cleared.'
    }
    if (timeRefAutoPicked) {
      notice = 'This duration requires a time expression, so a time was selected.'
    }
    if (timeRefCleared) {
      notice = 'This duration requires a time expression, but none was compatible, so time and duration were cleared.'
    }
    if (durationClearedByTimeNone) {
      notice = clearedTimeBecauseComplementNone
        ? 'This time expression requires a complement, so the time was cleared. The duration was also cleared because it requires a time expression.'
        : 'This duration requires a time expression, so the duration was cleared.'
    }

    if ((part === 'subjectId' || part === 'verbId' || part === 'infinitiveVerbId') && typeof setGeneratedBatch === 'function') {
      setGeneratedBatch(null)
    }
    setRuleNotice(notice)
    setCombination(updated)
    setPiecesCopied(false)
  }

  function generateBatch() {
    return Promise.resolve(loadAllComplements()).then(function () {
      var result = generateSentenceBatch({
        tenseId: tenseId,
        polarity: polarity,
        subjectId: activeCombination.subjectId,
        verbId: activeCombination.verbId,
        count: 100,
        selectedVerbLevels: selectedVerbLevels,
      })
      if (typeof setGeneratedBatch === 'function') setGeneratedBatch(result)
      return result
    })
  }

  function downloadGeneratedTxt() {
    if (!generatedBatch || !generatedBatch.items || !generatedBatch.items.length) return
    var name = 'sentences_' + activeCombination.subjectId + '_' + activeCombination.verbId + '.txt'
    downloadTextFile(name, sentenceBatchToTxt(generatedBatch.items), 'text/plain;charset=utf-8')
  }

  function downloadGeneratedJson() {
    if (!generatedBatch || !generatedBatch.items || !generatedBatch.items.length) return
    var name = 'sentences_' + activeCombination.subjectId + '_' + activeCombination.verbId + '.json'
    downloadTextFile(name, sentenceBatchToJson(generatedBatch.items), 'application/json;charset=utf-8')
  }

  return { findVerb, handleVerbSearch, handleInfinitiveVerbSearch, reset, setPart, generateBatch, downloadGeneratedTxt, downloadGeneratedJson }
}
