export var complement = {
  id: "relationships_have",
  label: "Relationships (Have)",
  value: [
    "brother",
    "sister",
  ],
  countable: true,
  applyArticle: true,
  applyPlural: true,
  possessive: false,
  verbs: ["have"],
  sense: "possession",
  verbRules: {
    have: {
      duration: {
        blockCategories: ["daily_duration_short", "daily_duration_medium", "daily_duration_long", "general_duration_short", "general_duration_long", "month_duration_long", "past_duration", "specific_time_of_day", "occurrence_frequency"],
      },
      timeExpression: true,
    },
  },
  context: "relationship",
  note: "Family relationships expressed with 'have a brother/sister' (not possessive).",
};
