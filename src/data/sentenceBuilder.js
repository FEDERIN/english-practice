import { timeExpressionCategories } from './timeExpressionCategories.js'
import { timeExpressionAllowedTenses } from './timeExpressionTenses.js'
import { timeExpressionForbidden } from './timeExpressionForbidden.js'
import { timeExpressionRules as timeExpressionRulesByCategory } from './timeExpressionRules.js'
import { durations as durationsList, durationCategories } from './durations.js'
import { isDurationCompatibleWithTime, isDurationTimeReferenceSatisfied } from '../hooks/builderRules.js'
export { verbs } from './verbs.js'
import { verbs } from './verbs.js'

import { complementManifest } from './complements/manifest.js'
import { IRREGULAR_VERB_FORMS } from './irregularVerbForms.js'

export var NONE_COMPLEMENT = { id: 'none', text: '', verbs: [] }
var complementCache = {}
export var complements = [NONE_COMPLEMENT]

function registerComplement(item) {
  var merged = item
  complementCache[merged.id] = merged
  var exists = false
  for (var i = 0; i < complements.length; i++) {
    if (complements[i].id === merged.id) { complements[i] = merged; exists = true; break }
  }
  if (!exists) complements.push(merged)
  return merged
}

function manifestEntriesForVerb(verbId) {
  var out = []
  for (var i = 0; i < complementManifest.length; i++) {
    var entry = complementManifest[i]
    if (!verbId || entry.verbs.indexOf(verbId) !== -1) out.push(entry)
  }
  return out
}

export function loadComplementsForVerb(verbId) {
  var entries = manifestEntriesForVerb(verbId)
  var missing = []
  for (var i = 0; i < entries.length; i++) {
    if (!complementCache[entries[i].id]) missing.push(entries[i])
  }
  if (!missing.length) return Promise.resolve(complementsForVerb(verbId))
  return Promise.all(missing.map(function (entry) {
    return entry.load().then(function (item) {
      registerComplement(item)
      return item
    })
  })).then(function () { return complementsForVerb(verbId) })
}

export function loadComplementByBaseId(baseId) {
  if (!baseId || baseId === 'none') return Promise.resolve(NONE_COMPLEMENT)
  if (complementCache[baseId]) return Promise.resolve(complementCache[baseId])
  var entry = null
  for (var i = 0; i < complementManifest.length; i++) {
    if (complementManifest[i].id === baseId) { entry = complementManifest[i]; break }
  }
  if (!entry) return Promise.resolve(null)
  return entry.load().then(function (item) { return registerComplement(item) })
}

export function loadAllComplements() {
  var missing = []
  for (var i = 0; i < complementManifest.length; i++) {
    if (!complementCache[complementManifest[i].id]) missing.push(complementManifest[i])
  }
  if (!missing.length) return Promise.resolve(complements.slice())
  return Promise.all(missing.map(function (entry) {
    return entry.load().then(function (item) { registerComplement(item); return item })
  })).then(function () { return complements.slice() })
}

export function areComplementsLoadedForVerb(verbId) {
  var entries = manifestEntriesForVerb(verbId)
  if (!entries.length) return true
  for (var i = 0; i < entries.length; i++) {
    if (!complementCache[entries[i].id]) return false
  }
  return true
}

export function complementsForVerb(verbId) {
  var out = [NONE_COMPLEMENT]
  for (var i = 0; i < complementManifest.length; i++) {
    var entry = complementManifest[i]
    if (verbId && entry.verbs.indexOf(verbId) === -1) continue
    var item = complementCache[entry.id]
    if (item) out.push(item)
  }
  return out
}

// Data and evaluator for the Sentence Builder.
// Everything here is plain JavaScript so it can also run in Node tests.

export var VERB_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

export function normalizeVerbLevel(level) {
  return VERB_LEVELS.indexOf(level) !== -1 ? level : 'A1'
}

export function isVerbLevelAllowed(verb, selectedLevels) {
  if (!Array.isArray(selectedLevels) || selectedLevels.length === 0) return true
  return selectedLevels.indexOf(normalizeVerbLevel(verb && verb.level)) !== -1
}

export var subjects = [
  { id: 'i', text: 'I', person: 1, plural: false, bePresent: 'am', bePast: 'was', have: 'have' },
  { id: 'you', text: 'You', person: 2, plural: true, bePresent: 'are', bePast: 'were', have: 'have' },
  { id: 'we', text: 'We', person: 1, plural: true, bePresent: 'are', bePast: 'were', have: 'have' },
  { id: 'they', text: 'They', person: 3, plural: true, bePresent: 'are', bePast: 'were', have: 'have' },
  { id: 'he', text: 'He', person: 3, plural: false, bePresent: 'is', bePast: 'was', have: 'has' },
  { id: 'she', text: 'She', person: 3, plural: false, bePresent: 'is', bePast: 'was', have: 'has' },
  { id: 'it', text: 'It', person: 3, plural: false, bePresent: 'is', bePast: 'was', have: 'has' }
]


function slugify(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
}

function mergeDurationRule(baseDuration, overrideDuration) {
  if (!baseDuration || typeof baseDuration !== 'object') return overrideDuration
  if (!overrideDuration || typeof overrideDuration !== 'object') return baseDuration
  var out = Object.assign({}, baseDuration)
  Object.keys(overrideDuration).forEach(function (k) {
    if (k === 'order' && baseDuration.order && overrideDuration.order && typeof baseDuration.order === 'object' && typeof overrideDuration.order === 'object' && !Array.isArray(baseDuration.order) && !Array.isArray(overrideDuration.order)) {
      out.order = Object.assign({}, baseDuration.order, overrideDuration.order)
    } else {
      out[k] = overrideDuration[k]
    }
  })
  return out
}

function mergeRuleBlock(base, override) {
  if (!base) return override ? Object.assign({}, override) : {}
  if (!override) return Object.assign({}, base)
  var out = Object.assign({}, base)
  Object.keys(override).forEach(function (k) {
    if (k === 'duration' && base.duration && override.duration && typeof base.duration === 'object' && typeof override.duration === 'object' && !Array.isArray(base.duration) && !Array.isArray(override.duration)) {
      out.duration = mergeDurationRule(base.duration, override.duration)
    } else {
      out[k] = override[k]
    }
  })
  return out
}

function mergeExpressionRules(defaultRules, specificRules) {
  if (!defaultRules) return specificRules || {}
  if (!specificRules) return defaultRules
  var out = {}
  Object.keys(defaultRules).forEach(function (scope) {
    out[scope] = mergeRuleBlock(defaultRules[scope], null)
  })
  Object.keys(specificRules).forEach(function (scope) {
    out[scope] = mergeRuleBlock(defaultRules[scope], specificRules[scope])
  })
  return out
}

export var timeExpressions = timeExpressionCategories.flatMap(function (cat) {
  return cat.expressions.map(function (expr) {
    var exprId = slugify(expr)
    var allowedTensesVerbs = {}
    if (cat.allowedVerbs) {
      Object.keys(cat.allowedVerbs).forEach(function (tense) {
        allowedTensesVerbs[tense] = cat.allowedVerbs[tense]
      })
    }
    var catRules = (timeExpressionRulesByCategory && timeExpressionRulesByCategory[cat.id]) || cat.expressionRules
    var exprRules = {}
    if (catRules) {
      var defaultRules = (catRules.expressions && typeof catRules.expressions === 'object' && !Array.isArray(catRules.expressions))
        ? catRules.expressions
        : null
      // Overrides are keyed by expressionId (slug) only.
      var specificRules = (exprId && exprId !== 'expressions') ? (catRules[exprId] || null) : null
      // Specific rule merges over the default (specific fields/scopes win).
      // This lets overrides declare only what changes.
      exprRules = mergeExpressionRules(defaultRules, specificRules)
    }
    var allowedTenses = (timeExpressionAllowedTenses && timeExpressionAllowedTenses[cat.id]) || cat.allowedTenses || []
    var forbidden = (timeExpressionForbidden && timeExpressionForbidden[cat.id]) || {}
    return {
      id: exprId,
      text: expr,
      allowedTenses: allowedTenses,
      note: cat.note || '',
      context: cat.context || '',
      allowedVerbs: cat.allowedVerbs || {},
      // Negative filter: verbs listed for a tense are hidden for this
      // expression. Use it when fewer verbs need excluding than including.
      excludedVerbs: forbidden.excludedVerbs || cat.excludedVerbs || {},
      allowedTensesVerbs: allowedTensesVerbs,
      categoryId: cat.id,
      // Mid-position adverbs (e.g. "currently") go after the auxiliary and
      // before the main verb, never at the end of the sentence.
      position: (cat.midExpressions && cat.midExpressions.indexOf(expr) !== -1) ? 'mid' : 'end',
      expressionRules: exprRules,
    }
  })
})

