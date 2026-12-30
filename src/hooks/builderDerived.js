import { durations as durationsList } from '../data/durations.js'
import {
  subjects,
  verbs,
  tenses,
  complements,
  timeExpressions,
  getSubject,
  getVerb,
  getTime,
  getComplement,
  complementValueId,
  articleFor,
  possessiveForSubject,
  verbsForTime,
  timesForVerb,
  durationsForVerb,
  isVerbCompatibleWithSubject,
  isComplementCompatibleWithSubject,
  isVerbLevelAllowed,
  areComplementsLoadedForVerb,
  resolveValueRules,
} from '../data/sentenceBuilder.js'
import { applyExpressionRules, isTimeCompatibleWithComplement, applyComplementTimeRules, isDurationCompatibleWithComplement, applyComplementDurationRules, isDurationTimeReferenceSatisfied, durationRequiresTimeReference, isDurationCompatibleWithTime, pickTimeForDurationRequirement, isTimeCompatibleWithPolarity, isTimeBlockedByVerbComplementRule, isDurationBlockedByVerbComplementRule, isTimeBlockedByValueComplementRule, isDurationBlockedByValueComplementRule } from './builderRules.js'
import { pluralize } from '../utils/pluralize.js'

var CONTINUOUS_TENSES = ['present_continuous', 'past_continuous', 'future_continuous', 'present_perfect_continuous', 'past_perfect_continuous', 'future_perfect_continuous']

