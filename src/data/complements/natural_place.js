export var complement = {
  "id": "natural_place",
  "label": "Natural place",
  "value": [
    "beach",
    "mountain",
    "island",
    "waterfall",
    "forest",
    "national park",
    "desert",
    "lake",
    "canyon",
    "glacier",
    "cave",
    "valley",
    "river",
    "volcano",
    "cliff"
  ],
  "countable": true,
  "verbs": [
    "visit",
    "explore"
  ],
  "articles": [
    "a",
    "the"
  ],
  "verbRules": {
    "visit": {
      "duration": true, 
      "timeExpression": 
      {
        "allowCategories": [
          "periodic_frequency",
          "weekday_frequency",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "yearly_frequency",
          "repeated_frequency",
          "weekly_daypart_once"
        ]
      }
    },
    "explore": {
      "duration": {
        "blockCategories": ["daily_duration_long", "daily_duration_medium", "daily_duration_short"],
        "blockIds": []
      },
      "timeExpression": {
        "blockCategories": [
          "sleep_daily",
          "daily_frequency",
          "daily_count_frequency",
          "time_of_day_habitual",
          "once_daily",
          "weekday_frequency",
          "weekday_daypart_frequency",
          "weekend_daypart_frequency"
        ],
        "blockIds": []
      }
    }
  },
  "context": "travel",
  "note": "Natural destinations that are usually visited occasionally rather than as a daily routine."
}