// Verbs offered for a time expression: the positive list (allowedVerbs) acts
// as a whitelist, the negative list (excludedVerbs) removes verbs from it.
export function verbsForTime(time, tenseId) {
  var allowed = null
  if (time && time.allowedVerbs) {
    var g = time.allowedVerbs.global
    var t = time.allowedVerbs[tenseId]
    if (Array.isArray(g) || Array.isArray(t)) {
      var merged = []
      if (Array.isArray(g)) merged = merged.concat(g)
      if (Array.isArray(t)) merged = merged.concat(t)
      var seen = {}
      allowed = []
      for (var i = 0; i < merged.length; i++) {
        if (!seen[merged[i]]) { seen[merged[i]] = true; allowed.push(merged[i]) }
      }
    }
  }
  var excluded = time && time.excludedVerbs ? time.excludedVerbs[tenseId] : null

  var pool = verbs
  if (Array.isArray(allowed) && allowed.length) {
    pool = pool.filter(function (item) { return allowed.indexOf(item.id) !== -1 })
  }
  var base = pool
  if (Array.isArray(excluded) && excluded.length) {
    pool = pool.filter(function (item) { return excluded.indexOf(item.id) === -1 })
  }
  if (pool.length) return pool
  // Never leave the picker empty because of a bad whitelist.
  // Intentional excludedVerbs may legitimately empty the list.
  if (!base.length) return verbs
  return []
}

// Time expressions offered for a verb and tense. allowedVerbs is a whitelist,
// excludedVerbs removes expressions for that verb.
export function timesForVerb(verbId, tenseId) {
  var allowedTenses = timeExpressions.filter(function (item) {
    return (item.allowedTenses || []).indexOf(tenseId) !== -1
  })
  var pool = allowedTenses
  var filtered = pool.filter(function (item) {
    var allowed = null
    if (item.allowedVerbs) {
      var g2 = item.allowedVerbs.global
      var t2 = item.allowedVerbs[tenseId]
      if (Array.isArray(g2) || Array.isArray(t2)) {
        var merged2 = []
        if (Array.isArray(g2)) merged2 = merged2.concat(g2)
        if (Array.isArray(t2)) merged2 = merged2.concat(t2)
        var seen2 = {}
        allowed = []
        for (var j = 0; j < merged2.length; j++) {
          if (!seen2[merged2[j]]) { seen2[merged2[j]] = true; allowed.push(merged2[j]) }
        }
      }
    }
    if (Array.isArray(allowed) && allowed.length && allowed.indexOf(verbId) === -1) return false
    var excluded = item.excludedVerbs ? item.excludedVerbs[tenseId] : null
    if (Array.isArray(excluded) && excluded.length && excluded.indexOf(verbId) !== -1) return false
    return true
  })
  if (filtered.length) return filtered
  // Never leave the picker empty because of a bad verb whitelist.
  // Intentional excludedVerbs may legitimately empty the list.
  var whitelistFiltered = pool.filter(function (item) {
    var allowed = null
    if (item.allowedVerbs) {
      var g2 = item.allowedVerbs.global
      var t2 = item.allowedVerbs[tenseId]
      if (Array.isArray(g2) || Array.isArray(t2)) {
        var merged2 = []
        if (Array.isArray(g2)) merged2 = merged2.concat(g2)
        if (Array.isArray(t2)) merged2 = merged2.concat(t2)
        var seen2 = {}
        allowed = []
        for (var j = 0; j < merged2.length; j++) {
          if (!seen2[merged2[j]]) { seen2[merged2[j]] = true; allowed.push(merged2[j]) }
        }
      }
    }
    if (Array.isArray(allowed) && allowed.length && allowed.indexOf(verbId) === -1) return false
    return true
  })
  if (!whitelistFiltered.length) return pool
  return []
}

export function durationsForVerb(verbId, tenseId) {
  var verb = null
  for (var vi = 0; vi < verbs.length; vi++) {
    if (verbs[vi].id === verbId) { verb = verbs[vi]; break }
  }
  if (verb && verb.excludeDuration === true) return []

  var allowedTenses = durationsList.filter(function (item) {
    return (item.allowedTenses || []).indexOf(tenseId) !== -1
  })
  var pool = allowedTenses
  // If a duration category declares a allowedVerbs whitelist for this tense,
  // a verb not listed there has no durations at all (no fallback).
  var hasWhitelist = pool.some(function (item) {
    return item.allowedVerbs && (Array.isArray(item.allowedVerbs.global) || Array.isArray(item.allowedVerbs[tenseId]))
  })
  if (hasWhitelist) {
    var whitelisted = pool.some(function (item) {
      return item.allowedVerbs && Array.isArray(item.allowedVerbs[tenseId]) && (item.allowedVerbs.global || []).concat(item.allowedVerbs[tenseId] || []).indexOf(verbId) !== -1
    })
    if (!whitelisted) return []
  }
  var filtered = pool.filter(function (item) {
    var allowed = null
    if (item.allowedVerbs) {
      var g2 = item.allowedVerbs.global
      var t2 = item.allowedVerbs[tenseId]
      if (Array.isArray(g2) || Array.isArray(t2)) {
        var merged2 = []
        if (Array.isArray(g2)) merged2 = merged2.concat(g2)
        if (Array.isArray(t2)) merged2 = merged2.concat(t2)
        var seen2 = {}
        allowed = []
        for (var j = 0; j < merged2.length; j++) {
          if (!seen2[merged2[j]]) { seen2[merged2[j]] = true; allowed.push(merged2[j]) }
        }
      }
    }
    if (Array.isArray(allowed) && allowed.length && allowed.indexOf(verbId) === -1) return false
    var excluded = item.excludedVerbs ? item.excludedVerbs[tenseId] : null
    if (Array.isArray(excluded) && excluded.length && excluded.indexOf(verbId) !== -1) return false
    return true
  })
  // Never leave the picker empty because of a bad verb whitelist/exclusion list.
  // Do not fall back to durations outside the tense's allowedTenses.
  return filtered
}

export function getDurationByText(text) {
  if (!text) return null
  var t = String(text).trim().toLowerCase()
  for (var i = 0; i < durationsList.length; i++) {
    if (String(durationsList[i].text).trim().toLowerCase() === t) return durationsList[i]
  }
  return null
}



