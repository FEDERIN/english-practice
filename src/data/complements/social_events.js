import { timeExpressionIdsForBlockedDayparts } from '../timeExpressionDayparts.js'

var SOCIAL_DURATION = {
  allowCategories: ["daily_duration_short", "daily_duration_medium"],
  blockIds: ["for_a_few_minutes", "for_15_minutes"],
}
var SOCIAL_TIME = {
  blockIds: timeExpressionIdsForBlockedDayparts(["afternoon", "evening", "night"], []),
}
var RARE_EVENT_TIME = {
  blockCategories: ["sleep_daily", "daily_frequency", "daily_count_frequency", "time_of_day_habitual", "time_of_day", "periodic_frequency", "weekday_frequency", "weekend_daypart_frequency", "weekday_daypart_frequency", "once_daily", "repeated_frequency", "weekly_daypart_once"],
}
var FAMILY_GATHERING_TIME = {
  blockCategories: ["sleep_daily", "daily_frequency", "daily_count_frequency", "time_of_day_habitual", "time_of_day", "weekday_frequency", "weekend_daypart_frequency", "weekday_daypart_frequency", "once_daily", "repeated_frequency", "weekly_daypart_once"],
  blockIds: ["every_week", "every_two_days", "every_other_night"],
}
var BIRTHDAY_TIME = {
  allowCategories: ["yearly_frequency"],
}

export var complement = {
  id: "social_events",
  label: "Social Events",
  value: [
    "party",
    "barbecue",
    "picnic",
    "birthday celebration",
    "family gathering",
  ],
  countable: true,
  applyArticle: true,
  verbs: ["have", "organize"],
  sense: "social_activity",
  valueRules: {
    duration: {
      party: SOCIAL_DURATION,
      barbecue: SOCIAL_DURATION,
      picnic: SOCIAL_DURATION,
      birthday_celebration: SOCIAL_DURATION,
      family_gathering: SOCIAL_DURATION,
    },
    timeExpression: {
      party: RARE_EVENT_TIME,
      barbecue: RARE_EVENT_TIME,
      picnic: RARE_EVENT_TIME,
      birthday_celebration: BIRTHDAY_TIME,
      family_gathering: FAMILY_GATHERING_TIME,
    },
  },
  context: "social",
  note: "Social events and gatherings used with 'have'.",
};
