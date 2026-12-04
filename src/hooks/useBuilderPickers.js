import { useState, useEffect } from 'react'
import { verbs, timeExpressions } from '../data/sentenceBuilder.js'
import { durations as durationsList } from '../data/durations.js'
import { shuffleVerbs, shuffleTimes, shuffleComplements, shuffleDurations } from './builderPickers.js'

export function useBuilderPickers(params) {
  var tenseId = params.tenseId
  var activeCombination = params.activeCombination
  var availableTimes = params.availableTimes
  var availableComplements = params.availableComplements
  var availableDurations = params.availableDurations

  var [verbSearch, setVerbSearch] = useState('')
  var [infinitiveVerbSearch, setInfinitiveVerbSearch] = useState('')
  var [timeSearch, setTimeSearch] = useState('')
  var [complementSearch, setComplementSearch] = useState('')
  var [durationSearch, setDurationSearch] = useState('')

  var [displayedVerbs, setDisplayedVerbs] = useState(function () {
    return shuffleVerbs(verbs, (activeCombination && activeCombination.verbId) || 'study')
  })
  var [displayedInfinitiveVerbs, setDisplayedInfinitiveVerbs] = useState(function () {
    var mainId = (activeCombination && activeCombination.verbId) || null
    var pool = verbs.filter(function (v) { return v.id !== mainId })
    return shuffleVerbs(pool, activeCombination && activeCombination.infinitiveVerbId)
  })
  var [displayedTimes, setDisplayedTimes] = useState(function () {
    return shuffleTimes(timeExpressions, activeCombination && activeCombination.timeId, activeCombination && activeCombination.timeText)
  })
  var [displayedComplements, setDisplayedComplements] = useState([])
  var [displayedDurations, setDisplayedDurations] = useState(function () {
    return shuffleDurations(durationsList, 'none')
  })

  useEffect(function () {
    setDisplayedTimes(shuffleTimes(availableTimes, activeCombination && activeCombination.timeId, activeCombination && activeCombination.timeText))
  }, [tenseId, (activeCombination && activeCombination.verbId)])

  useEffect(function () {
    setDisplayedComplements(shuffleComplements(availableComplements, activeCombination && (activeCombination.complementId || 'none')))
  }, [tenseId, (activeCombination && activeCombination.verbId), (activeCombination && activeCombination.infinitiveVerbId), (activeCombination && activeCombination.subjectId)])

  useEffect(function () {
    var sel = activeCombination && (activeCombination.complementId || 'none')
    if (!sel || sel === 'none') return
    if (displayedComplements.some(function (c) { return c.id === sel })) return
    if (!availableComplements.some(function (c) { return c.id === sel })) return
    setDisplayedComplements(shuffleComplements(availableComplements, sel))
  }, [activeCombination && activeCombination.complementId])

  useEffect(function () {
    setDisplayedDurations(shuffleDurations(availableDurations, activeCombination && (activeCombination.durationId || 'none')))
  }, [tenseId, (activeCombination && activeCombination.verbId)])

  useEffect(function () {
    setTimeSearch('')
    setComplementSearch('')
    setDurationSearch('')
    setInfinitiveVerbSearch('')
  }, [tenseId, (activeCombination && activeCombination.verbId), (activeCombination && activeCombination.infinitiveVerbId)])

  useEffect(function () {
    var v = verbs.filter(function (item) { return item.id === activeCombination.verbId })[0]
    if (v && v.takesInfinitive) {
      setDisplayedInfinitiveVerbs(shuffleVerbs(verbs.filter(function (x) { return x.id !== activeCombination.verbId }), activeCombination.infinitiveVerbId || null))
    } else {
      if (activeCombination.infinitiveVerbId) {
        params.setCombination(function (prev) {
          return { subjectId: prev.subjectId, verbId: prev.verbId, timeId: prev.timeId, complementId: prev.complementId || 'none', timeText: prev.timeText, infinitiveVerbId: null, durationId: prev.durationId || 'none' }
        })
      }
    }
  }, [activeCombination.verbId])

  return {
    verbSearch, setVerbSearch,
    infinitiveVerbSearch, setInfinitiveVerbSearch,
    timeSearch, setTimeSearch,
    complementSearch, setComplementSearch,
    durationSearch, setDurationSearch,
    displayedVerbs, setDisplayedVerbs,
    displayedInfinitiveVerbs, setDisplayedInfinitiveVerbs,
    displayedTimes, setDisplayedTimes,
    displayedComplements, setDisplayedComplements,
    displayedDurations, setDisplayedDurations,
  }
}