export var tenses = [
  {
    id: 'present_simple',
    title: 'Simple present',
    form: {
      affirmative: 'subject + base verb (+ -s / -es for he / she / it)',
      negative: 'subject + do/does not + base verb',
      question: 'Do/Does + subject + base verb?',
      question_negative: 'Don\'t/Doesn\'t + subject + base verb?',
    },
    use: 'Habits, facts, states and schedules.',
    example: 'She studies every day.',
    hint: 'With he / she / it, add -s or -es to the verb.',
    notes: ['Do not use -s after I / you / we / they.', 'Questions and negatives use do / does.'],
  },
  {
    id: 'present_continuous',
    title: 'Present continuous',
    form: {
      affirmative: 'subject + am / is / are + verb-ing',
      negative: 'subject + am / is / are + not + verb-ing',
      question: 'Am/Is/Are + subject + verb-ing?',
      question_negative: 'Aren\'t/Isn\'t + subject + verb-ing?',
    },
    use: 'Actions happening right now.',
    example: 'We are studying right now.',
    hint: 'Choose am, is or are to match the subject, then use verb-ing.',
    notes: ['make → making, run → running, lie → lying.', 'Stative verbs such as know and believe are rarely continuous.'],
  },
  {
    id: 'simple_past',
    title: 'Simple past',
    form: {
      affirmative: 'subject + past verb',
      negative: 'subject + did not + base verb',
      question: 'Did + subject + base verb?',
      question_negative: 'Didn\'t + subject + base verb?',
    },
    use: 'Finished actions at a specific past time.',
    example: 'We studied yesterday.',
    hint: 'Use the past form of the verb. Negative: did not + base verb.',
    notes: ['Regular verbs add -ed.', 'Irregular verbs must be memorised: write → wrote, swim → swam.'],
  },
  {
    id: 'past_continuous',
    title: 'Past continuous',
    form: {
      affirmative: 'subject + was / were + verb-ing',
      negative: 'subject + was / were + not + verb-ing',
      question: 'Was/Were + subject + verb-ing?',
      question_negative: 'Wasn\'t/Weren\'t + subject + verb-ing?',
    },
    use: 'Actions in progress in the past.',
    example: 'They were studying when I called.',
    hint: 'Use was with I / he / she / it; were with you / we / they.',
    notes: ['Often combined with simple past for an interruption.', 'Avoid stative verbs in continuous forms.'],
  },
  {
    id: 'present_perfect',
    title: 'Present perfect',
    form: {
      affirmative: 'subject + have / has + past participle',
      negative: 'subject + have / has + not + past participle',
      question: 'Have/Has + subject + past participle?',
      question_negative: 'Haven\'t/Hasn\'t + subject + past participle?',
    },
    use: 'Experiences and past actions connected to now.',
    example: 'We have already studied.',
    hint: 'Use have or has, then the past participle.',
    notes: ['Use for / since with continuing situations.', 'Do not combine with a finished past time such as yesterday.'],
  },
  {
    id: 'present_perfect_continuous',
    title: 'Present perfect continuous',
    form: {
      affirmative: 'subject + have / has been + verb-ing',
      negative: 'subject + have / has + not + been + verb-ing',
      question: 'Have/Has + subject + been + verb-ing?',
      question_negative: 'Haven\'t/Hasn\'t + subject + been + verb-ing?',
    },
    use: 'Actions that started before and still continue.',
    example: 'We have been studying for two hours.',
    hint: 'Use have / has been, then verb-ing.',
    notes: ['It emphasises duration.', 'Stative verbs are normally avoided.'],
  },
  {
    id: 'past_perfect',
    title: 'Past perfect',
    form: {
      affirmative: 'subject + had + past participle',
      negative: 'subject + had + not + past participle',
      question: 'Had + subject + past participle?',
      question_negative: 'Hadn\'t + subject + past participle?',
    },
    use: 'An action completed before another past action.',
    example: 'We had studied before the test.',
    hint: 'Use had for every subject, then the past participle.',
    notes: ['Had never changes.', 'Often used with before / after / when.'],
  },
  {
    id: 'past_perfect_continuous',
    title: 'Past perfect continuous',
    form: {
      affirmative: 'subject + had been + verb-ing',
      negative: 'subject + had + not + been + verb-ing',
      question: 'Had + subject + been + verb-ing?',
      question_negative: 'Hadn\'t + subject + been + verb-ing?',
    },
    use: 'Duration before another past event.',
    example: 'We had been studying for two hours.',
    hint: 'Use had been, then verb-ing.',
    notes: ['It answers: how long had it been happening?', 'Stative verbs are normally avoided.'],
  },
  {
    id: 'simple_future',
    title: 'Simple future',
    form: {
      affirmative: 'subject + will + base verb',
      negative: 'subject + will not + base verb',
      question: 'Will + subject + base verb?',
      question_negative: 'Won\'t + subject + base verb?',
    },
    use: 'Spontaneous decisions, promises and predictions.',
    example: 'We will study next week.',
    hint: 'Use will, then the base verb with no -s.',
    notes: ['Will does not change with the subject.', 'For decided plans, use going to.'],
  },
  {
    id: 'future_continuous',
    title: 'Future Continuous',
    form: {
      affirmative: 'subject + will be + verb-ing',
      negative: 'subject + will not be + verb-ing',
      question: 'Will + subject + be + verb-ing?',
      question_negative: 'Won\'t + subject + be + verb-ing?',
    },
    use: 'Actions in progress at a specific time in the future.',
    example: 'We will be studying next week.',
    hint: 'After “will” you need “be”, then the -ing verb.',
    notes: [
      'Do not confuse with simple future: future continuous emphasises the action in progress.',
      'Avoid stative verbs such as know, love and believe in continuous forms.',
    ],
  },
  {
    id: 'future_perfect',
    title: 'Future perfect',
    form: {
      affirmative: 'subject + will have + past participle',
      negative: 'subject + will not have + past participle',
      question: 'Will + subject + have + past participle?',
      question_negative: 'Won\'t + subject + have + past participle?',
    },
    use: 'An action completed before a future deadline.',
    example: 'We will have studied by Friday.',
    hint: 'Use will have, then the past participle.',
    notes: ['It usually goes with by / by then / before.', 'It emphasises completion, not duration.'],
  },
  {
    id: 'future_perfect_continuous',
    title: 'Future perfect continuous',
    form: {
      affirmative: 'subject + will have been + verb-ing',
      negative: 'subject + will not have been + verb-ing',
      question: 'Will + subject + have been + verb-ing?',
      question_negative: 'Won\'t + subject + have been + verb-ing?',
    },
    use: 'Duration up to a future time.',
    example: 'We will have been studying for two hours.',
    hint: 'Use will have been, then verb-ing.',
    notes: ['It emphasises how long something will have lasted.', 'Stative verbs are normally avoided.'],
  },
]

export function getTense(id) {
  return findById(tenses, id)
}

export function getSubject(id) {
  return findById(subjects, id)
}

export function getVerb(id) {
  return findById(verbs, id)
}

export function getTime(id) {
  return findById(timeExpressions, id)
}

export function isVerbCompatibleWithSubject(verb, subjectId) {
  if (!verb || !subjectId) return true
  if (Array.isArray(verb.excludedSubjects) && verb.excludedSubjects.indexOf(subjectId) !== -1) return false
  if (Array.isArray(verb.allowedSubjects) && verb.allowedSubjects.length) return verb.allowedSubjects.indexOf(subjectId) !== -1
  return true
}

export function isSubjectCompatibleWithVerb(subjectId, verb) {
  return isVerbCompatibleWithSubject(verb, subjectId)
}

export function isComplementCompatibleWithSubject(complement, subjectId) {
  if (!complement || !subjectId) return true
  if (Array.isArray(complement.excludedSubjects) && complement.excludedSubjects.indexOf(subjectId) !== -1) return false
  if (Array.isArray(complement.allowedSubjects) && complement.allowedSubjects.length) return complement.allowedSubjects.indexOf(subjectId) !== -1
  return true
}

export function complementValueId(categoryId, value) {
  return categoryId + '__' + slugify(value)
}

export function articleFor(text) {
  var word = String(text).trim().toLowerCase()
  if (!word) return 'a'
  var first = word.split(/\s+/)[0]
  var firstBase = first.split('-')[0] || first
  var anWords = ['hour', 'honest', 'honor', 'honour', 'heir']
  var aWords = ['university', 'user', 'unique', 'useful', 'one', 'european', 'ubiquitous', 'ux']
  if (anWords.indexOf(first) !== -1 || anWords.indexOf(firstBase) !== -1) return 'an'
  if (aWords.indexOf(first) !== -1 || aWords.indexOf(firstBase) !== -1) return 'a'
  return /^[aeiou]/.test(firstBase) ? 'an' : 'a'
}

export function possessiveForSubject(subject) {
  var map = { i: 'my', you: 'your', we: 'our', they: 'their', he: 'his', she: 'her', it: 'its' }
  return (subject && map[subject.id]) || 'their'
}

var PLURAL_EXCEPTIONS = {
  child: 'children',
  person: 'people',
  man: 'men',
  woman: 'women',
  foot: 'feet',
  tooth: 'teeth',
  mouse: 'mice',
  goose: 'geese',
  ox: 'oxen',
  sheep: 'sheep',
  fish: 'fish',
  deer: 'deer',
  series: 'series',
  species: 'species',
  knife: 'knives',
  wife: 'wives',
  life: 'lives',
  leaf: 'leaves',
  half: 'halves',
  shelf: 'shelves',
  wolf: 'wolves',
  cactus: 'cacti',
  focus: 'foci',
  fungus: 'fungi',
  nucleus: 'nuclei',
  spinach: 'spinach',
  lettuce: 'lettuce',
  broccoli: 'broccoli',
  tomato: 'tomatoes',
  potato: 'potatoes',
  syllabus: 'syllabi'
}

export function pluralize(text) {
  var raw = String(text == null ? '' : text).trim()
  if (!raw) return raw
  var space = raw.lastIndexOf(' ')
  var head = space === -1 ? '' : raw.slice(0, space + 1)
  var word = space === -1 ? raw : raw.slice(space + 1)
  var lower = word.toLowerCase()
  var known = PLURAL_EXCEPTIONS[lower]
  if (known) {
    if (word[0] === word[0].toUpperCase()) known = known.charAt(0).toUpperCase() + known.slice(1)
    return head + known
  }
  if (/(s|x|z|ch|sh)$/i.test(word)) return head + word + 'es'
  if (/[^aeiou]y$/i.test(word)) return head + word.slice(0, -1) + 'ies'
  return head + word + 's'
}

