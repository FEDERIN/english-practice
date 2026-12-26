import { durationCategories } from '../durations.js'

export var complement = {
  id: "good_time",
  label: "Good Time",
  value: ["good time"],
  countable: true,
  applyArticle: true,
  verbs: ["have"],
  sense: "experience",
  valueRules: {
    duration: {
      good_time: { blockCategories: durationCategories.map(function (c) { return c.id }) },
    },
  },
  context: "experience",
  note: "Idiomatic expression; kept singular ('have a good time') even with plural subjects.",
};
