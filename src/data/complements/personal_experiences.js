import { durationCategories } from '../durations.js'
import { timeExpressionIdsForBlockedDayparts } from '../timeExpressionDayparts.js'

var NO_DURATION = { blockCategories: durationCategories.map(function (c) { return c.id }) }
var DAY_PART_BLOCK = { blockIds: timeExpressionIdsForBlockedDayparts([], ["twice_a_day"]) }

export var complement = {
  id: "personal_experiences",
  label: "Personal Experiences",
  value: [
    "bad day",
    "problem",
    "opportunity",
    "experience",
    "difficult day",
  ],
  countable: true,
  applyArticle: true,
  applyPlural: true,
  plural_subjects: true,
  verbs: ["have"],
  sense: "experience",
  valueRules: {
    duration: {
      bad_day: NO_DURATION,
      problem: NO_DURATION,
      opportunity: NO_DURATION,
      experience: NO_DURATION,
      difficult_day: NO_DURATION,
    },
    timeExpression: {
      experience: {
        blockCategories: ["sleep_daily", "daily_frequency", "daily_count_frequency", "time_of_day_habitual", "time_of_day", "periodic_frequency", "weekday_frequency", "weekend_daypart_frequency", "weekday_daypart_frequency", "once_daily", "repeated_frequency", "weekly_daypart_once"],
      },
      opportunity: {
        blockCategories: ["sleep_daily", "daily_frequency", "daily_count_frequency", "time_of_day_habitual", "time_of_day", "periodic_frequency", "weekday_frequency", "weekend_daypart_frequency", "weekday_daypart_frequency", "once_daily", "repeated_frequency", "weekly_daypart_once"],
      },
      bad_day: DAY_PART_BLOCK,
      difficult_day: DAY_PART_BLOCK,
    },
  },
  context: "experience",
  note: "With 'have', these complements describe experiences or situations.",
};
