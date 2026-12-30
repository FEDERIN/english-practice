import { useState, useEffect, useRef } from 'react'
import { verbs, timeExpressions } from '../data/sentenceBuilder.js'
import { durations as durationsList } from '../data/durations.js'
import { shuffleVerbs, shuffleTimes, shuffleComplements, shuffleDurations } from './builderPickers.js'

function listKey(items) {
  if (!Array.isArray(items)) return ''
  var out = []
  for (var i = 0; i < items.length; i++) {
    var item = items[i]
    out.push(item && item.id ? item.id : '')
  }
  return out.join('|')
}

export function useBuilderPickers(params) {
  var tenseId = params.tenseId
  var activeCombination = params.activeCombination
  var availableTimes = params.availableTimes
  var availableComplements = params.availableComplements
  var availableDurations = params.availableDurations
  var availableInfinitiveVerbs = params.availableInfinitiveVerbs
  var availableVerbs = params.availableVerbs

  var [verbSearch, setVerbSearch] = useState('')
  var [infinitiveVerbSearch, setInfinitiveVerbSearch] = useState('')
  var [timeSearch, setTimeSearch] = useState('')
  var [complementSearch, setComplementSearch] = useState('')
  var [durationSearch, setDurationSearch] = useState('')

  var [displayedVerbs, setDisplayedVerbs] = useState(function () {
    var pool = availableVerbs && availableVerbs.length ? availableVerbs : verbs
    return shuffleVerbs(pool, (activeCombination && activeCombination.verbId) || 'study')
  })
  var [displayedInfinitiveVerbs, setDisplayedInfinitiveVerbs] = useState(function () {
    var pool = availableInfinitiveVerbs && availableInfinitiveVerbs.length ? availableInfinitiveVerbs : verbs.filter(function (v) { return v.id !== (activeCombination && activeCombination.verbId) })
    return shuffleVerbs(pool, activeCombination && activeCombination.infinitiveVerbId)
  })
  var [displayedTimes, setDisplayedTimes] = useState(function () {
    var pool = availableTimes && availableTimes.length ? availableTimes : timeExpressions
    return shuffleTimes(pool, activeCombination && activeCombination.timeId, activeCombination && activeCombination.timeText)
  })
  var [displayedComplements, setDisplayedComplements] = useState(function () {
    return shuffleComplements(availableComplements || [], activeCombination && (activeCombination.complementId || 'none'))
  })
  var [displayedDurations, setDisplayedDurations] = useState(function () {
    var pool = availableDurations && availableDurations.length ? availableDurations : durationsList
    return shuffleDurations(pool, activeCombination && (activeCombination.durationId || 'none'))
  })

  var availableTimesKey = listKey(availableTimes)
  var availableComplementsKey = listKey(availableComplements)
  var availableDurationsKey = listKey(availableDurations)
  var availableInfinitiveVerbsKey = listKey(availableInfinitiveVerbs)
  var availableVerbsKey = listKey(availableVerbs)

  var prevTenseRef = useRef(tenseId)
  useEffect(function () {
    var pool = availableVerbs && availableVerbs.length ? availableVerbs : verbs
    var tenseChanged = prevTenseRef.current !== tenseId
    prevTenseRef.current = tenseId
    setDisplayedVerbs(function (prev) {
      if (!tenseChanged && prev.length > 0 && prev.every(function (d) { return pool.some(function (p) { return p.id === d.id }) })) {
        return prev
      }
      return shuffleVerbs(pool, activeCombination && activeCombination.verbId)
    })
  }, [tenseId, (activeCombination && activeCombination.subjectId), availableVerbsKey])

  useEffect(function () {
    setDisplayedTimes(shuffleTimes(availableTimes, activeCombination && activeCombination.timeId, activeCombination && activeCombination.timeText))
  }, [tenseId, (activeCombination && activeCombination.verbId), availableTimesKey])

  useEffect(function () {
    setDisplayedComplements(shuffleComplements(availableComplements, activeCombination && (activeCombination.complementId || 'none')))
  }, [tenseId, (activeCombination && activeCombination.verbId), (activeCombination && activeCombination.infinitiveVerbId), (activeCombination && activeCombination.subjectId), availableComplementsKey])

  useEffect(function () {
    var sel = activeCombination && (activeCombination.complementId || 'none')
    if (!sel || sel === 'none') return
    if (displayedComplements.some(function (c) { return c.id === sel })) return
    if (!availableComplements.some(function (c) { return c.id === sel })) return
    setDisplayedComplements(shuffleComplements(availableComplements, sel))
  }, [activeCombination && activeCombination.complementId, availableComplementsKey])

  useEffect(function () {
    var sel = activeCombination && activeCombination.timeId
    var selText = (activeCombination && activeCombination.timeText) || ''
    if (!sel) return
    if (displayedTimes.some(function (t) { return t.id === sel })) return
    if (!availableTimes.some(function (t) { return t.id === sel })) return
    setDisplayedTimes(shuffleTimes(availableTimes, sel, selText))
  }, [activeCombination && activeCombination.timeId, activeCombination && activeCombination.timeText, availableTimesKey])

  useEffect(function () {
    setDisplayedDurations(shuffleDurations(availableDurations, activeCombination && (activeCombination.durationId || 'none')))
  }, [tenseId, (activeCombination && activeCombination.verbId), availableDurationsKey])

  useEffect(function () {
    setTimeSearch('')
    setComplementSearch('')
    setDurationSearch('')
  }, [tenseId, (activeCombination && activeCombination.verbId), (activeCombination && activeCombination.infinitiveVerbId)])

  useEffect(function () {
    setInfinitiveVerbSearch('')
  }, [tenseId, (activeCombination && activeCombination.verbId)])

  useEffect(function () {
    var v = verbs.filter(function (item) { return item.id === activeCombination.verbId })[0]
    if (v && v.takesInfinitive) {
      var pool = availableInfinitiveVerbs && availableInfinitiveVerbs.length ? availableInfinitiveVerbs : verbs.filter(function (x) { return x.id !== activeCombination.verbId })
      setDisplayedInfinitiveVerbs(shuffleVerbs(pool, activeCombination.infinitiveVerbId || null))
    }
  }, [activeCombination.verbId, availableInfinitiveVerbsKey])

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
