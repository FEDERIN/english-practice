import { useEffect, useState } from 'react'

var STORAGE_KEY = 'english-practice-vocabulary-settings-v1'

function readSettings() {
  try {
    var raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { showTranslation: false }
    var saved = JSON.parse(raw)
    return {
      showTranslation: saved && saved.showTranslation === true,
    }
  } catch (error) {
    return { showTranslation: false }
  }
}

export function useVocabularySettings() {
  var [showTranslation, setShowTranslation] = useState(function () {
    return readSettings().showTranslation
  })

  useEffect(function () {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ showTranslation: showTranslation }))
    } catch (error) {
      // Storage can be disabled in private browsing. The setting still works in memory.
    }
  }, [showTranslation])

  function toggleTranslation() {
    setShowTranslation(function (value) { return !value })
  }

  return {
    showTranslation,
    setShowTranslation,
    toggleTranslation,
  }
}