export function resolveValueRules(base, value) {
  if (!base || !base.valueRules || value == null) return null
  var slug = slugify(value)
  var out = null
  var scopes = Object.keys(base.valueRules)
  for (var i = 0; i < scopes.length; i++) {
    var scope = scopes[i]
    var byValue = base.valueRules[scope]
    if (byValue && typeof byValue === 'object' && byValue[slug]) {
      if (!out) out = {}
      out[scope] = byValue[slug]
    }
  }
  return out
}

function makeComplementFromValue(base, value, id) {
  return {
    id: id,
    text: (base.textPrefix || '') + value,
    verbs: base.verbs,
    countable: base.countable,
    plural_subjects: base.plural_subjects,
    baseId: base.id,
    label: base.label,
    context: base.context,
    note: base.note,
    noTimeWithArticles: base.noTimeWithArticles,
    verbRules: base.verbRules || null,
    valueRules: resolveValueRules(base, value),
    phraseType: base.phraseType || null,
    textPrefix: base.textPrefix || '',
    excludedSubjects: base.excludedSubjects || null,
    allowedSubjects: base.allowedSubjects || null,
  }
}

function findCategoryValue(values, slug) {
  for (var i = 0; i < values.length; i++) {
    if (slugify(values[i]) === slug) return values[i]
  }
  return null
}

function makeArticleComplement(base, value, article, id, subject) {
  var pluralText = pluralize(value)
  var noun
  if (article === 'possessive') {
    noun = possessiveForSubject(subject) + ' ' + value
  } else {
    noun = article === 'plural' ? pluralText : (article ? (article + ' ' + value) : pluralText)
  }
  var text = article === 'possessive' ? noun : ((base.textPrefix || '') + noun)
  return {
    id: id,
    text: text,
    verbs: base.verbs,
    countable: base.countable,
    plural_subjects: base.plural_subjects,
    baseId: base.id,
    article: article === 'plural' ? '' : article,
    possessive: article === 'possessive',
    value: value,
    label: base.label,
    context: base.context,
    note: base.note,
    noTimeWithArticles: base.noTimeWithArticles,
    verbRules: base.verbRules || null,
    valueRules: resolveValueRules(base, value),
    phraseType: base.phraseType || null,
    textPrefix: base.textPrefix || '',
    excludedSubjects: base.excludedSubjects || null,
    allowedSubjects: base.allowedSubjects || null,
  }
}

export function getComplement(id, subject) {
  if (!id || id === 'none') return findById(complements, 'none') || NONE_COMPLEMENT
  var parts = String(id).split('__')
  if (parts.length === 2) {
    var base = findById(complements, parts[0])
    if (base) {
      if (Array.isArray(base.value)) {
        var articles = Array.isArray(base.articles) ? base.articles : null
        if ((base.applyArticle || base.applyPlural) && base.value.length === 1) {
          var autoToken = parts[1] === 'plural' ? '' : parts[1]
          var isArticleToken = autoToken === 'a' || autoToken === 'an' || autoToken === 'the'
          var isPluralToken = parts[1] === 'plural'
          if ((isArticleToken && base.applyArticle) || (isPluralToken && base.applyPlural)) {
            var resolved = (autoToken === 'a' || autoToken === 'an') ? articleFor(base.value[0]) : autoToken
            return makeArticleComplement(base, base.value[0], resolved, id, subject)
          }
        }
        if (articles && articles.length && base.value.length === 1) {
          var art = parts[1] === 'plural' ? '' : parts[1]
          if (articles.indexOf(art) !== -1) {
            return makeArticleComplement(base, base.value[0], art, id, subject)
          }
        }
        if (parts[1] === 'possessive' && base.possessive && base.value.length === 1) {
          return makeArticleComplement(base, base.value[0], 'possessive', id, subject)
        }
        var value = findCategoryValue(base.value, parts[1])
        if (value != null) return makeComplementFromValue(base, value, id)
        return null
      }
      var flatArt = parts[1]
      var flatValue = base.text || base.value
      if (flatArt === 'possessive' && base.possessive) {
        return makeArticleComplement(base, flatValue, 'possessive', id, subject)
      }
      var pluralText = pluralize(base.text)
      var resolvedFlatArt = flatArt
      if (resolvedFlatArt === 'a' || resolvedFlatArt === 'an') resolvedFlatArt = articleFor(base.text)
      var noun = flatArt === 'plural' ? pluralText : (resolvedFlatArt + ' ' + base.text)
      var text = (base.textPrefix || '') + noun
      return { id: id, text: text, verbs: base.verbs, baseId: base.id, article: flatArt === 'plural' ? '' : resolvedFlatArt, plural_subjects: base.plural_subjects, noTimeWithArticles: base.noTimeWithArticles, verbRules: base.verbRules || null, valueRules: resolveValueRules(base, flatValue), phraseType: base.phraseType || null, textPrefix: base.textPrefix || '', excludedSubjects: base.excludedSubjects || null, allowedSubjects: base.allowedSubjects || null }
    }
  }
  if (parts.length === 3) {
    var base3 = findById(complements, parts[0])
    if (base3 && Array.isArray(base3.value)) {
      var value3 = findCategoryValue(base3.value, parts[1])
      if (value3 != null) {
        var art3 = parts[2] === 'plural' ? '' : parts[2]
        if (art3 === 'a' || art3 === 'an') {
          art3 = articleFor(value3)
        }
        return makeArticleComplement(base3, value3, art3, id, subject)
      }
    }
    return null
  }
  var direct = findById(complements, id)
  if (direct) {
    if (Array.isArray(direct.value)) {
      var first = direct.value[0]
      if (first == null) return null
      if (Array.isArray(direct.articles) && direct.articles.length) {
        var firstArt = direct.articles[0]
        var baseId = direct.value.length === 1 ? direct.id : complementValueId(direct.id, first)
        return makeArticleComplement(direct, first, firstArt, baseId + '__' + (firstArt ? firstArt : 'plural'), subject)
      }
      if (direct.applyArticle || direct.applyPlural) {
        if (direct.applyArticle) {
          var autoArt = articleFor(first)
          return makeArticleComplement(direct, first, autoArt, complementValueId(direct.id, first) + '__' + autoArt, subject)
        }
        return makeArticleComplement(direct, first, '', complementValueId(direct.id, first) + '__plural', subject)
      }
      return makeComplementFromValue(direct, first, complementValueId(direct.id, first))
    }
    return direct
  }
  // Backward compatibility: resolve a legacy flat id by matching a category value.
  var legacy = String(id)
  for (var c = 0; c < complements.length; c++) {
    var category = complements[c]
    if (Array.isArray(category.value)) {
      for (var v = 0; v < category.value.length; v++) {
        if (slugify(category.value[v]) === legacy) {
          return makeComplementFromValue(category, category.value[v], complementValueId(category.id, category.value[v]))
        }
      }
    }
  }
  return null
}

function findById(list, id) {
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      return list[i]
    }
  }
  return null
}

function isThirdSingular(subject) {
  return subject.person === 3 && !subject.plural
}

function negateAux(aux) {
  var a = String(aux || '').toLowerCase()
  if (a === 'is') return "isn't"
  if (a === 'are') return "aren't"
  if (a === 'am') return "aren't"
  if (a === 'was') return "wasn't"
  if (a === 'were') return "weren't"
  if (a === 'has') return "hasn't"
  if (a === 'have') return "haven't"
  if (a === 'had') return "hadn't"
  if (a === 'will') return "won't"
  return a + " not"
}

var THIRD_PERSON_IRREGULARS = {
  have: 'has',
  be: 'is',
}

export function thirdPersonForm(verb) {
  if (!verb) return ''
  if (verb.modal) return verb.base
  var base = String(verb.base || '')
  var parts = base.split(' ')
  var head = parts[0]
  var tail = parts.length > 1 ? ' ' + parts.slice(1).join(' ') : ''
  if (Object.prototype.hasOwnProperty.call(THIRD_PERSON_IRREGULARS, head)) {
    return THIRD_PERSON_IRREGULARS[head] + tail
  }
  if (/[^aeiou]y$/i.test(head)) return head.slice(0, -1) + 'ies' + tail
  if (/(s|sh|ch|x|z|o)$/i.test(head)) return head + 'es' + tail
  return head + 's' + tail
}

