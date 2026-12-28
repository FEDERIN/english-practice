export const durationCategories = [
  {
    id: "daily_duration_long",
    label: "Daily Duration",
    expressions: [
      "for several hours",
      "for six hours",
      "for seven hours",
      "for eight hours",
      "for nine hours",
      "for ten hours",
    ],
    allowedTenses: [
      "present_simple",
      "present_perfect_continuous",
      "past_continuous",
      "past_perfect_continuous",
      "future_perfect_continuous",
      "simple_past"
    ],
    excludedVerbs: {
      present_simple: ["meet", "run", "fly", "teach"],
      present_perfect_continuous: ["study"],
    },
    requiresTimeReference: {
      present_simple: true,
    },
    context: "daily_duration",
    note: "Used to express how long an action lasts within a single day or as a daily habit.",
  },
  {
    id: "daily_duration_medium",
    label: "Daily Duration",
    expressions: [
      "for four hours",
      "for three hours",
      "for two hours",
    ],
    allowedTenses: [
      "present_simple",
      "present_perfect_continuous",
      "simple_past",
      "past_continuous",
      "past_perfect_continuous",
      "simple_future",
      "future_perfect_continuous",
      "future_perfect",
      "future_continuous",
    ],
    excludedVerbs: {
      present_simple: ["meet", "sleep", "fly", "teach"],
      present_continuous: ["sleep"],
      simple_past: ["sleep"],
      past_continuous: ["sleep"],
      present_perfect: ["sleep"],
      present_perfect_continuous: ["sleep"],
      past_perfect: ["sleep"],
      past_perfect_continuous: ["sleep"],
      simple_future: ["sleep"],
      future_continuous: ["sleep"],
      future_perfect: ["sleep"],
      future_perfect_continuous: ["sleep"],
    },
    requiresTimeReference: {
      present_simple: true,
    },
    context: "daily_duration",
    note: "Used to express how long an action lasts within a single day or as a daily habit.",
  },
  {
    id: "daily_duration_short",
    label: "Daily Duration",
    expressions: [
      "for an hour",
      "for 30 minutes",
      "for 15 minutes",
      "for a few minutes",
    ],
    allowedTenses: [
      "present_simple",
      "present_perfect_continuous",
      "simple_past",
      "past_continuous",
      "past_perfect_continuous",
      "simple_future",
      "future_perfect_continuous",
      "future_perfect",
      "future_continuous",
    ],
    excludedVerbs: {
      present_simple: ["meet", "sleep", "fly", "teach", "camp"],
      present_continuous: ["sleep", "camp"],
      simple_past: ["sleep", "camp"],
      past_continuous: ["sleep", "camp"],
      present_perfect: ["sleep", "camp"],
      present_perfect_continuous: ["sleep", "camp"],
      past_perfect: ["sleep", "camp"],
      past_perfect_continuous: ["sleep", "camp"],
      simple_future: ["sleep", "camp"],
      future_continuous: ["sleep", "camp"],
      future_perfect: ["sleep", "camp"],
      future_perfect_continuous: ["sleep", "camp"],
    },
    requiresTimeReference: {
      present_simple: true,
    },
    context: "daily_duration",
    note: "Used to express how long an action lasts within a single day or as a daily habit.",
  },
  {
    id: "general_duration_short",
    label: "General Duration Short",
    expressions: ["for three days", "for a week"],
    allowedTenses: [
      "present_simple",
      "simple_past",
      "past_continuous",
      "past_perfect",
      "past_perfect_continuous",
      "present_perfect",
      "present_perfect_continuous",
    ],
    excludedVerbs: {
      present_simple: ["sleep", "meet", "drive", "fly", "teach", "jump"],
      present_continuous: ["sleep", "meet", "jump"],
      simple_past: ["sleep", "meet", "jump"],
      past_continuous: ["sleep", "meet", "jump"],
      present_perfect: ["sleep", "meet", "jump"],
      present_perfect_continuous: ["sleep", "meet", "jump"],
      past_perfect: ["sleep", "meet", "jump"],
      past_perfect_continuous: ["sleep", "meet", "jump"],
      simple_future: ["sleep", "meet", "jump"],
      future_continuous: ["sleep", "meet", "jump"],
      future_perfect: ["sleep", "meet", "jump"],
      future_perfect_continuous: ["sleep", "meet", "jump"],
    },
    requiresTimeReference: {
      present_simple: true,
    },
    context: "time_duration",
    note: "Used to express how long an action or situation lasts. The tense depends on whether the period is habitual, completed or ongoing.",
  },
  {
    id: "month_duration_long",
    label: "Long Duration (Months)",
    expressions: [
      "for a month",
      "for two months",
      "for three months"
    ],
    allowedTenses: [
      "simple_past",
      "past_continuous",
      "past_perfect",
      "past_perfect_continuous",
      "present_perfect",
      "present_perfect_continuous",
    ],
    excludedVerbs: {
      present_simple: ["sleep", "meet", "drive", "fly", "teach", "jump"],
      present_continuous: ["sleep", "meet", "jump"],
      simple_past: ["sleep", "meet", "jump"],
      past_continuous: ["sleep", "meet", "jump"],
      present_perfect: ["sleep", "meet", "jump"],
      present_perfect_continuous: ["sleep", "meet", "jump"],
      past_perfect: ["sleep", "meet", "jump"],
      past_perfect_continuous: ["sleep", "meet", "jump"],
      simple_future: ["sleep", "meet", "jump"],
      future_continuous: ["sleep", "meet", "jump"],
      future_perfect: ["sleep", "meet", "jump"],
      future_perfect_continuous: ["sleep", "meet", "jump"],
    },
    context: "time_duration",
    note: "Expresses durations measured in months. Can describe completed or ongoing situations depending on the tense and context."
  },
  {
    id: "general_duration_long",
    label: "General Duration",
    expressions: ["for several months", "for a long time"],
    allowedTenses: [
      "simple_past",
      "past_continuous",
      "past_perfect",
      "past_perfect_continuous",
      "present_perfect",
      "present_perfect_continuous",
    ],
    excludedVerbs: {
      present_simple: ["sleep", "meet", "drive", "fly", "teach", "jump"],
      present_continuous: ["sleep", "meet", "jump"],
      simple_past: ["sleep", "meet", "jump"],
      past_continuous: ["sleep", "meet", "jump"],
      present_perfect: ["sleep", "meet", "jump"],
      present_perfect_continuous: ["sleep", "meet", "jump"],
      past_perfect: ["sleep", "meet", "jump"],
      past_perfect_continuous: ["sleep", "meet", "jump"],
      simple_future: ["sleep", "meet", "jump"],
      future_continuous: ["sleep", "meet", "jump"],
      future_perfect: ["sleep", "meet", "jump"],
      future_perfect_continuous: ["sleep", "meet", "jump"],
    },
    context: "time_duration",
    note: "Used to express how long an action or situation lasts. The tense depends on whether the period is habitual, completed or ongoing.",
  },
  {
    id: "past_duration",
    label: "Past Duration",
    expressions: ["all morning", "all afternoon", "all evening", "all night"],
    allowedTenses: [
      "past_perfect_continuous",
      "past_perfect",
      "past_continuous",
      "simple_past",
    ],
    excludedVerbs: {
    present_simple: ["fly", "teach"],
  },
  context: "past_action_duration",
    note: "Used to describe the duration of an action that occurred in the past.",
  },
  {
    id: "specific_time_of_day",
    label: "Specific Time of Day",
    expressions: ["one morning", "one afternoon", "one evening", "one night"],
    allowedTenses: ["past_continuous", "simple_past"],
    excludedVerbs: {
    present_simple: ["fly", "teach"],
  },
  context: "specific_past_occurrence",
    requiresTimeReference: {
      global: true
    }
  },
  {
    id: "occurrence_frequency",
    label: "Occurrence Frequency",
    expressions: ["several times"],
    allowedTenses: [
      "simple_past",
      "past_perfect",
      "present_perfect"
    ],
    context: "repeated_action",
    note: "Used to express how many times an action happened or has happened."
  },
];

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

export var durations = durationCategories.flatMap(function (cat) {
  return cat.expressions.map(function (expr) {
    return {
      id: slugify(expr),
      text: expr,
      allowedTenses: cat.allowedTenses || [],
      note: cat.note || "",
      context: cat.context || "",
      categoryId: cat.id,
      allowedVerbs: cat.allowedVerbs || {},
      excludedVerbs: cat.excludedVerbs || {},
      requiresTimeReference: cat.requiresTimeReference || null,
    };
  });
});
