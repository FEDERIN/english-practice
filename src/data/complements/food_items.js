import { timeExpressionIdsForBlockedDayparts } from "../timeExpressionDayparts.js";

export var complement = {
  id: "food_items",
  label: "Food Items",
  value: ["meal"],
  countable: true,
  applyArticle: true,
  applyPlural: true,
  plural_subjects: true,
  verbs: ["eat", "make", "prepare", "cook", "have", "skip"],
  verbRules: {
    have: {
      duration: { allowCategories: [] },
    },
  },
  valueRules: {
    timeExpression: {
      meal: {
        blockCategories: [
          "yearly_frequency",
          "daily_frequency",
          "time_of_day_habitual",
          "time_of_day",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "weekly_daypart_once",
        ],
        blockIds: ["on_thanksgiving_every_year", "at_christmas_every_year"],
      },
    },
    duration: {
      meal: {
        allowCategories: ["daily_duration_short", "daily_duration_medium"],
        blockIds: [
          "for_a_few_minutes",
          "for_15_minutes",
          "for_four_hours",
          "for_three_hours",
          "for_two_hours",
        ],
      },
    },
  },
  context: "food",
  sense: "activity",
  note: "Countable food-related nouns require an appropriate determiner in singular form. Plural forms do not require an article.",
};
