export var complement = {
  id: "van",
  label: "Van",
  value: ["van"],
  countable: true,
  verbs: ["drive", "wash", "clean", "buy"],
  possessiveVerbs: ["drive", "wash", "clean"],
  applyArticle: true,
  applyPlural: true,
  plural_subjects: true,
  possessive: true,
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
    buy: {
      timeExpression: true,
    },
  },
  context: "transportation",
  note: "Vans are vehicles that can be driven, washed, cleaned, and bought.",
};
