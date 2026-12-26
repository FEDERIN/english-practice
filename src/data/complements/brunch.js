import { timeExpressionIdsForBlockedDayparts } from '../timeExpressionDayparts.js'

export var complement = {
  id: "brunch",
  label: "Brunch",
  value: ["brunch"],
  countable: false,
  applyArticle: false,
  verbs: ["eat", "make", "prepare", "have", "skip"],
  sense: "activity",
  valueRules: {
    timeExpression: {
      brunch: {
        blockCategories: ["daily_frequency", "special_occasions"],
        blockIds: timeExpressionIdsForBlockedDayparts(["morning"], ["three_times_a_month", "twice_a_day"]),
      },
    },
    duration: {
      brunch: {
        allowCategories: ["daily_duration_short", "daily_duration_medium"],
        blockIds: ["for_15_minutes", "for_a_few_minutes", "for_three_hours", "for_four_hours", "for_two_hours"],
      },
    },
  },
  context: "meal",
  note: "Brunch is usually prepared or eaten, not cooked.",
};
