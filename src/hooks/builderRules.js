export function getExpressionRules(time) {
  if (!time || !time.expressionRules) return null
  return time.expressionRules
}

export function requiresComplementFor(time, tenseId) {
  var rules = getExpressionRules(time)
  if (!rules) return false
  return !!((rules.global && rules.global.requiresComplement) || (rules[tenseId] && rules[tenseId].requiresComplement))
}

export function isDurationCompatibleWithTime(time, tenseId) {
  var rules = getExpressionRules(time)
  if (!rules) return true
  if (rules.global && rules.global.notCompatibleWithDuration) return false
  if (rules[tenseId] && rules[tenseId].notCompatibleWithDuration) return false
  return true
}

export function applyExpressionRules(combination, tenseId, time, durationId, complementId, availableComplements, previousComplementId) {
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
    if (globalRules.notCompatibleWithDuration && durationId && durationId !== 'none') {
      next.durationId = 'none'
    }
    if (globalRules.requiresComplement && (!complementId || complementId === 'none')) {
      next.complementId = pickRequiredComplement()
    }
  }

  // Tense-specific rules
  if (rules[tenseId]) {
    var tenseRules = rules[tenseId]
    if (tenseRules.notCompatibleWithDuration && durationId && durationId !== 'none') {
      next.durationId = 'none'
    }
    if (tenseRules.requiresComplement && (!complementId || complementId === 'none')) {
      next.complementId = pickRequiredComplement()
    }
  }

  return next
}

export function applyDurationRules(combination, tenseId, time, durationId) {
  // When a duration is selected, check if current time is compatible
  if (durationId && durationId !== 'none' && time) {
    var rules = getExpressionRules(time)
    if (rules && rules.global && rules.global.notCompatibleWithDuration) {
      // Duration incompatible with this time expression: clear time
      var next = Object.assign({}, combination)
      next.timeId = null
      next.timeText = ''
      return next
    }
  }
  return combination
}
