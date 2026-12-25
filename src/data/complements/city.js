export var complement = {
  "id": "city",
  "label": "City",
  "value": [
    "city"
  ],
  "countable": true,
  "verbs": [
    "visit",
    "explore"
  ],
  "articles": [
    "a",
    "the",
    ""
  ],
  "possessive": true,
  "noTimeWithArticles": {
    "the": {
      "durationCategoryIds": true,
      "timeExpressionIds": ["every_week", "every_weekend"],
      "timeCategoryIds": [
        "weekday_frequency",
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
      "durationIds": ["daily_duration_long", "daily_duration_medium", "daily_duration_short"]
    },
    "possessive": {
      "durationCategoryIds": ["daily_duration_long", "daily_duration_medium", "daily_duration_short", "general_duration_short", "general_duration_long"],
      "timeExpressionIds": ["every_other_night", "every_two_days"],
      "timeCategoryIds": [
        "time_of_day",
        "time_of_day_habitual",
        "weekly_daypart_once",
        "weekend_daypart_frequency",
        "weekday_daypart_frequency",
        "sleep_daily",
        "daily_frequency",
        "daily_count_frequency",
        "once_daily"
      ]
    },
    "a": {
      "durationCategoryIds": ["daily_duration_long", "daily_duration_medium", "daily_duration_short", "general_duration_short", "general_duration_long"],
      "timeExpressionIds": ["every_week", "every_weekend", "every_other_night", "every_two_days"],
      "timeCategoryIds": [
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
      ]
    },
    "plural": {
      "durationCategoryIds": ["daily_duration_long", "daily_duration_medium", "daily_duration_short", "general_duration_short", "general_duration_long"],
      "timeExpressionIds": ["every_week", "every_weekend"],
      "timeCategoryIds": [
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
      ]
    }
  },
  "context": "travel",
  "note": "Cities are places that can be visited and explored."
}