export function expandComplement(item, subject) {
  if (Array.isArray(item.value)) {
    var out = []
    var articles = Array.isArray(item.articles) ? item.articles : null
    item.value.forEach(function (value) {
      var noTimeWithArticles = item.noTimeWithArticles
      var valueRules = resolveValueRules(item, value)
      if (item.possessiveOnly) {
        if (item.possessive) {
          var possOnlyBaseId = item.value.length === 1 ? item.id : complementValueId(item.id, value)
          out.push({
            id: possOnlyBaseId + '__possessive',
            text: (item.textPrefix || '') + possessiveForSubject(subject) + ' ' + value,
            verbs: item.verbs,
            countable: item.countable,
            plural_subjects: item.plural_subjects,
            baseId: item.id,
            article: 'possessive',
            possessive: true,

            value: value,
            label: item.label,
            context: item.context,
            note: item.note,
            noTimeWithArticles: noTimeWithArticles,
            verbRules: item.verbRules || null,
            valueRules: valueRules,
            phraseType: item.phraseType || null,
            textPrefix: item.textPrefix || '',
            excludedSubjects: item.excludedSubjects || null,
            allowedSubjects: item.allowedSubjects || null,
          })
        }
        return
      }
      if (item.applyArticle || item.applyPlural) {
        var prefix = complementValueId(item.id, value)
        var variants = []
        if (item.applyArticle && pluralize(value) !== value) variants.push(articleFor(value))
        if (item.applyPlural) variants.push('')
        variants.forEach(function (art) {
          var noun = art ? (art + ' ' + value) : pluralize(value)
          var text = (item.textPrefix || '') + noun
          out.push({
            id: prefix + '__' + (art ? art : 'plural'),
            text: text,
            verbs: item.verbs,
            countable: item.countable,
            plural_subjects: item.plural_subjects,
            baseId: item.id,
            article: art,
            label: item.label,
            context: item.context,
            note: item.note,
            noTimeWithArticles: noTimeWithArticles,
            verbRules: item.verbRules || null,
            valueRules: valueRules,
            phraseType: item.phraseType || null,
            textPrefix: item.textPrefix || '',
            excludedSubjects: item.excludedSubjects || null,
            allowedSubjects: item.allowedSubjects || null,
          })
        })
      } else if (articles && articles.length) {
        articles.forEach(function (art) {
          var resolvedArt = (art === 'a' || art === 'an') ? articleFor(value) : art
          var noun = resolvedArt ? (resolvedArt + ' ' + value) : pluralize(value)
          var text = (item.textPrefix || '') + noun
          var baseId = item.value.length === 1 ? item.id : complementValueId(item.id, value)
          out.push({
            id: baseId + '__' + (art ? art : 'plural'),
            text: text,
            verbs: item.verbs,
            countable: item.countable,
            plural_subjects: item.plural_subjects,
            baseId: item.id,
            article: resolvedArt,
            label: item.label,
            context: item.context,
            note: item.note,
            noTimeWithArticles: noTimeWithArticles,
            verbRules: item.verbRules || null,
            valueRules: valueRules,
            phraseType: item.phraseType || null,
            textPrefix: item.textPrefix || '',
            excludedSubjects: item.excludedSubjects || null,
            allowedSubjects: item.allowedSubjects || null,
          })
        })
      } else {
        out.push({
          id: complementValueId(item.id, value),
          text: (item.textPrefix || '') + value,
          verbs: item.verbs,
          countable: item.countable,
          plural_subjects: item.plural_subjects,
          baseId: item.id,
          label: item.label,
          context: item.context,
          note: item.note,
          noTimeWithArticles: noTimeWithArticles,
          verbRules: item.verbRules || null,
          valueRules: valueRules,
          phraseType: item.phraseType || null,
            textPrefix: item.textPrefix || '',
          excludedSubjects: item.excludedSubjects || null,
          allowedSubjects: item.allowedSubjects || null,
        })
      }
      if (item.possessive) {
        var possBaseId = item.value.length === 1 ? item.id : complementValueId(item.id, value)
        out.push({
          id: possBaseId + '__possessive',
          text: (item.textPrefix || '') + possessiveForSubject(subject) + ' ' + value,
          verbs: Array.isArray(item.possessiveVerbs) ? item.possessiveVerbs : item.verbs,
          countable: item.countable,
          plural_subjects: item.plural_subjects,
          baseId: item.id,
          article: 'possessive',
          possessive: true,

          value: value,
          label: item.label,
          context: item.context,
          note: item.note,
          noTimeWithArticles: noTimeWithArticles,
          verbRules: item.verbRules || null,
          valueRules: valueRules,
          phraseType: item.phraseType || null,
            textPrefix: item.textPrefix || '',
          excludedSubjects: item.excludedSubjects || null,
          allowedSubjects: item.allowedSubjects || null,
        })
      }
    })
    return out
  }
  if (item.id === 'none' || (!item.articles || !item.articles.length) && !item.possessive && !item.applyArticle && !item.applyPlural) return [item]
  if (item.possessiveOnly) {
    if (!item.possessive) return [item]
    return [{
      id: item.id + '__possessive',
      text: (item.textPrefix || '') + possessiveForSubject(subject) + ' ' + item.text,
      verbs: item.verbs,
      baseId: item.id,
      article: 'possessive',
      possessive: true,

      value: item.text,
      plural_subjects: item.plural_subjects,
      noTimeWithArticles: item.noTimeWithArticles,
      verbRules: item.verbRules || null,
      valueRules: resolveValueRules(item, item.text),
      phraseType: item.phraseType || null,
            textPrefix: item.textPrefix || '',
      excludedSubjects: item.excludedSubjects || null,
      allowedSubjects: item.allowedSubjects || null,
    }]
  }
  var out2 = []
  var flatValueRules = resolveValueRules(item, item.text)
  if (item.applyArticle || item.applyPlural) {
    var nonArrayVariants = []
    if (item.applyArticle && pluralize(item.text) !== item.text) nonArrayVariants.push(articleFor(item.text))
    if (item.applyPlural) nonArrayVariants.push('')
    nonArrayVariants.forEach(function (art) {
      var noun = art ? (art + ' ' + item.text) : pluralize(item.text)
      var text = (item.textPrefix || '') + noun
      var id = item.id + '__' + (art ? art : 'plural')
      out2.push({ id: id, text: text, verbs: item.verbs, baseId: item.id, article: art, plural_subjects: item.plural_subjects, noTimeWithArticles: item.noTimeWithArticles, verbRules: item.verbRules || null, valueRules: flatValueRules, phraseType: item.phraseType || null,
            textPrefix: item.textPrefix || '', excludedSubjects: item.excludedSubjects || null, allowedSubjects: item.allowedSubjects || null })
    })
  } else if (Array.isArray(item.articles)) {
    item.articles.forEach(function (art) {
      var resolvedArt = (art === 'a' || art === 'an') ? articleFor(item.text) : art
      var noun = resolvedArt ? (resolvedArt + ' ' + item.text) : pluralize(item.text)
      var text = (item.textPrefix || '') + noun
      var id = item.id + '__' + (art ? art : 'plural')
      out2.push({ id: id, text: text, verbs: item.verbs, baseId: item.id, article: resolvedArt, plural_subjects: item.plural_subjects, noTimeWithArticles: item.noTimeWithArticles, verbRules: item.verbRules || null, valueRules: flatValueRules, phraseType: item.phraseType || null,
            textPrefix: item.textPrefix || '', excludedSubjects: item.excludedSubjects || null, allowedSubjects: item.allowedSubjects || null })
    })
  }
  if (item.possessive) {
    out2.push({
      id: item.id + '__possessive',
      text: (item.textPrefix || '') + possessiveForSubject(subject) + ' ' + item.text,
      verbs: Array.isArray(item.possessiveVerbs) ? item.possessiveVerbs : item.verbs,
      baseId: item.id,
      article: 'possessive',
      possessive: true,

      value: item.text,
      plural_subjects: item.plural_subjects,
      noTimeWithArticles: item.noTimeWithArticles,
      verbRules: item.verbRules || null,
      valueRules: flatValueRules,
      phraseType: item.phraseType || null,
            textPrefix: item.textPrefix || '',
      excludedSubjects: item.excludedSubjects || null,
      allowedSubjects: item.allowedSubjects || null,
    })
  }
  return out2.length ? out2 : [item]
}

