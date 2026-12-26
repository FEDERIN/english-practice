export var complement = {
  id: "vegetables_uncountable",
  label: "Vegetables (uncountable)",
  value: ["spinach", "lettuce", "broccoli"],
  countable: false,
  applyArticle: false,
  applyPlural: false,
  verbs: ["eat", "make", "prepare", "cook", "have", "skip", "love"],
  valueRules: {
    timeExpression: {
      spinach: { blockCategories: ["special_occasions"], blockIds: ["every_month"] },
      lettuce: { blockCategories: ["special_occasions"], blockIds: ["every_month"] },
      broccoli: { blockCategories: ["special_occasions"], blockIds: ["every_month"] },
    },
    duration: {
      spinach: { allowCategories: ["daily_duration_short", "daily_duration_medium"] },
      lettuce: { allowCategories: ["daily_duration_short", "daily_duration_medium"] },
      broccoli: { allowCategories: ["daily_duration_short", "daily_duration_medium"] },
    },
  },
  context: "food",
  sense: "activity",
  note: "Uncountable vegetables; no article or plural.",
};