var ING_IRREGULARS = {
  be: 'being',
}

// Doubling/variant that cannot be inferred from spelling alone (stress/dialect).
var ING_STRESS_DOUBLING_OVERRIDES = {
  begin: 'beginning',   // be-GIN
  prefer: 'preferring', // pre-FER
  submit: 'submitting', // sub-MIT
}

// Dialect/legacy spelling choices kept explicit (cannot be inferred reliably).
var ING_VARIANT_OVERRIDES = {
  travel: 'travelling', // UK spelling used by this dataset; US: traveling
  // cancel intentionally follows default US form "canceling" in current dataset
}

// Rare spelling exceptions (prevent wrong silent-e handling, etc.).
var ING_SPELLING_OVERRIDES = {
  singe: 'singeing',
}

export function ingForm(verb) {
  if (!verb) return ''
  if (verb.modal) return 'would be liking'
  var base = String(verb.base || '')
  var parts = base.split(' ')
  var head = parts[0]
  var tail = parts.length > 1 ? ' ' + parts.slice(1).join(' ') : ''
  if (Object.prototype.hasOwnProperty.call(ING_IRREGULARS, head)) return ING_IRREGULARS[head] + tail
  if (Object.prototype.hasOwnProperty.call(ING_STRESS_DOUBLING_OVERRIDES, head)) return ING_STRESS_DOUBLING_OVERRIDES[head] + tail
  if (Object.prototype.hasOwnProperty.call(ING_VARIANT_OVERRIDES, head)) return ING_VARIANT_OVERRIDES[head] + tail
  if (Object.prototype.hasOwnProperty.call(ING_SPELLING_OVERRIDES, head)) return ING_SPELLING_OVERRIDES[head] + tail
  if (/ie$/i.test(head)) return head.slice(0, -2) + 'ying' + tail
  if (/[^e]e$/i.test(head) && !/ee$|oe$|ye$/i.test(head)) return head.slice(0, -1) + 'ing' + tail
  if (/[aeiou]c$/i.test(head)) return head + 'king' + tail
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/i.test(head)) return head + head.slice(-1) + 'ing' + tail
  return head + 'ing' + tail
}

function irregularFormsFor(head) {
  var key = String(head || '').toLowerCase()
  if (!Object.prototype.hasOwnProperty.call(IRREGULAR_VERB_FORMS, key)) return null
  return IRREGULAR_VERB_FORMS[key]
}

// Doubling/variant that cannot be inferred from spelling alone (stress/dialect).
var ED_STRESS_DOUBLING_OVERRIDES = {
  prefer: 'preferred', // pre-FER
  submit: 'submitted', // sub-MIT
}

// Dialect/legacy spelling choices kept explicit.
var ED_VARIANT_OVERRIDES = {
  travel: 'travelled', // UK spelling used by this dataset; US: traveled
  // cancel follows US "canceled" in current dataset
}

function regularEdForm(verb) {
  var base = String((verb && verb.base) || '')
  var parts = base.split(' ')
  var head = parts[0]
  var tail = parts.length > 1 ? ' ' + parts.slice(1).join(' ') : ''
  if (Object.prototype.hasOwnProperty.call(ED_STRESS_DOUBLING_OVERRIDES, head)) return ED_STRESS_DOUBLING_OVERRIDES[head] + tail
  if (Object.prototype.hasOwnProperty.call(ED_VARIANT_OVERRIDES, head)) return ED_VARIANT_OVERRIDES[head] + tail
  if (/e$/i.test(head)) return head + 'd' + tail
  if (/[^aeiou]y$/i.test(head)) return head.slice(0, -1) + 'ied' + tail
  if (/[aeiou]c$/i.test(head)) return head + 'ked' + tail
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/i.test(head)) return head + head.slice(-1) + 'ed' + tail
  return head + 'ed' + tail
}

export function pastForm(verb) {
  if (!verb) return ''
  if (verb.modal) return 'would have liked'
  var base = String(verb.base || '')
  var parts = base.split(' ')
  var head = parts[0]
  var tail = parts.length > 1 ? ' ' + parts.slice(1).join(' ') : ''
  var forms = irregularFormsFor(head)
  if (forms) return forms.past + tail
  return regularEdForm(verb)
}

export function participleForm(verb) {
  if (!verb) return ''
  if (verb.modal) return 'would have liked'
  var base = String(verb.base || '')
  var parts = base.split(' ')
  var head = parts[0]
  var tail = parts.length > 1 ? ' ' + parts.slice(1).join(' ') : ''
  var forms = irregularFormsFor(head)
  if (forms) return forms.participle + tail
  return regularEdForm(verb)
}

export function verbPhrase(tenseId, subject, verb) {
  if (verb && verb.modal) return 'would like'
  switch (tenseId) {
    case 'present_simple':
      return isThirdSingular(subject) ? thirdPersonForm(verb) : verb.base
    case 'present_continuous':
      return subject.bePresent + ' ' + ingForm(verb)
    case 'simple_past':
      return pastForm(verb)
    case 'past_continuous':
      return (subject.plural || subject.person === 2 ? 'were' : 'was') + ' ' + ingForm(verb)
    case 'present_perfect':
      return subject.have + ' ' + participleForm(verb)
    case 'present_perfect_continuous':
      return subject.have + ' been ' + ingForm(verb)
    case 'past_perfect':
      return 'had ' + participleForm(verb)
    case 'past_perfect_continuous':
      return 'had been ' + ingForm(verb)
    case 'simple_future':
      return 'will ' + verb.base
    case 'future_continuous':
      return 'will be ' + ingForm(verb)
    case 'future_perfect':
      return 'will have ' + participleForm(verb)
    case 'future_perfect_continuous':
      return 'will have been ' + ingForm(verb)
    default:
      return 'will ' + verb.base
  }
}

// Mid-position adverbs (e.g. "currently") sit after the first auxiliary and
// before the main verb; with no auxiliary they go before the verb. They never
// close the sentence the way "right now" or "every day" do.
var MID_POSITION_AUXES = [
  'am', 'is', 'are', 'was', 'were', 'do', 'does', 'did',
  'have', 'has', 'had', 'will', 'would', 'can', 'could',
  'must', 'should', 'may', 'might',
]

function isAuxWord(word) {
  var w = String(word || '').toLowerCase()
  if (!w) return false
  if (w.slice(-3) === "n't") return true // don't, isn't, won't, couldn't...
  return MID_POSITION_AUXES.indexOf(w) !== -1
}

// Pieces of the verb phrase with the mid adverb split out as its own piece,
// so the chip row shows the time expression the same way end-position ones do.
function midPieces(phrase, adv) {
  if (!adv) return { parts: [phrase], roles: ['verb'] }
  var words = String(phrase).split(' ')
  for (var i = 0; i < words.length; i++) {
    if (isAuxWord(words[i])) {
      // A lone auxiliary here is the main verb (have / do): adverb goes before it.
      if (i === words.length - 1) break
      var at = i + 1
      // "am not studying" -> "am not currently studying", not "am currently not..."
      if (words[at] && words[at].toLowerCase() === 'not') at++
      var out = []
      var roles = []
      var before = words.slice(0, at).join(' ')
      var after = words.slice(at).join(' ')
      if (before) { out.push(before); roles.push('auxiliary') }
      out.push(adv); roles.push('time expression')
      if (after) { out.push(after); roles.push('verb') }
      return { parts: out, roles: roles }
    }
  }
  return { parts: [adv, phrase], roles: ['time expression', 'verb'] }
}

export function resolveDurationOrder(time, tenseId, durationId, durationCategoryId, durationText) {
  if (!time || !time.expressionRules) return 'before'
  var er = time.expressionRules
  function pickOrder(propNew) {
    var block = er[tenseId] || {}
    var blockGlobal = er.global || {}
    var v = block.duration && block.duration.order ? block.duration.order[propNew] : undefined
    if (v === undefined) v = blockGlobal.duration && blockGlobal.duration.order ? blockGlobal.duration.order[propNew] : undefined
    return v
  }
  var resolvedCategoryId = durationCategoryId || null
  if (!resolvedCategoryId && (durationId || durationText)) {
    for (var dr = 0; dr < durationsList.length; dr++) {
      var d = durationsList[dr]
      if ((durationId && d.id === durationId) || (durationText && d.text === durationText)) {
        resolvedCategoryId = d.categoryId || d.category || null
        break
      }
    }
  }
  var eitherRule = pickOrder('either')
  if (eitherRule === true) return 'either'
  if (Array.isArray(eitherRule) && resolvedCategoryId && eitherRule.indexOf(resolvedCategoryId) !== -1) return 'either'
  var afterRule = pickOrder('after')
  if (afterRule === true) return 'after'
  if (Array.isArray(afterRule) && resolvedCategoryId && afterRule.indexOf(resolvedCategoryId) !== -1) return 'after'
  return 'before'
}

