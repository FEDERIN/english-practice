export var complement = {
  id: "car",
  label: "Car",
  value: ["car"],
  countable: true,
  verbs: ["fix", "wash", "clean", "drive", "buy", "have"],
  possessiveVerbs: ["fix", "wash", "clean", "drive", "have"],
  applyArticle: true,
  applyPlural: true,
  plural_subjects: true,
  possessive: true,
  sense: "possession",
  verbRules: {
    drive: {
      timeExpression: {
        blockCategories: ["yearly_frequency"],
        blockIds: ["every_month"],
      },
      duration: {
        blockCategories: ["daily_duration_short"],
      },
    },
    have: {
      duration: {
        blockCategories: ["daily_duration_short", "daily_duration_medium", "daily_duration_long", "general_duration_short", "general_duration_long", "month_duration_long", "past_duration", "specific_time_of_day", "occurrence_frequency"],
      },
      timeExpression: true,
    },
    buy: {
      timeExpression: true,
      duration: {
        blockCategories: ["daily_duration_short", "daily_duration_medium", "daily_duration_long", "general_duration_short"],
      },
    },
  },
  context: "household",
  note: "Cars are vehicles that can be fixed, washed, cleaned, driven, and bought.",
};
