import { useState } from 'react'
import { randomCombination } from '../data/sentenceBuilder.js'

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
  var [sentence, setSentence] = useState('')
  var [result, setResult] = useState(null)
  var [lastKey, setLastKey] = useState('')
  var [copied, setCopied] = useState(false)
  var [piecesCopied, setPiecesCopied] = useState(false)
  var [isPlaying, setIsPlaying] = useState(false)
  var [ruleNotice, setRuleNotice] = useState('')

  return {
    tenseId, setTenseId,
    polarity, setPolarity,
    combination, setCombination,
    sentence, setSentence,
    result, setResult,
    lastKey, setLastKey,
    copied, setCopied,
    piecesCopied, setPiecesCopied,
    isPlaying, setIsPlaying,
    ruleNotice, setRuleNotice,
    createInitialCombination,
  }
}
