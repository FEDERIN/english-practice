export var complement = {
  id: "car",
  label: "Car",
  value: ["car"],
  countable: true,
  verbs: ["fix", "wash", "clean", "drive", "buy"],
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
  context: "household",
  note: "Cars are vehicles that can be fixed, washed, cleaned, driven, and bought.",
};
