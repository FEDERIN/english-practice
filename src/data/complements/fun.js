export var complement = {
  id: "fun",
  label: "Fun",
  value: ["fun"],
  countable: false,
  applyArticle: false,
  verbs: ["have"],
  sense: "experience",
  valueRules: {
    timeExpression: {
      fun: { blockIds: ["once_a_day"] },
    },
    duration: {
      fun: { allowCategories: ["daily_duration_short", "daily_duration_medium", "daily_duration_long"], blockIds: ["for_four_hours"] },
    },
  },
  context: "experience",
  note: "Uncountable experience expression used with 'have'.",
};
