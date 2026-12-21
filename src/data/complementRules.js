export var complementRules = {
  lesson: {
    noTimeWithArticles: {
      the: true,
      possessive: {
        timeExpressionIds: [
          "this_week",
          "this_month",
          "this_year",
          "in_three_days",
          "in_a_week",
          "in_a_month",
          "in_a_year",
        ],
        durationIds: ["for_several_months"],
      },
      a: {
        timeExpressionIds: [
          "this_week",
          "this_month",
          "this_year",
          "in_three_days",
          "in_a_week",
          "in_a_month",
          "in_a_year",
        ],
        durationIds: ["for_several_months"],
      },
    },
  },
  city: {
    noTimeWithArticles: {
      the: {
        durationCategoryIds: true,
        timeExpressionIds: ["every_week", "every_weekend"],
        timeCategoryIds: [
          "weekday_frequency",
          "time_of_day",
          "time_of_day_habitual",
          "weekly_daypart_once",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "sleep_daily",
          "daily_frequency",
          "daily_count_frequency",
          "once_daily",
        ],
        durationIds: ["daily_duration_long", "daily_duration_medium", "daily_duration_short"]
      },
      possessive: {
        durationCategoryIds: ['daily_duration_long', 'daily_duration_medium', 'daily_duration_short', 'general_duration_short', 'general_duration_long'],
        timeExpressionIds: ["every_other_night", "every_two_days"],
        timeCategoryIds: [
          "time_of_day",
          "time_of_day_habitual",
          "weekly_daypart_once",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "sleep_daily",
          "daily_frequency",
          "daily_count_frequency",
          "once_daily"
        ],
      },
      a: {
        durationCategoryIds: ['daily_duration_long', 'daily_duration_medium', 'daily_duration_short', 'general_duration_short', 'general_duration_long'],
        timeExpressionIds: ["every_week", "every_weekend", "every_other_night", "every_two_days"],
        timeCategoryIds: [
          "weekday_frequency",
          "time_of_day",
          "time_of_day_habitual",
          "weekly_daypart_once",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "sleep_daily",
          "daily_frequency",
          "daily_count_frequency",
          "once_daily",
          "repeated_frequency"
        ],
      },
      plural: {
        durationCategoryIds: ['daily_duration_long', 'daily_duration_medium', 'daily_duration_short', 'general_duration_short', 'general_duration_long'],
        timeExpressionIds: ["every_week", "every_weekend"],
        timeCategoryIds: [
          "weekday_frequency",
          "time_of_day",
          "time_of_day_habitual",
          "weekly_daypart_once",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "sleep_daily",
          "daily_frequency",
          "daily_count_frequency",
          "once_daily",
          "repeated_frequency"
        ],
      },
    }
  },
  hotel: {
    noTimeWithArticles: {
      the: {
        durationCategoryIds: true,
        timeExpressionIds: ["every_week", "every_weekend"],
        timeCategoryIds: [
          "weekday_frequency",
          "time_of_day",
          "time_of_day_habitual",
          "weekly_daypart_once",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "sleep_daily",
          "daily_frequency",
          "daily_count_frequency",
          "once_daily",
        ],
        durationIds: ["daily_duration_long", "daily_duration_medium", "daily_duration_short"]
      },
      possessive: {
        durationCategoryIds: true,
        timeExpressionIds: ["every_other_night", "every_two_days"],
        timeCategoryIds: [
          "time_of_day",
          "time_of_day_habitual",
          "weekly_daypart_once",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "sleep_daily",
          "daily_frequency",
          "daily_count_frequency",
          "once_daily"
        ],
      },
      a: {
        durationCategoryIds: true,
        timeExpressionIds: ["every_other_night", "every_two_days"],
        timeCategoryIds: [
          "weekday_frequency",
          "time_of_day",
          "time_of_day_habitual",
          "weekly_daypart_once",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "sleep_daily",
          "daily_frequency",
          "daily_count_frequency",
          "once_daily",
          "repeated_frequency"
        ],
      },
      plural: {
        durationCategoryIds: ['daily_duration_long', 'daily_duration_medium', 'daily_duration_short', 'general_duration_short', 'general_duration_long'],
        timeExpressionIds: ["every_other_night", "every_two_days"],
        timeCategoryIds: [
          "weekday_frequency",
          "time_of_day",
          "time_of_day_habitual",
          "weekly_daypart_once",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "sleep_daily",
          "daily_frequency",
          "daily_count_frequency",
          "once_daily",
          "repeated_frequency"
        ],
      },
    }
  }
};
