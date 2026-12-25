import { durationCategories } from '../durations.js'

export var complement = {
  id: "back_pain",
  label: "Back Pain",
  value: ["back pain"],
  countable: false,
  applyArticle: false,
  verbs: ["have"],
  sense: "health",
  valueRules: {
    duration: {
      back_pain: { blockCategories: durationCategories.map(function (c) { return c.id }) },
    },
  },
  context: "health",
  note: "Uncountable health condition used with 'have'.",
};
