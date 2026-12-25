import { timeExpressionIdsForBlockedDayparts } from '../timeExpressionDayparts.js'

var MEAL_DAYPARTS = {
  breakfast: ["morning"],
  lunch: ["afternoon"],
  dinner: ["evening", "night"],
  brunch: ["morning"],
  supper: ["evening", "night"],
}

function buildTimeExpressionRules() {
  var out = {}
  var meals = Object.keys(MEAL_DAYPARTS)
  for (var m = 0; m < meals.length; m++) {
    var meal = meals[m]
    out[meal] = {
      blockCategories: meal === "brunch" ? ["daily_frequency", "special_occasions"] : (meal === "dinner" ? [] : ["special_occasions"]),
      blockIds: timeExpressionIdsForBlockedDayparts(MEAL_DAYPARTS[meal], ["three_times_a_month", "twice_a_day"]),
    }
  }
  return out
}

var STANDARD_MEAL_DURATION = {
  allowCategories: ["daily_duration_short", "daily_duration_medium"],
  blockIds: ["for_15_minutes", "for_a_few_minutes", "for_three_hours", "for_four_hours", "for_two_hours"],
}

var SHORT_MEAL_DURATION = {
  allowCategories: ["daily_duration_short"],
  blockIds: ["for_15_minutes", "for_a_few_minutes"],
}

function copyDurationRule(rule) {
  return {
    allowCategories: rule.allowCategories.slice(),
    blockIds: rule.blockIds.slice(),
  }
}

function buildDurationRules() {
  return {
    breakfast: copyDurationRule(STANDARD_MEAL_DURATION),
    lunch: copyDurationRule(STANDARD_MEAL_DURATION),
    dinner: copyDurationRule(STANDARD_MEAL_DURATION),
    brunch: copyDurationRule(STANDARD_MEAL_DURATION),
    supper: copyDurationRule(SHORT_MEAL_DURATION),
  }
}

export var complement = {
  id: "meal_occasions",
  label: "Meal Occasions",
  value: ["breakfast", "lunch", "dinner", "brunch", "supper"],
  countable: false,
  applyArticle: false,
  verbs: ["eat", "make", "prepare", "cook", "have", "skip"],
  verbRules: {
    have: {
      timeExpression: {
        blockCategories: ["yearly_frequency"],
        blockIds: ["every_month"],
      },
    },
    cook: {
      timeExpression: {
        blockCategories: ["yearly_frequency"],
        blockIds: ["every_month"],
      },
    },
    eat: {
      timeExpression: {
        blockCategories: ["yearly_frequency"],
        blockIds: ["every_month"],
      },
    },
    make: {
      timeExpression: {
        blockCategories: ["yearly_frequency"],
        blockIds: ["every_month"],
      },
    },
    prepare: {
      timeExpression: {
        blockCategories: ["yearly_frequency"],
        blockIds: ["every_month"],
      },
    },
    skip: {
      timeExpression: {
        blockCategories: ["yearly_frequency"],
        blockIds: ["every_month"],
      },
    },
  },
  valueRules: {
    timeExpression: buildTimeExpressionRules(),
    duration: buildDurationRules(),
  },
  sense: "activity",
  context: "meal",
  note: "Meal occasions generally do not require an article when referring to meals in general.",
};
