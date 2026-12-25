export var complement = {
  id: "appetizers",
  label: "Appetizers",
  value: ["appetizers"],
  countable: false,
  applyArticle: false,
  verbs: ["cook", "make", "prepare", "eat", "have"],
  valueRules: {
    timeExpression: {
      appetizers: { blockIds: ["on_thanksgiving_every_year", "on_christmas_every_year"] },
    },
    duration: {
      appetizers: { allowCategories: ["daily_duration_short"], blockIds: ["for_an_hour"] },
    },
  },
  context: "food",
  sense: "activity",
  note: "Small dishes typically served before or around a meal at social occasions.",
};
