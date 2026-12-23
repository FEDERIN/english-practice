export var complement = {
  id: "bus",
  label: "Bus",
  value: ["bus"],
  countable: true,
  verbs: ["drive", "wash", "clean", "buy"],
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
  },
  context: "transportation",
  note: "Buses are vehicles that can be driven, washed, cleaned, and bought.",
};
