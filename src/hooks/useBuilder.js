import { durations as durationsList } from '../data/durations.js'
import {
  subjects,
  verbs,
  timeExpressions,
  tenses,
  complements,
  buildSentence,
  resolveDurationOrder,
  loadComplementsForVerb,
  loadComplementByBaseId,
  VERB_LEVELS,
} from '../data/sentenceBuilder.js'
import { shuffleVerbs, shuffleTimes, shuffleComplements, shuffleDurations } from './builderPickers.js'
import { deriveBuilderState, sameCombination } from './builderDerived.js'
import { useBuilderState } from './useBuilderState.js'
import { useBuilderPickers } from './useBuilderPickers.js'
import { useBuilderActions } from './useBuilderActions.js'
import { isTimeCompatibleWithPolarity } from './builderRules.js'
import { useEffect, useState } from 'react'

export function useBuilder() {
  var state = useBuilderState()
  var derived = deriveBuilderState({ tenseId: state.tenseId, combination: state.combination, polarity: state.polarity, selectedVerbLevels: state.selectedVerbLevels })
  var [complementLoadTick, setComplementLoadTick] = useState(0)
  var activeCombination = derived.combination

  useEffect(function () {
    if (!sameCombination(state.combination, derived.combination)) {
      state.setCombination(derived.combination)
    }
  }, [state.tenseId, state.combination, state.polarity])

  useEffect(function () {
    var verbId = derived.complementVerb && derived.complementVerb.id
    if (!verbId) return
    var cancelled = false
    var p = Promise.resolve(loadComplementsForVerb(verbId))
    var selectedComplementId = activeCombination && activeCombination.complementId
    if (selectedComplementId && selectedComplementId !== 'none') {
      var baseId = String(selectedComplementId).split('__')[0]
      p = p.then(function () { return loadComplementByBaseId(baseId) })
    }
    p.then(function () {
      if (!cancelled) setComplementLoadTick(function (n) { return n + 1 })
    }).catch(function () {
      if (!cancelled) setComplementLoadTick(function (n) { return n + 1 })
    })
    return function () { cancelled = true }
  }, [derived.complementVerb && derived.complementVerb.id, activeCombination && activeCombination.complementId])

  var pickers = useBuilderPickers({
    tenseId: state.tenseId,
    activeCombination: activeCombination,
    availableVerbs: derived.availableVerbs,
    availableTimes: derived.availableTimes,
    availableComplements: derived.availableComplements,
    availableDurations: derived.availableDurations,
    availableInfinitiveVerbs: derived.availableInfinitiveVerbs,
  })

  var actions = useBuilderActions({
    tenseId: state.tenseId,
    activeCombination: activeCombination,
    selectedTimeText: derived.selectedTimeText,
    availableVerbs: derived.availableVerbs,
    availableInfinitiveVerbs: derived.availableInfinitiveVerbs,
    availableComplements: derived.availableComplements,
    polarity: state.polarity,
    selectedVerbLevels: state.selectedVerbLevels,
    generatedBatch: state.generatedBatch,
    setTenseId: state.setTenseId,
    setCombination: state.setCombination,
    setPiecesCopied: state.setPiecesCopied,
    setRuleNotice: state.setRuleNotice,
    setVerbSearch: pickers.setVerbSearch,
    setInfinitiveVerbSearch: pickers.setInfinitiveVerbSearch,
    setTimeSearch: pickers.setTimeSearch,
    setComplementSearch: pickers.setComplementSearch,
    setDurationSearch: pickers.setDurationSearch,
    setDisplayedVerbs: pickers.setDisplayedVerbs,
    setDisplayedInfinitiveVerbs: pickers.setDisplayedInfinitiveVerbs,
    setDisplayedTimes: pickers.setDisplayedTimes,
    setGeneratedBatch: state.setGeneratedBatch,
    displayedVerbs: pickers.displayedVerbs,
    displayedInfinitiveVerbs: pickers.displayedInfinitiveVerbs,
  })

  function setPolarity(next) {
    state.setPolarity(next)
    state.setGeneratedBatch(null)
    var currentTime = derived.time
    if (currentTime && !isTimeCompatibleWithPolarity(currentTime, state.tenseId, next)) {
      state.setRuleNotice('This time expression is not compatible with the selected polarity, so the time was cleared.')
    } else {
      state.setRuleNotice('')
    }
  }

  function toggleVerbLevel(level) {
    state.setSelectedVerbLevels(function (prev) {
      var has = prev.indexOf(level) !== -1
      var next = has ? prev.filter(function (l) { return l !== level }) : prev.concat([level])
      var ordered = VERB_LEVELS.filter(function (l) { return next.indexOf(l) !== -1 })
      return ordered.length ? ordered : prev
    })
    state.setGeneratedBatch(null)
  }

  function setAllVerbLevels(selected) {
    state.setSelectedVerbLevels(selected ? VERB_LEVELS.slice() : ['A1'])
    state.setGeneratedBatch(null)
  }

  var durationText = derived.duration && derived.duration.id !== 'none' ? derived.duration.text : ''
  var durationCategoryId = derived.duration && derived.duration.id !== 'none' ? (derived.duration.categoryId || derived.duration.category || null) : null
  var orderMode = resolveDurationOrder(derived.time, state.tenseId, derived.duration && derived.duration.id !== 'none' ? derived.duration.id : null, durationCategoryId, durationText)
  var built = buildSentence(state.tenseId, derived.subject, derived.verb, derived.time, state.polarity, derived.complement, derived.selectedTimeText, derived.infinitiveVerb, durationText)
  var isQuestion = state.polarity === 'question' || state.polarity === 'question_negative'
  var piecesText = built.parts.join(' ') + (isQuestion ? '?' : '')
  var builtOptions = []
  if (orderMode === 'either' && durationText && derived.time) {
    var builtAfter = buildSentence(state.tenseId, derived.subject, derived.verb, derived.time, state.polarity, derived.complement, derived.selectedTimeText, derived.infinitiveVerb, durationText, 'time_duration')
    var builtBefore = buildSentence(state.tenseId, derived.subject, derived.verb, derived.time, state.polarity, derived.complement, derived.selectedTimeText, derived.infinitiveVerb, durationText, 'duration_time')
    if (builtAfter.text !== builtBefore.text) {
      builtOptions = [
        { key: 'time_duration', label: 'Time + duration', built: builtAfter, piecesText: builtAfter.parts.join(' ') + (isQuestion ? '?' : '') },
        { key: 'duration_time', label: 'Duration + time', built: builtBefore, piecesText: builtBefore.parts.join(' ') + (isQuestion ? '?' : '') },
      ]
    } else {
      builtOptions = [{ key: 'default', label: 'Selected pieces', built: built, piecesText: piecesText }]
    }
  } else {
    builtOptions = [{ key: 'default', label: 'Selected pieces', built: built, piecesText: piecesText }]
  }

  var stateApi = {
    tenseId: state.tenseId, setTenseId: state.setTenseId,
    polarity: state.polarity, setPolarity: setPolarity,
    combination: activeCombination, setCombination: state.setCombination,
    selectedVerbLevels: state.selectedVerbLevels, setSelectedVerbLevels: state.setSelectedVerbLevels,
    piecesCopied: state.piecesCopied, setPiecesCopied: state.setPiecesCopied,
    isPlaying: state.isPlaying, setIsPlaying: state.setIsPlaying,
    ruleNotice: state.ruleNotice, setRuleNotice: state.setRuleNotice,
    generatedBatch: state.generatedBatch, setGeneratedBatch: state.setGeneratedBatch,
  }

  var pickersApi = {
    verbSearch: pickers.verbSearch, setVerbSearch: pickers.setVerbSearch,
    infinitiveVerbSearch: pickers.infinitiveVerbSearch, setInfinitiveVerbSearch: pickers.setInfinitiveVerbSearch,
    timeSearch: pickers.timeSearch, setTimeSearch: pickers.setTimeSearch,
    complementSearch: pickers.complementSearch, setComplementSearch: pickers.setComplementSearch,
    durationSearch: pickers.durationSearch, setDurationSearch: pickers.setDurationSearch,
    displayedVerbs: pickers.displayedVerbs, setDisplayedVerbs: pickers.setDisplayedVerbs,
    displayedInfinitiveVerbs: pickers.displayedInfinitiveVerbs, setDisplayedInfinitiveVerbs: pickers.setDisplayedInfinitiveVerbs,
    displayedTimes: pickers.displayedTimes, setDisplayedTimes: pickers.setDisplayedTimes,
    displayedComplements: pickers.displayedComplements, setDisplayedComplements: pickers.setDisplayedComplements,
    displayedDurations: pickers.displayedDurations, setDisplayedDurations: pickers.setDisplayedDurations,
  }

  var derivedApi = {
    tense: derived.tense,
    subject: derived.subject,
    verb: derived.verb,
    time: derived.time,
    complement: derived.complement,
    duration: derived.duration,
    infinitiveVerb: derived.infinitiveVerb,
    selectedTimeText: derived.selectedTimeText,
    allowedVerbsForTime: derived.allowedVerbsForTime,
    complementVerb: derived.complementVerb,
    availableComplements: derived.availableComplements,
    availableVerbs: derived.availableVerbs,
    availableInfinitiveVerbs: derived.availableInfinitiveVerbs,
    availableTimes: derived.availableTimes,
    availableDurations: derived.availableDurations,
    availableSubjects: derived.availableSubjects,
    compatibleDurationIds: derived.compatibleDurationIds,
    compatibleTimeIds: derived.compatibleTimeIds,
    timeRequired: derived.timeRequired,
    built: built,
    isQuestion: isQuestion,
    piecesText: piecesText,
    builtOptions: builtOptions,
    orderMode: orderMode,
    continuousTenses: derived.continuousTenses,
  }

  var actionsApi = {
    findVerb: actions.findVerb,
    handleVerbSearch: actions.handleVerbSearch,
    handleInfinitiveVerbSearch: actions.handleInfinitiveVerbSearch,
    reset: actions.reset,
    setPart: actions.setPart,
    generateBatch: actions.generateBatch,
    downloadGeneratedTxt: actions.downloadGeneratedTxt,
    downloadGeneratedJson: actions.downloadGeneratedJson,
    toggleVerbLevel: toggleVerbLevel,
    setAllVerbLevels: setAllVerbLevels,
  }

  return {
    // grouped namespaces (preferred for new code)
    state: stateApi,
    pickers: pickersApi,
    derived: derivedApi,
    actions: actionsApi,
    // flat aliases (compatibility)
    tenseId: state.tenseId, setTenseId: state.setTenseId,
    polarity: state.polarity, setPolarity: setPolarity,
    combination: activeCombination, setCombination: state.setCombination,
    selectedVerbLevels: state.selectedVerbLevels, setSelectedVerbLevels: state.setSelectedVerbLevels,
    piecesCopied: state.piecesCopied, setPiecesCopied: state.setPiecesCopied,
    isPlaying: state.isPlaying, setIsPlaying: state.setIsPlaying,
    ruleNotice: state.ruleNotice, setRuleNotice: state.setRuleNotice,
    generatedBatch: state.generatedBatch, setGeneratedBatch: state.setGeneratedBatch,
    verbSearch: pickers.verbSearch, setVerbSearch: pickers.setVerbSearch,
    infinitiveVerbSearch: pickers.infinitiveVerbSearch, setInfinitiveVerbSearch: pickers.setInfinitiveVerbSearch,
    timeSearch: pickers.timeSearch, setTimeSearch: pickers.setTimeSearch,
    complementSearch: pickers.complementSearch, setComplementSearch: pickers.setComplementSearch,
    durationSearch: pickers.durationSearch, setDurationSearch: pickers.setDurationSearch,
    displayedVerbs: pickers.displayedVerbs, setDisplayedVerbs: pickers.setDisplayedVerbs,
    displayedInfinitiveVerbs: pickers.displayedInfinitiveVerbs, setDisplayedInfinitiveVerbs: pickers.setDisplayedInfinitiveVerbs,
    displayedTimes: pickers.displayedTimes, setDisplayedTimes: pickers.setDisplayedTimes,
    displayedComplements: pickers.displayedComplements, setDisplayedComplements: pickers.setDisplayedComplements,
    displayedDurations: pickers.displayedDurations, setDisplayedDurations: pickers.setDisplayedDurations,
    tense: derived.tense,
    subject: derived.subject,
    verb: derived.verb,
    time: derived.time,
    complement: derived.complement,
    duration: derived.duration,
    infinitiveVerb: derived.infinitiveVerb,
    selectedTimeText: derived.selectedTimeText,
    allowedVerbsForTime: derived.allowedVerbsForTime,
    complementVerb: derived.complementVerb,
    availableComplements: derived.availableComplements,
    availableVerbs: derived.availableVerbs,
    availableInfinitiveVerbs: derived.availableInfinitiveVerbs,
    availableTimes: derived.availableTimes,
    availableDurations: derived.availableDurations,
    availableSubjects: derived.availableSubjects,
    compatibleDurationIds: derived.compatibleDurationIds,
    compatibleTimeIds: derived.compatibleTimeIds,
    timeRequired: derived.timeRequired,
    built: built,
    isQuestion: isQuestion,
    piecesText: piecesText,
    builtOptions: builtOptions,
    orderMode: orderMode,
    findVerb: actions.findVerb,
    handleVerbSearch: actions.handleVerbSearch,
    handleInfinitiveVerbSearch: actions.handleInfinitiveVerbSearch,
    reset: actions.reset,
    setPart: actions.setPart,
    generateBatch: actions.generateBatch,
    downloadGeneratedTxt: actions.downloadGeneratedTxt,
    downloadGeneratedJson: actions.downloadGeneratedJson,
    toggleVerbLevel: toggleVerbLevel,
    setAllVerbLevels: setAllVerbLevels,
    // shuffles
    shuffleVerbs, shuffleTimes, shuffleComplements, shuffleDurations,
    // data
    subjects, verbs, timeExpressions, tenses, complements, durationsList, VERB_LEVELS,
    continuousTenses: derived.continuousTenses,
  }
}
