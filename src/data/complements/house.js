export var complement = {
  "id": "house",
  "label": "House",
  "value": [
    "house"
  ],
  "countable": true,
  "verbs": [
    "clean",
    "paint",
    "buy",
    "sell",
    "have"
  ],
  "sense": "possession",
  "verbRules": {
    "have": {
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long", "general_duration_short", "general_duration_long", "month_duration_long", "past_duration", "specific_time_of_day", "occurrence_frequency"]
      },
      "timeExpression": true
    },
    "buy": {
      "timeExpression": true,
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long", "general_duration_short"]
      }
    },
    "sell": {
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long", "general_duration_short"]
      }
    }
  },
  "articles": [
    "a",
    "the",
    ""
  ],
  "context": "household",
  "note": "Houses are buildings that can be cleaned, painted, bought, and sold."
}
