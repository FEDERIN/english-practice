import { durationCategories } from '../durations.js'

export var complement = {
  "id": "project",
  "label": "Project",
  "value": [
    "project"
  ],
  "countable": true,
  "verbs": [
    "finish",
    "complete",
    "start",
    "manage",
    "develop",
    "have",
    "begin"
  ],
  "sense": "activity",
  "articles": [
    "a",
    "the",
    ""
  ],
  "noTimeWithArticles": {
    "the": true
  },
  "verbRules": {
    "have": {
      "timeExpression": {
        "blockCategories": [
          "sleep_daily",
          "daily_frequency",
          "daily_count_frequency",
          "time_of_day_habitual",
          "time_of_day",
          "periodic_frequency",
          "weekday_frequency",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "once_daily",
          "repeated_frequency",
          "weekly_daypart_once"
        ]
      },
      "duration": {
        "blockCategories": durationCategories.map(function (c) { return c.id })
      }
    }
  },
  "context": "work",
  "note": "Projects are pieces of work that can be finished, completed, started, managed, and developed."
}
