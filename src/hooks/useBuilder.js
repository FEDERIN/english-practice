import { durations as durationsList } from '../data/durations.js'
import {
  subjects,
  verbs,
  timeExpressions,
  tenses,
  complements,
  buildSentence,
} from '../data/sentenceBuilder.js'
import { shuffleVerbs, shuffleTimes, shuffleComplements, shuffleDurations } from './builderPickers.js'
import { deriveBuilderState, sameCombination } from './builderDerived.js'
import { useBuilderState } from './useBuilderState.js'
import { useBuilderPickers } from './useBuilderPickers.js'
import { useBuilderActions } from './useBuilderActions.js'
import { useEffect } from 'react'

export function useBuilder(onExit, recordAnswer) {
  var state = useBuilderState()
  var derived = deriveBuilderState({ tenseId: state.tenseId, combination: state.combination })

  useEffect(function () {
    if (!sameCombination(state.combination, derived.combination)) {
      state.setCombination(derived.combination)
    }
  }, [state.tenseId, state.combination])

  var activeCombination = derived.combination

  var pickers = useBuilderPickers({
    tenseId: state.tenseId,
    activeCombination: activeCombination,
    availableTimes: derived.availableTimes,
    availableComplements: derived.availableComplements,
    availableDurations: derived.availableDurations,
    setCombination: state.setCombination,
  })

  var actions = useBuilderActions({
    tenseId: state.tenseId,
    activeCombination: activeCombination,
    selectedTimeText: derived.selectedTimeText,
    availableVerbs: derived.availableVerbs,
    availableComplements: derived.availableComplements,
    subject: derived.subject,
    verb: derived.verb,
    time: derived.time,
    complement: derived.complement,
    infinitiveVerb: derived.infinitiveVerb,
    duration: derived.duration,
    polarity: state.polarity,
    sentence: state.sentence,
    result: state.result,
    lastKey: state.lastKey,
    setTenseId: state.setTenseId,
    setCombination: state.setCombination,
    setSentence: state.setSentence,
    setResult: state.setResult,
    setLastKey: state.setLastKey,
    setCopied: state.setCopied,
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
    displayedVerbs: pickers.displayedVerbs,
    displayedInfinitiveVerbs: pickers.displayedInfinitiveVerbs,
    recordAnswer: recordAnswer,
  })

  var built = buildSentence(state.tenseId, derived.subject, derived.verb, derived.time, state.polarity, derived.complement, derived.selectedTimeText, derived.infinitiveVerb, derived.duration && derived.duration.id !== 'none' ? derived.duration.text : '')
  var isQuestion = state.polarity === 'question' || state.polarity === 'question_negative'
  var piecesText = built.parts.join(' ') + (isQuestion ? '?' : '')

  return {
    // state
    tenseId: state.tenseId, setTenseId: state.setTenseId,
    polarity: state.polarity, setPolarity: state.setPolarity,
    combination: activeCombination, setCombination: state.setCombination,
    sentence: state.sentence, setSentence: state.setSentence,
    result: state.result, setResult: state.setResult,
    lastKey: state.lastKey, setLastKey: state.setLastKey,
    copied: state.copied, setCopied: state.setCopied,
    piecesCopied: state.piecesCopied, setPiecesCopied: state.setPiecesCopied,
    isPlaying: state.isPlaying, setIsPlaying: state.setIsPlaying,
    ruleNotice: state.ruleNotice, setRuleNotice: state.setRuleNotice,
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
    // derived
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
    availableTimes: derived.availableTimes,
    availableDurations: derived.availableDurations,
    built: built,
    isQuestion: isQuestion,
    piecesText: piecesText,
    // handlers
    findVerb: actions.findVerb,
    handleVerbSearch: actions.handleVerbSearch,
    handleInfinitiveVerbSearch: actions.handleInfinitiveVerbSearch,
    reset: actions.reset,
    setPart: actions.setPart,
    check: actions.check,
    copyAiPrompt: actions.copyAiPrompt,
    // shuffles
    shuffleVerbs, shuffleTimes, shuffleComplements, shuffleDurations,
    // data
    subjects, verbs, timeExpressions, tenses, complements, durationsList,
    continuousTenses: ['present_continuous', 'past_continuous', 'future_continuous', 'present_perfect_continuous', 'past_perfect_continuous', 'future_perfect_continuous'],
    // exit
    onExit, recordAnswer,
  }
}
