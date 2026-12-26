var SHORT_ACTIVITY_DURATION = {
  allowCategories: ["daily_duration_short"],
}
var SHOWER_DURATION = {
  allowCategories: ["daily_duration_short"],
  blockIds: ["for_30_minutes", "for_an_hour"],
}
var NAP_DURATION = {
  allowCategories: ["daily_duration_short"],
  blockIds: ["for_a_few_minutes"],
}
var WORKOUT_DURATION = {
  allowCategories: ["daily_duration_short"],
  blockIds: ["for_a_few_minutes"],
}

export var complement = {
  id: "daily_activities",
  label: "Daily Activities",
  value: [
    "shower",
    "bath",
    "rest",
    "break",
    "nap",
    "walk",
    "workout",
    "conversation",
  ],
  countable: true,
  applyArticle: true,
  verbs: ["have"],
  sense: "activity",
  valueRules: {
    duration: {
      shower: SHOWER_DURATION,
      bath: SHORT_ACTIVITY_DURATION,
      rest: SHORT_ACTIVITY_DURATION,
      break: SHORT_ACTIVITY_DURATION,
      nap: NAP_DURATION,
      walk: SHORT_ACTIVITY_DURATION,
      workout: WORKOUT_DURATION,
      conversation: SHORT_ACTIVITY_DURATION,
    },
  },
  context: "daily_activity",
  note: "With 'have', these complements describe activities or routines rather than possession.",
};
