import { durationCompoundAdjectives } from '../duration_compound_adjective.js'

var NO_DURATION = { allowCategories: [] }

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
}

var shortHourAdjectives = durationCompoundAdjectives.filter(function (d) {
  return d.categoryId === 'hours_short'
})

var examValues = shortHourAdjectives.map(function (d) { return d.text + ' exam' })
var testValues = shortHourAdjectives.map(function (d) { return d.text + ' test' })

var durationRules = {
  job: NO_DURATION,
  class: { allowCategories: ["daily_duration_short", "daily_duration_medium"], blockIds: ["for_a_few_minutes", "for_15_minutes"] },
  discussion: { allowCategories: ["daily_duration_short"], blockIds: ["for_a_few_minutes"] },
  training_session: { allowCategories: ["daily_duration_short"], blockIds: ["for_a_few_minutes"] },
}
examValues.forEach(function (v) { durationRules[slugify(v)] = NO_DURATION })
testValues.forEach(function (v) { durationRules[slugify(v)] = NO_DURATION })

var timeExpressionRules = {
  job: { blockCategories: ["sleep_daily", "daily_frequency", "daily_count_frequency", "time_of_day_habitual", "time_of_day", "periodic_frequency", "weekday_frequency", "weekend_daypart_frequency", "weekday_daypart_frequency", "once_daily", "repeated_frequency", "weekly_daypart_once", "yearly_frequency"] },
  class: { blockCategories: ["sleep_daily", "daily_frequency"] },
}
var examTestTimeRule = { blockIds: ["twice_a_day", "once_a_day"], blockCategories: ["daily_frequency"] }
examValues.forEach(function (v) { timeExpressionRules[slugify(v)] = examTestTimeRule })
testValues.forEach(function (v) { timeExpressionRules[slugify(v)] = examTestTimeRule })

export var complement = {
  id: "work_study_activities",
  label: "Work & Study Activities",
  phraseType: "noun_phrase",
  value: [
    "job",
    "class",
  ].concat(examValues, testValues, [
    "discussion",
    "training session",
  ]),
  countable: true,
  applyArticle: true,
  verbs: ["have"],
  sense: "activity",
  valueRules: {
    duration: durationRules,
    timeExpression: timeExpressionRules,
  },
  context: "work_study",
  note: "Work or study activities/events used with 'have'.",
};
