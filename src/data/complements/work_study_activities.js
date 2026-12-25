import { durationCategories } from '../durations.js'

var NO_DURATION = { blockCategories: durationCategories.map(function (c) { return c.id }) }
var SHORT_MEDIUM_DURATION = { allowCategories: ["daily_duration_short", "daily_duration_medium"] }

export var complement = {
  id: "work_study_activities",
  label: "Work & Study Activities",
  value: [
    "job",
    "class",
    "exam",
    "test",
    "discussion",
    "training session",
  ],
  countable: true,
  applyArticle: true,
  verbs: ["have"],
  sense: "activity",
  valueRules: {
    duration: {
      job: NO_DURATION,
      class: { allowCategories: ["daily_duration_short", "daily_duration_medium"], blockIds: ["for_a_few_minutes", "for_15_minutes"] },
      exam: { allowCategories: ["daily_duration_short", "daily_duration_medium"], blockIds: ["for_a_few_minutes"] },
      test: { allowCategories: ["daily_duration_short", "daily_duration_medium"], blockIds: ["for_a_few_minutes", "for_three_hours", "for_four_hours"] },
      discussion: { allowCategories: ["daily_duration_short"], blockIds: ["for_a_few_minutes"] },
      training_session: { allowCategories: ["daily_duration_short"], blockIds: ["for_a_few_minutes"] },
    },
    timeExpression: {
      job: { blockCategories: ["sleep_daily", "daily_frequency", "daily_count_frequency", "time_of_day_habitual", "time_of_day", "periodic_frequency", "weekday_frequency", "weekend_daypart_frequency", "weekday_daypart_frequency", "once_daily", "repeated_frequency", "weekly_daypart_once", "yearly_frequency"] },
      class: { blockCategories: ["sleep_daily", "daily_frequency"] },
      test: { blockIds: ["twice_a_day", "once_a_day"], blockCategories: ["daily_frequency"] },
      exam: { blockIds: ["twice_a_day", "once_a_day"], blockCategories: ["daily_frequency"] },
    },
  },
  context: "work_study",
  note: "Work or study activities/events used with 'have'.",
};