export function getAvailableComplements(subject, complementVerb) {
  var available = complements
    .filter(function (item) {
      if (item.id === 'none' && complementVerb && complementVerb.requiresComplement) return false
      if (item.id === 'none') return true
      if (!isComplementCompatibleWithSubject(item, subject ? subject.id : null)) return false
      return item.verbs.indexOf(complementVerb.id) !== -1
    })
    .reduce(function (acc, item) { return acc.concat(expandComplement(item, subject)) }, [])
    .filter(function (item) { return !item.verbs || !item.verbs.length || item.verbs.indexOf(complementVerb.id) !== -1 })

  var blockedArticles = complementVerb && Array.isArray(complementVerb.blockedArticles) ? complementVerb.blockedArticles : null
  if (blockedArticles && blockedArticles.length) {
    available = available.filter(function (item) {
      return !(item.article && blockedArticles.indexOf(item.article) !== -1)
    })
  }

  var pluralSubject = subject && (subject.id === 'we' || subject.id === 'they')
  var ambiguousSubject = subject && subject.id === 'you'
  if (!ambiguousSubject) {
    available = available.filter(function (item) {
      if (!item.plural_subjects) return true
      if (item.article === 'possessive') return true
      var isPluralVariant = item.article === ''
      return pluralSubject ? isPluralVariant : !isPluralVariant
    })
  }
  return available
}

export function getAvailableVerbs(time, tenseId, subjectId, selectedVerbLevels) {
  var available = verbsForTime(time, tenseId)
  if (CONTINUOUS_TENSES.indexOf(tenseId) !== -1) {
    var nonStative = available.filter(function (item) { return !item.stative })
    if (nonStative.length) available = nonStative
  }
  available = available.filter(function (item) { return !item.infinitiveOnly })
  if (subjectId) {
    var subjectFiltered = available.filter(function (item) { return isVerbCompatibleWithSubject(item, subjectId) })
    if (subjectFiltered.length) available = subjectFiltered
  }
  if (Array.isArray(selectedVerbLevels) && selectedVerbLevels.length) {
    var levelFiltered = available.filter(function (item) { return isVerbLevelAllowed(item, selectedVerbLevels) })
    if (levelFiltered.length) available = levelFiltered
  }
  return available
}

