export function getExpressionRules(time) {
  if (!time || !time.expressionRules) return null
  return time.expressionRules
}

function ruleAppliesToVerb(ruleBlock, verbId) {
  if (!ruleBlock) return false
  if (!verbId) return true
  var scope = ruleBlock.appliesTo
  var notVerbs = scope && Array.isArray(scope.notVerbs) ? scope.notVerbs : null
  var onlyVerbs = scope && Array.isArray(scope.verbs) ? scope.verbs : null
  if (notVerbs && notVerbs.indexOf(verbId) !== -1) return false
  if (onlyVerbs && onlyVerbs.length && onlyVerbs.indexOf(verbId) === -1) return false
  return true
}

function requiresComplementApplies(ruleBlock, verbId) {
  var rc = ruleBlock && ruleBlock.complement && ruleBlock.complement.required
  if (!rc || typeof rc !== 'object') return false
  if (rc.all === true) return ruleAppliesToVerb(ruleBlock, verbId)
  var onlyVerbs = Array.isArray(rc.verbs) ? rc.verbs : null
  var notVerbs = Array.isArray(rc.notVerbs) ? rc.notVerbs : null
  if (onlyVerbs) return onlyVerbs.indexOf(verbId) !== -1
  if (notVerbs) return notVerbs.indexOf(verbId) === -1
  return false
}

export function requiresComplementFor(time, tenseId, verbId) {
  var rules = getExpressionRules(time)
  if (!rules) return false
  if (rules.global && requiresComplementApplies(rules.global, verbId)) return true
  if (rules[tenseId] && requiresComplementApplies(rules[tenseId], verbId)) return true
  return false
}

export function isTimeCompatibleWithPolarity(time, tenseId, polarity) {
  var rules = getExpressionRules(time)
  if (!rules || !polarity) return true
  function allowedBy(block) {
    if (!block || !block.polarity) return null
    if (!Array.isArray(block.polarity) || block.polarity.length === 0) return null
    return block.polarity.indexOf(polarity) !== -1
  }
  var tenseBlock = tenseId ? rules[tenseId] : null
  var tenseAllowed = allowedBy(tenseBlock)
  if (tenseAllowed !== null) return tenseAllowed
  var globalAllowed = allowedBy(rules.global)
  if (globalAllowed !== null) return globalAllowed
  return true
}

function isDurationBlockedByRule(rulesBlock, durationId, durationCategoryId, verbId) {
  if (!rulesBlock) return false
  if (!ruleAppliesToVerb(rulesBlock, verbId)) return false
  var hasSpecificDuration = !!(durationId && durationId !== 'none')
  var durationRule = rulesBlock.duration
  if (!durationRule) return false

  var compatible = durationRule.compatible
  if (compatible === false) {
    return hasSpecificDuration || durationId === undefined || durationId === null
  }

  if (compatible && typeof compatible === 'object') {
    var hasIdsVerb = compatible.idsVerb && verbId && Object.prototype.hasOwnProperty.call(compatible.idsVerb, verbId)
    if (hasIdsVerb) {
      var allowedIds = compatible.idsVerb[verbId]
      if (Array.isArray(allowedIds)) {
        if (allowedIds.length === 0) {
          return hasSpecificDuration || durationId === undefined || durationId === null
        }
        if (hasSpecificDuration) {
          if (allowedIds.indexOf(durationId) === -1) return true
        }
      }
    } else {
      var allowedCategories = null
      if (compatible.categoriesVerb && verbId && Object.prototype.hasOwnProperty.call(compatible.categoriesVerb, verbId)) {
        allowedCategories = compatible.categoriesVerb[verbId]
      } else if (Array.isArray(compatible.categories)) {
        allowedCategories = compatible.categories
      }
      if (Array.isArray(allowedCategories)) {
        if (allowedCategories.length === 0) {
          return hasSpecificDuration || durationId === undefined || durationId === null
        }
        if (durationCategoryId && hasSpecificDuration) {
          if (allowedCategories.indexOf(durationCategoryId) === -1) return true
        }
      }
    }
  }

  if (Array.isArray(durationRule.excludeIds) && durationId && hasSpecificDuration) {
    if (durationRule.excludeIds.indexOf(durationId) !== -1) return true
  }

  return false
}

export function isDurationCompatibleWithTime(time, tenseId, durationId, durationCategoryId, verbId) {
  var rules = getExpressionRules(time)
  if (!rules) return true
  if (isDurationBlockedByRule(rules.global, durationId, durationCategoryId, verbId)) return false
  if (isDurationBlockedByRule(rules[tenseId], durationId, durationCategoryId, verbId)) return false
  return true
}

