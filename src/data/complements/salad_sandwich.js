import { durationCategories } from '../durations.js'

var NO_DURATION = { blockCategories: durationCategories.map(function (c) { return c.id }) }

export var complement = {
  id: "salad_sandwich",
  label: "Salads & Sandwiches",
  value: ["salad", "sandwich", "wrap", "fruit salad"],
  countable: true,
  applyArticle: true,
  applyPlural: true,
  plural_subjects: true,
  verbs: ["eat", "make", "prepare", "have", "skip", "love"],
  valueRules: {
    duration: {
      salad: NO_DURATION,
      sandwich: NO_DURATION,
      wrap: NO_DURATION,
      fruit_salad: NO_DURATION,
    },
  },
  context: "food",
  sense: "activity",
  note: "Cold/assembled foods that are made or prepared, not cooked.",
};
