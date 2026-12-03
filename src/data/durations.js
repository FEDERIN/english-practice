export const durationCategories = [
  {
    id: "daily_duration",
    label: "Daily Duration",
    expressions: [
      "for several hours",
      "for six hours",
      "for seven hours",
      "for eight hours",
      "for nine hours",
      "for ten hours",
    ],
    preferred: ["present_simple", "present_perfect_continuous"],
    verbExamples: {
      global: ['sleep'],
      present_simple: ['study'],
    },
    excludedVerbs: {
      present_simple: ['meet'],
    },
    context: "daily_duration",
    note: "Used to express how long an action lasts within a single day or as a daily habit.",
  },
  {
    id: "daily_duration",
    label: "Daily Duration",
    expressions: [
      "for two hours",
      "for an hour",
      "for 30 minutes",
      "for 15 minutes",
      "for a few minutes",
    ],
    preferred: ["present_simple", "present_perfect_continuous"],
    verbExamples: {
      global: ['study'],
    },
    excludedVerbs: {
      present_simple: ['meet','sleep'],
      present_continuous: ['sleep'],
      simple_past: ['sleep'],
      past_continuous: ['sleep'],
      present_perfect: ['sleep'],
      present_perfect_continuous: ['sleep'],
      past_perfect: ['sleep'],
      past_perfect_continuous: ['sleep'],
      simple_future: ['sleep'],
      future_continuous: ['sleep'],
      future_perfect: ['sleep'],
      future_perfect_continuous: ['sleep'],
    },
    context: "daily_duration",
    note: "Used to express how long an action lasts within a single day or as a daily habit.",
  },
  {
    id: "general_duration",
    label: "General Duration",
    expressions: [
      "for two hours",
      "for three days",
      "for a week",
      "for several months",
      "for a long time",
    ],
    preferred: [
      "simple_past",
      "present_perfect",
      "present_perfect_continuous",
      "past_continuous",
    ],
    verbExamples: {
      present_simple: ['sleep'],
      present_continuous: ['sleep'],
      simple_past: ['sleep'],
      past_continuous: ['sleep'],
      present_perfect: ['sleep'],
      present_perfect_continuous: ['sleep'],
      past_perfect: ['sleep'],
      past_perfect_continuous: ['sleep'],
      simple_future: ['sleep'],
      future_continuous: ['sleep'],
      future_perfect: ['sleep'],
      future_perfect_continuous: ['sleep'],
    },
    excludedVerbs: {
      present_simple: ['meet'],
    },
    context: "time_duration",
    note: "Used to express how long an action or situation lasts. The tense depends on whether the period is habitual, completed or ongoing.",
  },
]

function slugify(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
}

export var durations = durationCategories.flatMap(function (cat) {
  return cat.expressions.map(function (expr) {
    return {
      id: slugify(expr),
      text: expr,
      preferred: cat.preferred || [],
      note: cat.note || '',
      context: cat.context || '',
      categoryId: cat.id,
      verbExamples: cat.verbExamples || {},
      excludedVerbs: cat.excludedVerbs || {},
    }
  })
})
