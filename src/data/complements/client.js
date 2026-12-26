export var complement = {
  "id": "client",
  "label": "Client",
  "value": [
    "client"
  ],
  "countable": true,
  "verbs": [
    "visit",
    "call",
    "help"
  ],
  "articles": [
    "a",
    "the",
    ""
  ],
  "verbRules": {
    "call": {
      "duration": {
        "blockCategories": ["daily_duration_long", "daily_duration_medium", "month_duration_long", "past_duration", "occurrence_frequency"],
        "blockIds": ["for_a_week", "for_three_days"]
      }
    }
  },
  "context": "work",
  "note": "Clients are people you can visit, call, or help."
}