export function getAllowedVerbsForTime(time, tenseId) {
  if (!time || !time.allowedVerbs) return null
  var g = time.allowedVerbs.global
  var t = time.allowedVerbs[tenseId]
  if (!Array.isArray(g) && !Array.isArray(t)) return null
  var merged = []
  if (Array.isArray(g)) merged = merged.concat(g)
  if (Array.isArray(t)) merged = merged.concat(t)
  var seen = {}
  var out = []
  for (var i = 0; i < merged.length; i++) {
    if (!seen[merged[i]]) { seen[merged[i]] = true; out.push(merged[i]) }
  }
  return out
}

export function deriveBuilderState(input) {
  var tenseId = input.tenseId
  var combination = Object.assign({}, input.combination)
  var randomFn = typeof input.randomFn === 'function' ? input.randomFn : Math.random
  var polarity = input.polarity
  var selectedVerbLevels = input.selectedVerbLevels

  var tense = tenses.filter(function (item) { return item.id === tenseId })[0]
  var subject = getSubject(combination.subjectId)
  var verb = getVerb(combination.verbId)
  var time = getTime(combination.timeId)
  var infinitiveVerb = combination.infinitiveVerbId ? getVerb(combination.infinitiveVerbId) : null
  if (infinitiveVerb && !(verb && verb.takesInfinitive)) {
    combination.infinitiveVerbId = null
    infinitiveVerb = null
  }
  if (infinitiveVerb && subject && !isVerbCompatibleWithSubject(infinitiveVerb, subject.id)) {
    combination.infinitiveVerbId = null
    infinitiveVerb = null
  }
  var complementVerb = infinitiveVerb || verb
  var selectedTimeText = combination.timeText || (time && Array.isArray(time.text) ? time.text[0] : (time ? time.text : ''))

  var availableComplements = getAvailableComplements(subject, complementVerb)

  // Normalize complement if invalid (same order as original render logic)
  var complementId = combination.complementId || 'none'
  var complementsReady = !complementVerb || areComplementsLoadedForVerb(complementVerb.id)
  if (complementsReady && !availableComplements.some(function (item) { return item.id === complementId })) {
    var familyPrefix = complementId.replace(/__(plural|a|an|the|possessive)$/, '')
    var family = availableComplements.filter(function (item) {
      return item.id !== 'none' && item.id.indexOf(familyPrefix + '__') === 0
    })
    var familyMatch = family.filter(function (item) { return item.article === '' })[0] || family[0]
    if (familyMatch) {
      combination.complementId = familyMatch.id
    } else if (availableComplements.length && availableComplements[0].id !== 'none') {
      combination.complementId = availableComplements[0].id
    } else {
      combination.complementId = 'none'
    }
  } else {
    combination.complementId = complementId
  }

  var availableVerbs = getAvailableVerbs(infinitiveVerb ? null : time, tenseId, subject ? subject.id : null, selectedVerbLevels)
  if (availableVerbs.length && !availableVerbs.some(function (item) { return item.id === combination.verbId })) {
    combination.verbId = availableVerbs[0].id
    verb = getVerb(combination.verbId)
  }

  var subjectCompatVerb = combination.infinitiveVerbId ? getVerb(combination.infinitiveVerbId) : getVerb(combination.verbId)
  var selectedComplementForSubject = getComplement(combination.complementId || 'none', subject)
  var availableSubjects = subjects.filter(function (s) {
    return isVerbCompatibleWithSubject(subjectCompatVerb, s.id) && (!selectedComplementForSubject || selectedComplementForSubject.id === 'none' || isComplementCompatibleWithSubject(selectedComplementForSubject, s.id))
  })
  if (!availableSubjects.length) availableSubjects = subjects.slice()
  if (subject && !availableSubjects.some(function (s) { return s.id === subject.id })) {
    combination.subjectId = availableSubjects[0].id
    subject = getSubject(combination.subjectId)
    availableComplements = getAvailableComplements(subject, combination.infinitiveVerbId ? getVerb(combination.infinitiveVerbId) : getVerb(combination.verbId))
    // Re-normalize complement against the new subject's available list.
    var currentComplementId = combination.complementId || 'none'
    if (complementsReady && !availableComplements.some(function (item) { return item.id === currentComplementId })) {
      var fp = currentComplementId.replace(/__(plural|a|an|the|possessive)$/, '')
      var fam = availableComplements.filter(function (item) { return item.id !== 'none' && item.id.indexOf(fp + '__') === 0 })
      var fm = fam.filter(function (item) { return item.article === '' })[0] || fam[0]
      if (fm) combination.complementId = fm.id
      else if (availableComplements.length && availableComplements[0].id !== 'none') combination.complementId = availableComplements[0].id
      else combination.complementId = 'none'
    }
  }

  var filterVerbId = infinitiveVerb ? infinitiveVerb.id : verb.id
  var allowedVerbsForTime = getAllowedVerbsForTime(time, tenseId)
  var availableTimes = timesForVerb(filterVerbId, tenseId)
  if (polarity) {
    availableTimes = availableTimes.filter(function (t) { return isTimeCompatibleWithPolarity(t, tenseId, polarity) })
  }
  var availableDurations = durationsForVerb(filterVerbId, tenseId)

  var mainVerb = getVerb(combination.verbId)
  var infinitiveExcluded = (mainVerb && mainVerb.infinitiveExcluded) || []
  var availableInfinitiveVerbs = verbs.filter(function (v) {
    return !v.noInfinitive && v.id !== (mainVerb && mainVerb.id) && infinitiveExcluded.indexOf(v.id) === -1 && isVerbCompatibleWithSubject(v, subject ? subject.id : null) && isVerbLevelAllowed(v, selectedVerbLevels)
  })
  if (!availableInfinitiveVerbs.length) {
    availableInfinitiveVerbs = verbs.filter(function (v) {
      return !v.noInfinitive && v.id !== (mainVerb && mainVerb.id) && infinitiveExcluded.indexOf(v.id) === -1 && isVerbCompatibleWithSubject(v, subject ? subject.id : null)
    })
  }
  if (!availableInfinitiveVerbs.length) {
    availableInfinitiveVerbs = verbs.filter(function (v) {
      return !v.noInfinitive && v.id !== (mainVerb && mainVerb.id) && infinitiveExcluded.indexOf(v.id) === -1
    })
  }

  if (combination.durationId && combination.durationId !== 'none' && !availableDurations.some(function (d) { return d.id === combination.durationId })) {
    combination.durationId = 'none'
  }

  time = getTime(combination.timeId)
  if (combination.timeId && !time) {
    combination.timeId = null
    combination.timeText = ''
    selectedTimeText = ''
  }
  if (time && polarity && !isTimeCompatibleWithPolarity(time, tenseId, polarity)) {
    combination.timeId = null
    combination.timeText = ''
    time = null
    selectedTimeText = ''
  }
  if (time && !availableTimes.some(function (item) { return item.id === time.id })) {
    if (availableTimes.length) {
      var newTimeId = availableTimes[Math.floor(randomFn() * availableTimes.length)].id
      var newTime = getTime(newTimeId)
      var durationObjForRules = (combination.durationId && combination.durationId !== 'none') ? (durationsList.filter(function (d) { return d.id === combination.durationId })[0] || null) : null
      var updatedCombo = applyExpressionRules(combination, tenseId, newTime, combination.durationId, combination.complementId || 'none', availableComplements, combination.complementId || 'none', durationObjForRules ? durationObjForRules.categoryId : null, filterVerbId)
      combination.timeId = newTimeId
      combination.durationId = updatedCombo.durationId
      combination.complementId = updatedCombo.complementId
      combination.timeText = newTime && Array.isArray(newTime.text) ? newTime.text[0] : (newTime ? newTime.text : '')
      time = newTime
      selectedTimeText = combination.timeText
    } else {
      combination.timeId = null
      combination.timeText = ''
      time = null
      selectedTimeText = ''
    }
  }

  // Duration may require a time expression (e.g. present simple habit + duration).
  var timeRequired = false
  if (combination.durationId && combination.durationId !== 'none') {
    var durationObjForTimeRef = durationsList.filter(function (d) { return d.id === combination.durationId })[0] || null
    if (durationObjForTimeRef && !isDurationTimeReferenceSatisfied(durationObjForTimeRef, tenseId, combination.timeId)) {
      var complementForTimeRef = null
      for (var ac0 = 0; ac0 < availableComplements.length; ac0++) {
        if (availableComplements[ac0].id === (combination.complementId || 'none')) { complementForTimeRef = availableComplements[ac0]; break }
      }
      if (!complementForTimeRef) complementForTimeRef = getComplement(combination.complementId || 'none', subject)
      var allTimesForTense = timeExpressions.filter(function (t) {
        return (t.allowedTenses || []).indexOf(tenseId) !== -1
      })
      var pickedTime = pickTimeForDurationRequirement(
        availableTimes,
        allTimesForTense,
        tenseId,
        combination.durationId,
        durationObjForTimeRef.categoryId || null,
        filterVerbId,
        complementForTimeRef,
        polarity
      )
      if (pickedTime) {
        combination.timeId = pickedTime.id
        combination.timeText = Array.isArray(pickedTime.text) ? pickedTime.text[0] : (pickedTime.text || '')
        time = pickedTime
        selectedTimeText = combination.timeText
        timeRequired = true
        var autoTimeRules = applyExpressionRules(combination, tenseId, pickedTime, combination.durationId, combination.complementId || 'none', availableComplements, combination.complementId || 'none', durationObjForTimeRef.categoryId || null, filterVerbId)
        combination.complementId = autoTimeRules.complementId
        combination.durationId = autoTimeRules.durationId
      } else {
        combination.timeId = null
        combination.timeText = ''
        time = null
        selectedTimeText = ''
        combination.durationId = 'none'
        timeRequired = false
      }
    } else if (durationObjForTimeRef && durationRequiresTimeReference(durationObjForTimeRef, tenseId)) {
      timeRequired = !!(combination.timeId && combination.timeId !== 'none')
    }
  }

  var complement = null
  for (var ac = 0; ac < availableComplements.length; ac++) {
    if (availableComplements[ac].id === (combination.complementId || 'none')) { complement = availableComplements[ac]; break }
  }
  if (!complement) complement = getComplement(combination.complementId || 'none', subject)
  if (complement && complement.possessive) {
    complement = Object.assign({}, complement, { text: (complement.textPrefix || '') + possessiveForSubject(subject) + ' ' + (complement.value || complement.text) })
  }
  if (complement && complement.noTimeWithArticles) {
    availableTimes = availableTimes.filter(function (t) {
      return isTimeCompatibleWithComplement(complement, t)
    })
    if (time && !isTimeCompatibleWithComplement(complement, time)) {
      combination.timeId = null
      combination.timeText = ''
      time = null
      selectedTimeText = ''
    }
    availableDurations = availableDurations.filter(function (d) {
      return isDurationCompatibleWithComplement(complement, d)
    })
    if (combination.durationId && combination.durationId !== 'none') {
      var selectedDurationObj = durationsList.filter(function (d) { return d.id === combination.durationId })[0] || null
      if (selectedDurationObj && !isDurationCompatibleWithComplement(complement, selectedDurationObj)) {
        combination.durationId = 'none'
      }
    }
  }
  if (complement && complementVerb) {
    // verbRules is the governing filter; valueRules only narrows what remains.
    availableTimes = availableTimes.filter(function (t) {
      return !isTimeBlockedByVerbComplementRule(complement, complementVerb.id, t)
    })
    availableTimes = availableTimes.filter(function (t) {
      return !isTimeBlockedByValueComplementRule(complement, t)
    })
    if (time && (isTimeBlockedByVerbComplementRule(complement, complementVerb.id, time) || isTimeBlockedByValueComplementRule(complement, time))) {
      combination.timeId = null
      combination.timeText = ''
      time = null
      selectedTimeText = ''
    }
    availableDurations = availableDurations.filter(function (d) {
      return !isDurationBlockedByVerbComplementRule(complement, complementVerb.id, d)
    })
    availableDurations = availableDurations.filter(function (d) {
      return !isDurationBlockedByValueComplementRule(complement, d)
    })
    // Hide durations that require a time reference when no compatible time is available.
    availableDurations = availableDurations.filter(function (d) {
      if (!durationRequiresTimeReference(d, tenseId)) return true
      return availableTimes.some(function (t) {
        return isDurationCompatibleWithTime(t, tenseId, d.id, d.categoryId || d.category || null, filterVerbId)
      })
    })
    if (combination.durationId && combination.durationId !== 'none') {
      var selectedDurationObj2 = durationsList.filter(function (d) { return d.id === combination.durationId })[0] || null
      if (selectedDurationObj2 && (isDurationBlockedByVerbComplementRule(complement, complementVerb.id, selectedDurationObj2) || isDurationBlockedByValueComplementRule(complement, selectedDurationObj2))) {
        combination.durationId = 'none'
      }
    }
    if (combination.durationId && combination.durationId !== 'none') {
      var durationObjForTimeRef2 = durationsList.filter(function (d) { return d.id === combination.durationId })[0] || null
      if (durationObjForTimeRef2 && !isDurationTimeReferenceSatisfied(durationObjForTimeRef2, tenseId, combination.timeId)) {
        combination.durationId = 'none'
      }
    }
  }
  var duration = (combination.durationId && combination.durationId !== 'none') ? (durationsList.filter(function (d) { return d.id === combination.durationId })[0] || null) : null

  var compatibleDurationIds = null
  if (time) {
    compatibleDurationIds = { none: true }
    for (var cdi = 0; cdi < availableDurations.length; cdi++) {
      var durOpt = availableDurations[cdi]
      if (isDurationCompatibleWithTime(time, tenseId, durOpt.id, durOpt.categoryId || durOpt.category || null, filterVerbId)) {
        compatibleDurationIds[durOpt.id] = true
      }
    }
  }

  var compatibleTimeIds = null
  if (duration && duration.id !== 'none') {
    compatibleTimeIds = {}
    var selectedDurationCategoryId = duration.categoryId || duration.category || null
    for (var cti = 0; cti < availableTimes.length; cti++) {
      var timeOpt = availableTimes[cti]
      if (isDurationCompatibleWithTime(timeOpt, tenseId, duration.id, selectedDurationCategoryId, filterVerbId)) {
        compatibleTimeIds[timeOpt.id] = true
      }
    }
  }

  return {
    combination: combination,
    tense: tense,
    subject: subject,
    verb: getVerb(combination.verbId),
    time: time,
    complement: complement,
    duration: duration,
    infinitiveVerb: combination.infinitiveVerbId ? getVerb(combination.infinitiveVerbId) : null,
    selectedTimeText: selectedTimeText,
    complementVerb: complementVerb,
    availableComplements: availableComplements,
    availableVerbs: availableVerbs,
    availableInfinitiveVerbs: availableInfinitiveVerbs,
    availableTimes: availableTimes,
    availableDurations: availableDurations,
    availableSubjects: availableSubjects,
    allowedVerbsForTime: allowedVerbsForTime,
    continuousTenses: CONTINUOUS_TENSES,
    timeRequired: timeRequired,
    compatibleDurationIds: compatibleDurationIds,
    compatibleTimeIds: compatibleTimeIds,
  }
}

export function sameCombination(a, b) {
  if (a === b) return true
  if (!a || !b) return false
  return a.subjectId === b.subjectId &&
    a.verbId === b.verbId &&
    a.timeId === b.timeId &&
    a.complementId === b.complementId &&
    a.timeText === b.timeText &&
    a.infinitiveVerbId === b.infinitiveVerbId &&
    a.durationId === b.durationId
}


