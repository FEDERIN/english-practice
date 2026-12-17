import { useState } from 'react'
import { randomCombination, VERB_LEVELS } from '../data/sentenceBuilder.js'

function createInitialCombination(tenseId) {
  var combo = randomCombination(tenseId)
  combo.timeId = null
  combo.timeText = ''
  combo.infinitiveVerbId = null
  combo.durationId = 'none'
  return combo
}

export function useBuilderState() {
  var [tenseId, setTenseId] = useState('future_continuous')
  var [polarity, setPolarity] = useState('affirmative')
  var [combination, setCombination] = useState(function () {
    return createInitialCombination('future_continuous')
  })
  var [selectedVerbLevels, setSelectedVerbLevels] = useState(function () {
    return VERB_LEVELS.slice()
  })
  var [piecesCopied, setPiecesCopied] = useState(false)
  var [isPlaying, setIsPlaying] = useState(false)
  var [ruleNotice, setRuleNotice] = useState('')
  var [generatedBatch, setGeneratedBatch] = useState(null)

  return {
    tenseId, setTenseId,
    polarity, setPolarity,
    combination, setCombination,
    selectedVerbLevels, setSelectedVerbLevels,
    piecesCopied, setPiecesCopied,
    isPlaying, setIsPlaying,
    ruleNotice, setRuleNotice,
    generatedBatch, setGeneratedBatch,
  }
}
