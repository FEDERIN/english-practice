export var complement = {
  id: "possessions",
  label: "Possessions",
  value: [
    "computer",
    "smartphone",
    "dog",
    "cat",
  ],
  countable: true,
  applyArticle: true,
  applyPlural: true,
  possessive: true,
  verbs: ["have", "own"],
  sense: "possession",
  verbRules: {
    have: {
      duration: {
        blockCategories: ["daily_duration_short", "daily_duration_medium", "daily_duration_long", "general_duration_short", "general_duration_long", "month_duration_long", "past_duration", "specific_time_of_day", "occurrence_frequency"],
      },
      timeExpression: true,
    },
    own: {
      duration: {
        blockCategories: ["daily_duration_short", "daily_duration_medium", "daily_duration_long", "general_duration_short", "general_duration_long", "month_duration_long", "past_duration", "specific_time_of_day", "occurrence_frequency"],
      },
      timeExpression: true,
    },
  },
  context: "possession",
  note: "Possessions expressed with 'have' (no duration/frequency time expressions).",
};