function complementRoleLabel(complementObj) {
  if (!complementObj) return 'complement'
  var type = complementObj.phraseType
  if (type === 'noun_phrase') return 'noun phrase (direct object)'
  if (type === 'prepositional_phrase') return 'prepositional phrase'
  if (type === 'prepositional_phrase_destination') return 'prepositional phrase (destination)'
  if (type === 'gerund_phrase') return 'gerund phrase'
  if (type === 'adjective_phrase') return 'adjective phrase'
  if (type === 'adverbial_phrase') return 'adverbial phrase'
  if (complementObj.applyArticle || complementObj.countable) return 'noun phrase (direct object)'
  return 'complement'
}

export function buildSentence(tenseId, subject, verb, time, polarity, complement, timeText, infinitiveVerb, duration, durationOrder) {
  polarity = polarity || "affirmative";
  var complementObj = complement && complement.id !== 'none' ? complement : null
  var complementRole = complementRoleLabel(complementObj)
  complement = complementObj ? complementObj.text : '';
  var middle = verbPhrase(tenseId, subject, verb);
  var infSuffix = infinitiveVerb ? ' to ' + infinitiveVerb.base : ''
  var infPieces = infinitiveVerb ? ['to', infinitiveVerb.base] : []
  var infRoles = infinitiveVerb ? ['to', 'infinitive verb'] : []
  var resolvedTimeText = ''
  if (time) {
    resolvedTimeText = timeText || (Array.isArray(time.text) ? time.text[0] : time.text) || ''
  }
  if (resolvedTimeText === 'none') resolvedTimeText = ''
  // Mid-position adverbs (position: 'mid') go inside the verb phrase instead
  // of closing the sentence; everything else stays at the end.
  var midTime = (time && time.position === 'mid') ? resolvedTimeText : ''
  var endText = midTime ? '' : resolvedTimeText
  var resolvedDuration = duration ? String(duration).trim() : ''
  if (resolvedDuration === 'none') resolvedDuration = ''
  var durationObj = null
  if (resolvedDuration) {
    for (var dr = 0; dr < durationsList.length; dr++) {
      if (durationsList[dr].id === resolvedDuration || durationsList[dr].text === resolvedDuration) {
        durationObj = durationsList[dr]
        break
      }
    }
  }
  var durationCategoryId = durationObj && (durationObj.categoryId || durationObj.category)
  var orderMode = resolveDurationOrder(time, tenseId, durationObj ? durationObj.id : null, durationCategoryId, resolvedDuration)
  var useAfter = false
  if (orderMode === 'after') useAfter = true
  else if (orderMode === 'either') {
    if (durationOrder === 'duration_time' || durationOrder === 'before') useAfter = false
    else if (durationOrder === 'time_duration' || durationOrder === 'after') useAfter = true
    else useAfter = true // default for either preserves previous at_night default (time then duration)
  } else {
    useAfter = false
  }

  var tailParts = []
  var tailRoles = []
  if (useAfter && resolvedDuration && endText) {
    tailParts = [endText, resolvedDuration]
    tailRoles = ['time expression', 'duration']
  } else {
    if (resolvedDuration) { tailParts.push(resolvedDuration); tailRoles.push('duration') }
    if (endText) { tailParts.push(endText); tailRoles.push('time expression') }
  }
  var tailText = tailParts.length ? ' ' + tailParts.join(' ') : ''
  var text = "";
  var parts = [];
  var roles = [];

  function withComplement(base) {
    return complement ? base + " " + complement : base;
  }

  function pushPart(part, role) {
    parts.push(part)
    roles.push(role)
  }
  function pushParts(list, roleList) {
    for (var pi = 0; pi < list.length; pi++) {
      parts.push(list[pi])
      roles.push(roleList[pi])
    }
  }

  if (polarity === "negative") {
    if (verb && verb.modal) {
      middle = "wouldn't like";
    } else if (tenseId === "present_simple") {
      middle = (isThirdSingular(subject) ? "doesn't" : "don't") + " " + verb.base;
    } else if (tenseId === "present_continuous") {
      middle = subject.bePresent + " not " + ingForm(verb);
    } else if (tenseId === "simple_past") {
      middle = "didn't " + verb.base;
    } else if (tenseId === "past_continuous") {
      middle = (subject.plural || subject.person === 2 ? "were" : "was") + " not " + ingForm(verb);
    } else if (tenseId === "present_perfect") {
      middle = (isThirdSingular(subject) ? "hasn't" : "haven't") + " " + participleForm(verb);
    } else if (tenseId === "present_perfect_continuous") {
      middle = (isThirdSingular(subject) ? "hasn't" : "haven't") + " been " + ingForm(verb);
    } else if (tenseId === "past_perfect") {
      middle = "hadn't " + participleForm(verb);
    } else if (tenseId === "past_perfect_continuous") {
      middle = "hadn't been " + ingForm(verb);
    } else {
      middle = middle.replace("will", "won't");
    }
    var negMid = midPieces(middle, midTime);
    middle = negMid.parts.join(' ');
    text = subject.text + " " + withComplement(middle + infSuffix) + tailText + ".";
    pushPart(subject.text, 'subject')
    pushParts(negMid.parts, negMid.roles)
    pushParts(infPieces, infRoles)
    if (complement) pushPart(complement, complementRole)
    pushParts(tailParts, tailRoles)
  } else if (polarity === "question") {
    let qSubject = subject.text != 'I' ? subject.text.toLowerCase() : 'I';
    if (verb && verb.modal) {
      text = "Would " + qSubject + (midTime ? " " + midTime : "") + " like" + infSuffix + (complement ? " " + complement : "") + tailText + "?";
      pushPart("Would", 'auxiliary')
      pushPart(qSubject, 'subject')
      if (midTime) pushPart(midTime, 'time expression')
      pushPart("like", 'verb')
      pushParts(infPieces, infRoles)
      if (complement) pushPart(complement, complementRole)
      pushParts(tailParts, tailRoles)
    } else if (tenseId === "present_simple") {
      text = (isThirdSingular(subject) ? "Does" : "Do") + " " + qSubject + (midTime ? " " + midTime : "") + " " + verb.base + infSuffix + (complement ? " " + complement : "") + tailText + "?";
      pushPart(isThirdSingular(subject) ? "Does" : "Do", 'auxiliary')
      pushPart(qSubject, 'subject')
      if (midTime) pushPart(midTime, 'time expression')
      pushPart(verb.base, 'verb')
      pushParts(infPieces, infRoles)
      if (complement) pushPart(complement, complementRole)
      pushParts(tailParts, tailRoles)
    } else if (tenseId === "simple_past") {
      text = "Did " + qSubject + (midTime ? " " + midTime : "") + " " + verb.base + infSuffix + (complement ? " " + complement : "") + tailText + "?";
      pushPart("Did", 'auxiliary')
      pushPart(qSubject, 'subject')
      if (midTime) pushPart(midTime, 'time expression')
      pushPart(verb.base, 'verb')
      pushParts(infPieces, infRoles)
      if (complement) pushPart(complement, complementRole)
      pushParts(tailParts, tailRoles)
    } else {
      // Invert the first auxiliary of the verb phrase for every other tense.
      var qWords = middle.split(" ");
      var qAux = qWords[0];
      var qRest = qWords.slice(1).join(" ");
      var qAuxCap = qAux.charAt(0).toUpperCase() + qAux.slice(1);
      text = qAuxCap + " " + qSubject + (midTime ? " " + midTime : "") + (qRest ? " " + qRest : "") + infSuffix + (complement ? " " + complement : "") + tailText + "?";
      pushPart(qAuxCap, 'auxiliary')
      pushPart(qSubject, 'subject')
      if (midTime) pushPart(midTime, 'time expression')
      if (qRest) pushPart(qRest, 'verb')
      if (infPieces.length) pushParts(infPieces, infRoles)
      if (complement) pushPart(complement, complementRole)
      pushParts(tailParts, tailRoles)
    }
    middle = parts.join(" ");
  } else if (polarity === "question_negative") {
    let qSubject = subject.text != 'I' ? subject.text.toLowerCase() : 'I';
    if (verb && verb.modal) {
      text = "Wouldn't " + qSubject + (midTime ? " " + midTime : "") + " like" + infSuffix + (complement ? " " + complement : "") + tailText + "?";
      pushPart("Wouldn't", 'auxiliary')
      pushPart(qSubject, 'subject')
      if (midTime) pushPart(midTime, 'time expression')
      pushPart("like", 'verb')
      pushParts(infPieces, infRoles)
      if (complement) pushPart(complement, complementRole)
      pushParts(tailParts, tailRoles)
    } else if (tenseId === "present_simple") {
      text = (isThirdSingular(subject) ? "Doesn't" : "Don't") + " " + qSubject + (midTime ? " " + midTime : "") + " " + verb.base + infSuffix + (complement ? " " + complement : "") + tailText + "?";
      pushPart(isThirdSingular(subject) ? "Doesn't" : "Don't", 'auxiliary')
      pushPart(qSubject, 'subject')
      if (midTime) pushPart(midTime, 'time expression')
      pushPart(verb.base, 'verb')
      pushParts(infPieces, infRoles)
      if (complement) pushPart(complement, complementRole)
      pushParts(tailParts, tailRoles)
    } else if (tenseId === "simple_past") {
      text = "Didn't " + qSubject + (midTime ? " " + midTime : "") + " " + verb.base + infSuffix + (complement ? " " + complement : "") + tailText + "?";
      pushPart("Didn't", 'auxiliary')
      pushPart(qSubject, 'subject')
      if (midTime) pushPart(midTime, 'time expression')
      pushPart(verb.base, 'verb')
      pushParts(infPieces, infRoles)
      if (complement) pushPart(complement, complementRole)
      pushParts(tailParts, tailRoles)
    } else {
      var nWords = middle.split(" ");
      var nAux = nWords[0];
      var nRest = nWords.slice(1).join(" ");
      var nNeg = negateAux(nAux);
      var nNegCap = nNeg.charAt(0).toUpperCase() + nNeg.slice(1);
      var nSubject = subject.text != 'I' ? subject.text.toLowerCase() : 'I';
      text = nNegCap + " " + nSubject + (midTime ? " " + midTime : "") + (nRest ? " " + nRest : "") + infSuffix + (complement ? " " + complement : "") + tailText + "?";
      pushPart(nNegCap, 'auxiliary')
      pushPart(nSubject, 'subject')
      if (midTime) pushPart(midTime, 'time expression')
      if (nRest) pushPart(nRest, 'verb')
      if (infPieces.length) pushParts(infPieces, infRoles)
      if (complement) pushPart(complement, complementRole)
      pushParts(tailParts, tailRoles)
    }
    middle = parts.join(" ");
  } else {
    var posMid = midPieces(middle, midTime);
    middle = posMid.parts.join(' ');
    text = subject.text + " " + withComplement(middle + infSuffix) + tailText + ".";
    pushPart(subject.text, 'subject')
    pushParts(posMid.parts, posMid.roles)
    pushParts(infPieces, infRoles)
    if (complement) pushPart(complement, complementRole)
    pushParts(tailParts, tailRoles)
  }

  return {
    middle: middle,
    complement: complement,
    parts: parts.length ? parts : [subject.text, middle].concat(tailParts),
    roles: roles.length ? roles : (function () {
      var fallbackRoles = ['subject', 'verb']
      for (var fr = 0; fr < tailParts.length; fr++) {
        fallbackRoles.push(tailRoles[fr] || 'time expression')
      }
      return fallbackRoles
    }()),
    text: text || (subject.text + " " + middle + tailText + "."),
  };
}