export function applyExpressionRules(combination, tenseId, time, durationId, complementId, availableComplements, previousComplementId, durationCategoryId, verbId) {
  var rules = getExpressionRules(time)
  if (!rules) return combination

  var next = Object.assign({}, combination)

  function pickRequiredComplement() {
    if (Array.isArray(availableComplements)) {
      if (previousComplementId && previousComplementId !== 'none') {
        for (var p = 0; p < availableComplements.length; p++) {
          if (availableComplements[p] && availableComplements[p].id === previousComplementId) return previousComplementId
        }
      }
      for (var i = 0; i < availableComplements.length; i++) {
        if (availableComplements[i] && availableComplements[i].id !== 'none') return availableComplements[i].id
      }
    }
    return 'none'
  }

  // Global rules
  if (rules.global && ruleAppliesToVerb(rules.global, verbId)) {
    var globalRules = rules.global
    if (isDurationBlockedByRule(globalRules, durationId, durationCategoryId, verbId)) {
      next.durationId = 'none'
    }
  }
  if (rules.global && requiresComplementApplies(rules.global, verbId) && (!complementId || complementId === 'none')) {
    next.complementId = pickRequiredComplement()
  }

  // Tense-specific rules
  if (rules[tenseId] && ruleAppliesToVerb(rules[tenseId], verbId)) {
    var tenseRules = rules[tenseId]
    if (isDurationBlockedByRule(tenseRules, durationId, durationCategoryId, verbId)) {
      next.durationId = 'none'
    }
  }
  if (rules[tenseId] && requiresComplementApplies(rules[tenseId], verbId) && (!complementId || complementId === 'none')) {
    next.complementId = pickRequiredComplement()
  }

  return next
}

export function applyDurationRules(combination, tenseId, time, durationId, durationCategoryId, verbId) {
  // When a duration is selected, check if current time is compatible
  if (durationId && durationId !== 'none' && time) {
    if (!isDurationCompatibleWithTime(time, tenseId, durationId, durationCategoryId, verbId)) {
      // Duration incompatible with this time expression: clear time
      var next = Object.assign({}, combination)
      next.timeId = null
      next.timeText = ''
      return next
    }
  }
  return combination
}

export function durationRequiresTimeReference(duration, tenseId) {
  if (!duration || !duration.requiresTimeReference) return false
  var req = duration.requiresTimeReference
  if (req === true) return true
  if (req.global === true) return true
  return !!req[tenseId]
}

export function isDurationTimeReferenceSatisfied(duration, tenseId, timeId) {
  if (!durationRequiresTimeReference(duration, tenseId)) return true
  return !!(timeId && timeId !== 'none')
}

function timeAllowsVerbForTense(time, tenseId, verbId) {
  if (!time || !verbId) return true
  if (time.allowedVerbs) {
    var g = time.allowedVerbs.global
    var tv = time.allowedVerbs[tenseId]
    if (Array.isArray(g) || Array.isArray(tv)) {
      var merged = []
      if (Array.isArray(g)) merged = merged.concat(g)
      if (Array.isArray(tv)) merged = merged.concat(tv)
      var seen = {}
      var allowed = []
      for (var i = 0; i < merged.length; i++) {
        if (!seen[merged[i]]) { seen[merged[i]] = true; allowed.push(merged[i]) }
      }
      if (allowed.length && allowed.indexOf(verbId) === -1) return false
    }
  }
  var excluded = time.excludedVerbs ? time.excludedVerbs[tenseId] : null
  if (Array.isArray(excluded) && excluded.length && excluded.indexOf(verbId) !== -1) return false
  return true
}

export function pickTimeForDurationRequirement(availableTimes, allTimesForTense, tenseId, durationId, durationCategoryId, verbId, complement, polarity) {
  function isOk(t) {
    if (!t) return false
    if (tenseId && Array.isArray(t.allowedTenses) && t.allowedTenses.indexOf(tenseId) === -1) return false
    if (verbId && !timeAllowsVerbForTense(t, tenseId, verbId)) return false
    if (complement && !isTimeCompatibleWithComplement(complement, t)) return false
    if (complement && isTimeBlockedByVerbComplementRule(complement, verbId, t)) return false
    if (complement && isTimeBlockedByValueComplementRule(complement, t)) return false
    if (!isDurationCompatibleWithTime(t, tenseId, durationId, durationCategoryId, verbId)) return false
    if (polarity && !isTimeCompatibleWithPolarity(t, tenseId, polarity)) return false
    return true
  }
  var available = availableTimes || []
  for (var i = 0; i < available.length; i++) {
    if (isOk(available[i])) return available[i]
  }
  var all = allTimesForTense || []
  for (var j = 0; j < all.length; j++) {
    if (isOk(all[j])) return all[j]
  }
  return null
}

export function getVerbComplementRule(complement, verbId) {
  if (!complement || !verbId) return null
  var rules = complement.verbRules
  if (!rules || typeof rules !== 'object') return null
  var rule = rules[verbId]
  return rule && typeof rule === 'object' ? rule : null
}

