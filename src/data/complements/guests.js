export var complement = {
  id: "guests",
  label: "Guests",
  value: [
    "guests",
    "visitors",
  ],
  countable: false,
  applyArticle: false,
  verbs: ["have"],
  sense: "social_activity",
  valueRules: {
    timeExpression: {
      guests: { blockCategories: ["daily_frequency"] },
      visitors: { blockCategories: ["daily_frequency"] },
    },
    duration: {
      guests: { allowCategories: ["daily_duration_short", "daily_duration_medium"], blockIds: ["for_a_few_minutes", "for_15_minutes"] },
      visitors: { allowCategories: ["daily_duration_short", "daily_duration_medium"], blockIds: ["for_a_few_minutes", "for_15_minutes"] },
    },
  },
  context: "social",
  note: "Plural people complements used with 'have' (have guests/visitors).",
};