function clean(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/, '')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
}

function expandContractions(text) {
  var replacements = [
    ["i'm", 'i am'],
    ["we're", 'we are'],
    ["you're", 'you are'],
    ["they're", 'they are'],
    ["i'll", 'i will'],
    ["we'll", 'we will'],
    ["you'll", 'you will'],
    ["they'll", 'they will'],
    ["he'll", 'he will'],
    ["she'll", 'she will'],
    ["it'll", 'it will'],
    ["we've", 'we have'],
    ["you've", 'you have'],
    ["they've", 'they have'],
    ["i've", 'i have'],
    ["won't", 'will not'],
    ["can't", 'can not'],
    ["couldn't", 'could not'],
    ["shouldn't", 'should not'],
    ["mustn't", 'must not'],
    ["doesn't", 'does not'],
    ["didn't", 'did not'],
    ["isn't", 'is not'],
    ["aren't", 'are not'],
    ["wasn't", 'was not'],
    ["weren't", 'were not'],
    ["haven't", 'have not'],
    ["hasn't", 'has not'],
  ]

  var result = text
  for (var i = 0; i < replacements.length; i++) {
    result = result.split(replacements[i][0]).join(replacements[i][1])
  }
  return result
}

function canonicalVariants(value) {
  var base = expandContractions(clean(value))
  var variants = [base]
  var shortForms = ["he's", "she's", "it's", "that's"]

  for (var i = 0; i < shortForms.length; i++) {
    if (base.indexOf(shortForms[i]) !== -1) {
      var withIs = base.split(shortForms[i]).join(shortForms[i].slice(0, -2) + ' is')
      var withHas = base.split(shortForms[i]).join(shortForms[i].slice(0, -2) + ' has')
      variants.push(expandContractions(withIs))
      variants.push(expandContractions(withHas))
    }
  }

  return variants
}

function firstDifference(expected, typed) {
  var left = clean(expected).split(' ')
  var right = clean(typed).split(' ')

  for (var i = 0; i < left.length; i++) {
    if (left[i] !== right[i]) {
      return {
        position: i + 1,
        expected: left[i],
        typed: right[i] || '(missing)',
      }
    }
  }

  if (right.length > left.length) {
    return { position: left.length + 1, expected: '(end)', typed: right[left.length] }
  }

  return null
}

