import { durationCategories } from '../durations.js'

var NO_DURATION = { blockCategories: durationCategories.map(function (c) { return c.id }) }

export var complement = {
  id: "health_conditions",
  label: "Health Conditions",
  value: [
    "headache",
    "stomachache",
    "cold",
    "fever",
    "toothache",
  ],
  countable: true,
  applyArticle: true,
  applyPlural: true,
  plural_subjects: true,
  verbs: ["have"],
  sense: "health",
  verbRules: {
    have: { timeExpression: true },
  },
  valueRules: {
    duration: {
      headache: NO_DURATION,
      stomachache: NO_DURATION,
      cold: NO_DURATION,
      fever: NO_DURATION,
      toothache: NO_DURATION,
    },
  },
  context: "health",
  note: "Common health conditions used with 'have'.",
};
