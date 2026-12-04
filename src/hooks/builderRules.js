export function getExpressionRules(time) {
  if (!time || !time.expressionRules) return null
  return time.expressionRules
}

export function requiresComplementFor(time, tenseId) {
  var rules = getExpressionRules(time)
  if (!rules) return false
  return !!((rules.global && rules.global.requiresComplement) || (rules[tenseId] && rules[tenseId].requiresComplement))
}

function isDurationBlockedByRule(rulesBlock, durationId, durationCategoryId) {
  if (!rulesBlock) return false
  var hasSpecificDuration = !!(durationId && durationId !== 'none')
  if (rulesBlock.notCompatibleWithDuration) {
    // Blanket rule: incompatible with any duration. If no specific duration
    // was provided, treat as blocked (general incompatibility question).
    return hasSpecificDuration || durationId === undefined || durationId === null
  }
  if (Array.isArray(rulesBlock.notCompatibleWithDurationCategories) && durationCategoryId && hasSpecificDuration) {
    return rulesBlock.notCompatibleWithDurationCategories.indexOf(durationCategoryId) !== -1
  }
  return false
}

export function isDurationCompatibleWithTime(time, tenseId, durationId, durationCategoryId) {
  var rules = getExpressionRules(time)
  if (!rules) return true
  if (isDurationBlockedByRule(rules.global, durationId, durationCategoryId)) return false
  if (isDurationBlockedByRule(rules[tenseId], durationId, durationCategoryId)) return false
  return true
}

export function applyExpressionRules(combination, tenseId, time, durationId, complementId, availableComplements, previousComplementId, durationCategoryId) {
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
  if (rules.global) {
    var globalRules = rules.global
    if (isDurationBlockedByRule(globalRules, durationId, durationCategoryId)) {
      next.durationId = 'none'
    }
    if (globalRules.requiresComplement && (!complementId || complementId === 'none')) {
      next.complementId = pickRequiredComplement()
    }
  }

  // Tense-specific rules
  if (rules[tenseId]) {
    var tenseRules = rules[tenseId]
    if (isDurationBlockedByRule(tenseRules, durationId, durationCategoryId)) {
      next.durationId = 'none'
    }
    if (tenseRules.requiresComplement && (!complementId || complementId === 'none')) {
      next.complementId = pickRequiredComplement()
    }
  }

  return next
}

export function applyDurationRules(combination, tenseId, time, durationId, durationCategoryId) {
  // When a duration is selected, check if current time is compatible
  if (durationId && durationId !== 'none' && time) {
    if (!isDurationCompatibleWithTime(time, tenseId, durationId, durationCategoryId)) {
      // Duration incompatible with this time expression: clear time
      var next = Object.assign({}, combination)
      next.timeId = null
      next.timeText = ''
      return next
    }
  }
  return combination
}