export function evaluateSentence(tenseId, subject, verb, time, userSentence, polarity, complement, timeText, infinitiveVerb, duration) {
  polarity = polarity || "affirmative"
  var tense = getTense(tenseId) || tenses[0]
  var durationObj = duration ? getDurationByText(duration) : null
  var durationCategoryId = durationObj && (durationObj.categoryId || durationObj.category)
  var orderMode = resolveDurationOrder(time, tenseId, durationObj ? durationObj.id : null, durationCategoryId, duration)
  var built = buildSentence(tenseId, subject, verb, time, polarity, complement, timeText, infinitiveVerb, duration)
  var expected = built.text
  var expectedCanonical = clean(expected)
  var typedCanonical = canonicalVariants(userSentence)
  var grammatical = typedCanonical.indexOf(expectedCanonical) !== -1

  if (!grammatical && orderMode === 'either' && duration) {
    var altOrders = ['time_duration', 'duration_time']
    for (var ao = 0; ao < altOrders.length; ao++) {
      var altBuilt = buildSentence(tenseId, subject, verb, time, polarity, complement, timeText, infinitiveVerb, duration, altOrders[ao])
      var altCanonical = clean(altBuilt.text)
      if (typedCanonical.indexOf(altCanonical) !== -1) {
        built = altBuilt
        expected = altBuilt.text
        expectedCanonical = altCanonical
        grammatical = true
        break
      }
    }
  }

  var natural = true
  var naturalMessage = 'This combination sounds natural in English.'
  if (time) {
    var isallowedTenses = (time.allowedTenses || []).indexOf(tenseId) !== -1
    if (!isallowedTenses) {
      natural = false
      naturalMessage = 'This is understandable, but not the most natural pairing. ' + (time.note || '')
    }
    // Allowed combination check: verb must be in time's allowedVerbs (if any)
    // and not in excludedVerbs for this tense.
    var timeRuleVerb = infinitiveVerb || verb
    var allowedList = null
    if (time.allowedVerbs) {
      var g = time.allowedVerbs.global
      var t = time.allowedVerbs[tenseId]
      if (Array.isArray(g) || Array.isArray(t)) {
        var merged = []
        if (Array.isArray(g)) merged = merged.concat(g)
        if (Array.isArray(t)) merged = merged.concat(t)
        var seen = {}
        allowedList = []
        for (var i = 0; i < merged.length; i++) {
          if (!seen[merged[i]]) { seen[merged[i]] = true; allowedList.push(merged[i]) }
        }
      }
    }
    var excluded = time.excludedVerbs ? time.excludedVerbs[tenseId] : null
    var verbAllowed = true
    if (Array.isArray(allowedList) && allowedList.length && allowedList.indexOf(timeRuleVerb.id) === -1) verbAllowed = false
    if (Array.isArray(excluded) && excluded.length && excluded.indexOf(timeRuleVerb.id) !== -1) verbAllowed = false
    if (!verbAllowed) {
      natural = false
      naturalMessage = 'This verb is not allowed with this time expression. Allowed verbs: ' + (Array.isArray(allowedList) && allowedList.length ? allowedList.join(', ') : 'see time expression rules') + '. ' + (time.note || '')
    }
  } else {
    natural = true
    naturalMessage = 'No time expression selected.'
  }

  // Duration naturalness: verb-level exclusion is the first block.
  if (durationObj) {
    var durationVerb = infinitiveVerb || verb
    if (durationVerb && durationVerb.excludeDuration === true) {
      natural = false
      naturalMessage = 'This verb does not allow a duration.'
    }
  }

  // Duration naturalness: the selected tense must be in the duration's
  // allowedTenses list for the combination to sound natural.
  if (durationObj && Array.isArray(durationObj.allowedTenses) && durationObj.allowedTenses.length) {
    if (durationObj.allowedTenses.indexOf(tenseId) === -1) {
      natural = false
      naturalMessage = 'This is understandable, but not the most natural pairing. ' + (durationObj.note || '')
    }
  }

  // Duration naturalness: some tense+duration pairs need a time reference.
  if (durationObj && !isDurationTimeReferenceSatisfied(durationObj, tenseId, time ? time.id : null)) {
    natural = false
    naturalMessage = 'This duration requires a time reference in this tense.'
  }

  if (durationObj && time) {
    var durationRuleVerb = infinitiveVerb || verb
    if (!isDurationCompatibleWithTime(time, tenseId, durationObj.id, durationObj.categoryId || durationObj.category || null, durationRuleVerb ? durationRuleVerb.id : null)) {
      natural = false
      naturalMessage = 'This duration is not compatible with this time expression.'
    }
  }

  var formForPolarity = (tense.form && tense.form[polarity]) ? tense.form[polarity] : (tense.form && tense.form.affirmative ? tense.form.affirmative : tense.form)
  var grammarMessage = grammatical
    ? 'The structure matches ' + tense.title + '.'
    : 'Check the structure. Pattern: ' + formForPolarity + '.'

  var difference = grammatical ? null : firstDifference(expected, userSentence)
  if (difference) {
    grammarMessage += ' Word ' + difference.position + ': expected “' + difference.expected +
      '”, found “' + difference.typed + '”.'
  }

  if (!grammatical) {
    naturalMessage = 'Fix the grammar first, then judge naturalness. Intended combination: ' + naturalMessage
  }

  return {
    grammatical: grammatical,
    natural: grammatical && natural,
    combinationNatural: natural,
    expected: expected,
    parts: built.parts,
    tense: tense,
    grammarMessage: grammarMessage,
    naturalMessage: naturalMessage,
    notes: tense.notes,
    aiPrompt: buildAiPrompt(tense, built, userSentence, grammatical, natural, naturalMessage, polarity),
  }
}

function buildAiPrompt(tense, built, userSentence, grammatical, natural, naturalMessage, polarity) {
  polarity = polarity || 'affirmative'
  var formForPolarity = (tense.form && tense.form[polarity]) ? tense.form[polarity] : (tense.form && tense.form.affirmative ? tense.form.affirmative : tense.form)
  return [
    'You are a careful English tutor.',
    '',
    'Target tense: ' + tense.title + '.',
    'Rule: ' + formForPolarity + '.',
    'Use: ' + tense.use + '.',
    'Intended combination: ' + built.text + '.',
    'My sentence: "' + String(userSentence || '').trim() + '".',
    'Offline grammar check: ' + (grammatical ? 'correct' : 'needs review') + '.',
    'Offline naturalness check: ' + (natural ? 'natural' : 'possibly unnatural') + '. ' + naturalMessage,
    '',
    'Step 1: Judge only grammatical correctness against the rule.',
    'Step 2: Judge separately whether it sounds natural to a native speaker.',
    'Step 3: If it is grammatically correct but unnatural, give a more natural alternative and explain the difference briefly.',
    'Reply in English.',
  ].join('\n')
}

export function randomCombination(tenseId, selectedVerbLevels) {
  var tense = getTense(tenseId) || tenses[0]
  var allowedTensesTimes = timeExpressions.filter(function (item) {
    return item.allowedTenses.indexOf(tense.id) !== -1
  })
  var usableTimes = timeExpressions.filter(function (item) {
    return (item.allowedTenses || []).indexOf(tense.id) !== -1
  })
  var times = allowedTensesTimes.length ? allowedTensesTimes : (usableTimes.length ? usableTimes : timeExpressions)
  var verbsWithoutRead = verbs.filter(function (item) {
    return item.id !== 'read' && isVerbLevelAllowed(item, selectedVerbLevels)
  })
  if (!verbsWithoutRead.length) {
    verbsWithoutRead = verbs.filter(function (item) { return item.id !== 'read' })
  }

  var complementPool = complements.filter(function (item) { return item.id !== 'none' })
  function randomComplementId(subjectId, verbId) {
    var pool = complementPool.filter(function (item) {
      if (!isComplementCompatibleWithSubject(item, subjectId)) return false
      if (verbId && Array.isArray(item.verbs) && item.verbs.length && item.verbs.indexOf(verbId) === -1) return false
      return true
    })
    if (!pool.length) return 'none'
    var category = pool[Math.floor(Math.random() * pool.length)]
    if (Array.isArray(category.value) && category.value.length) {
      var value = category.value[Math.floor(Math.random() * category.value.length)]
      if (category.applyArticle || category.applyPlural) {
        var options = []
        if (category.applyArticle) options.push(articleFor(value))
        if (category.applyPlural) options.push('')
        if (options.length) {
          var pick = options[Math.floor(Math.random() * options.length)]
          return complementValueId(category.id, value) + '__' + (pick ? pick : 'plural')
        }
      }
      var articleOptions = Array.isArray(category.articles) ? category.articles.slice() : []
      if (category.possessive) articleOptions.push('possessive')
      if (articleOptions.length) {
        var art = articleOptions[Math.floor(Math.random() * articleOptions.length)]
        var baseId = category.value.length === 1 ? category.id : complementValueId(category.id, value)
        return baseId + '__' + (art ? art : 'plural')
      }
      return complementValueId(category.id, value)
    }
    return category.id
  }
  var chosenTime = Math.random() < 0.3 ? null : times[Math.floor(Math.random() * times.length)]
  var chosenTimeText = chosenTime ? (Array.isArray(chosenTime.text) ? chosenTime.text[Math.floor(Math.random() * chosenTime.text.length)] : chosenTime.text) : ''
  var chosenSubject = subjects[Math.floor(Math.random() * subjects.length)]
  var compatibleVerbs = verbsWithoutRead.filter(function (item) { return isVerbCompatibleWithSubject(item, chosenSubject.id) })
  if (!compatibleVerbs.length) compatibleVerbs = verbsWithoutRead
  var chosenVerb = compatibleVerbs[Math.floor(Math.random() * compatibleVerbs.length)]
  var chosenInfinitive = null
  if (chosenVerb.takesInfinitive) {
    var excludedInfinitives = (chosenVerb && chosenVerb.infinitiveExcluded) || []
    var ivPool = verbs.filter(function (item) {
      return !item.noInfinitive && excludedInfinitives.indexOf(item.id) === -1 && item.id !== 'read' && isVerbCompatibleWithSubject(item, chosenSubject.id) && isVerbLevelAllowed(item, selectedVerbLevels)
    })
    if (!ivPool.length) ivPool = verbs.filter(function (item) {
      return !item.noInfinitive && excludedInfinitives.indexOf(item.id) === -1 && item.id !== 'read' && isVerbCompatibleWithSubject(item, chosenSubject.id)
    })
    if (!ivPool.length) ivPool = verbs.filter(function (item) {
      return !item.noInfinitive && excludedInfinitives.indexOf(item.id) === -1 && item.id !== 'read'
    })
    chosenInfinitive = ivPool[Math.floor(Math.random() * ivPool.length)].id
  }
  return {
    subjectId: chosenSubject.id,
    verbId: chosenVerb.id,
    timeId: chosenTime ? chosenTime.id : null,
    timeText: chosenTimeText,
    complementId: Math.random() < 0.7 ? randomComplementId(chosenSubject.id, chosenInfinitive || chosenVerb.id) : 'none',
    infinitiveVerbId: chosenInfinitive,
  }
}

export { timeExpressionCategories }
