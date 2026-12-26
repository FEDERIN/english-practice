import { timeExpressionIdsForBlockedDayparts } from '../timeExpressionDayparts.js'

export var complement = {
  id: "snacks",
  label: "Snacks",
  value: ["snack", "midnight snack"],
  countable: true,
  applyArticle: true,
  applyPlural: true,
  plural_subjects: true,
  verbs: ["eat", "make", "prepare", "have", "skip", "love"],
  valueRules: {
    timeExpression: {
      snack: {
        blockCategories: ["special_occasions"],
      },
      midnight_snack: {
        blockIds: timeExpressionIdsForBlockedDayparts(["night"], ["twice_a_day", "at_night"]),
        blockCategories: ["special_occasions"],
      },
    },
    duration: {
      snack: { allowCategories: ["daily_duration_short"], blockIds: ["for_an_hour"] },
      midnight_snack: { allowCategories: ["daily_duration_short"], blockIds: ["for_an_hour"] },
    },
  },
  context: "food",
  sense: "activity",
  note: "Snack items made/prepared with make, not cooked.",
};
