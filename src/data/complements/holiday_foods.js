export var complement = {
  id: "holiday_foods",
  label: "Holiday Foods",
  value: ["turkey", "roast", "ham"],
  countable: true,
  applyArticle: false,
  applyPlural: false,
  plural_subjects: true,
  verbs: ["cook", "eat", "prepare", "make"],
  valueRules: {
    timeExpression: {
      turkey: { blockIds: ["on_new_year_s_eve_every_year"] },
      roast: { blockIds: ["at_christmas_every_year", "on_new_year_s_eve_every_year"] },
      ham: { blockIds: ["on_thanksgiving_every_year", "on_new_year_s_eve_every_year"] },
    },
    duration: {
      turkey: { allowCategories: [] },
      roast: { allowCategories: [] },
      ham: { allowCategories: [] },
    }
  },
  context: "food",
  sense: "activity",
  note: "Holiday dishes associated with specific annual occasions.",
};