function isBlockedByRule(rule, itemId, categoryId) {
  if (rule === true) return true
  if (!rule || rule === false) return false
  if (typeof rule !== 'object') return false
  if (Array.isArray(rule.blockIds) && itemId && rule.blockIds.indexOf(itemId) !== -1) return true
  if (Array.isArray(rule.allowIds)) {
    if (!itemId || rule.allowIds.indexOf(itemId) === -1) return true
    return false
  }
  if (Array.isArray(rule.allowCategories)) {
    if (!categoryId || rule.allowCategories.indexOf(categoryId) === -1) return true
    return false
  }
  if (Array.isArray(rule.blockCategories) && categoryId && rule.blockCategories.indexOf(categoryId) !== -1) return true
  return false
}

export function isTimeBlockedByVerbComplementRule(complement, verbId, time) {
  var rule = getVerbComplementRule(complement, verbId)
  if (!rule) return false
  return isBlockedByRule(rule.timeExpression, time ? time.id : null, time ? (time.categoryId || null) : null)
}

export function isDurationBlockedByVerbComplementRule(complement, verbId, duration) {
  var rule = getVerbComplementRule(complement, verbId)
  if (!rule) return false
  return isBlockedByRule(rule.duration, duration ? duration.id : null, duration ? (duration.categoryId || duration.category || null) : null)
}

export function getValueComplementRule(complement, scope) {
  if (!complement || !complement.valueRules) return null
  var rule = complement.valueRules[scope]
  return rule && typeof rule === 'object' ? rule : null
}

export function isTimeBlockedByValueComplementRule(complement, time) {
  var rule = getValueComplementRule(complement, 'timeExpression')
  if (!rule) return false
  return isBlockedByRule(rule, time ? time.id : null, time ? (time.categoryId || null) : null)
}

export function isDurationBlockedByValueComplementRule(complement, duration) {
  var rule = getValueComplementRule(complement, 'duration')
  if (!rule) return false
  return isBlockedByRule(rule, duration ? duration.id : null, duration ? (duration.categoryId || duration.category || null) : null)
}

function getComplementArticleRule(complement) {
  if (!complement) return null
  var rule = complement.noTimeWithArticles
  if (!rule) return null
  var art = complement.article || ''
  var isPluralVariant = art === '' && complement.id && String(complement.id).indexOf('__plural') !== -1
  if (Array.isArray(rule)) {
    for (var i = 0; i < rule.length; i++) {
      if (rule[i] === art || (rule[i] === 'plural' && isPluralVariant)) return true
    }
    return null
  }
  if (typeof rule !== 'object') return null
  var specific = rule[art]
  if (specific === undefined && isPluralVariant) specific = rule.plural
  return specific || null
}

export function isTimeCompatibleWithComplement(complement, time) {
  var specific = getComplementArticleRule(complement)
  if (!specific) return true
  if (specific === true) return false
  if (typeof specific !== 'object') return false

  var hasTimeRule = (Array.isArray(specific.timeExpressionIds) && specific.timeExpressionIds.length)
    || (Array.isArray(specific.timeCategoryIds) && specific.timeCategoryIds.length)
  if (!hasTimeRule) return true
  if (!time) return true
  if (Array.isArray(specific.timeExpressionIds) && specific.timeExpressionIds.length) {
    if (time.id && specific.timeExpressionIds.indexOf(time.id) !== -1) return false
  }
  if (Array.isArray(specific.timeCategoryIds) && specific.timeCategoryIds.length) {
    if (time.categoryId && specific.timeCategoryIds.indexOf(time.categoryId) !== -1) return false
  }
  return true
}

export function applyComplementTimeRules(combination, complement, time) {
  if (!combination) return combination
  if (isTimeCompatibleWithComplement(complement, time)) return combination
  if (!combination.timeId && !combination.timeText) return combination
  var next = Object.assign({}, combination)
  next.timeId = null
  next.timeText = ''
  return next
}

export function isDurationCompatibleWithComplement(complement, duration) {
  var specific = getComplementArticleRule(complement)
  if (!specific) return true
  // `true` is the legacy blanket "no time expressions" marker; it does not block durations.
  if (specific === true) return true
  if (typeof specific !== 'object') return false

  var blockAllDurations = specific.allDurations === true || specific.durationIds === true || specific.durationCategoryIds === true
  var hasDurationRule = blockAllDurations
    || (Array.isArray(specific.durationIds) && specific.durationIds.length)
    || (Array.isArray(specific.durationCategoryIds) && specific.durationCategoryIds.length)
  if (!hasDurationRule) return true
  if (blockAllDurations) return false
  if (!duration) return true
  if (Array.isArray(specific.durationIds) && specific.durationIds.length) {
    if (duration.id && specific.durationIds.indexOf(duration.id) !== -1) return false
  }
  if (Array.isArray(specific.durationCategoryIds) && specific.durationCategoryIds.length) {
    if (duration.categoryId && specific.durationCategoryIds.indexOf(duration.categoryId) !== -1) return false
  }
  return true
}

export function applyComplementDurationRules(combination, complement, duration) {
  if (!combination) return combination
  if (isDurationCompatibleWithComplement(complement, duration)) return combination
  if (!combination.durationId || combination.durationId === 'none') return combination
  var next = Object.assign({}, combination)
  next.durationId = 'none'
  return next
}
