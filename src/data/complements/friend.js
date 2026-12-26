export var complement = {
  "id": "friend",
  "label": "Friend",
  "value": [
    "friend"
  ],
  "countable": true,
  "verbs": [
    "call",
    "visit",
    "help",
    "invite"
  ],
  "articles": [
    "a",
    "the",
    ""
  ],
  "possessive": true,
  "verbRules": {
    "call": {
      "duration": {
        "blockCategories": ["daily_duration_long", "daily_duration_medium", "month_duration_long", "past_duration", "occurrence_frequency"],
        "blockIds": ["for_a_week", "for_three_days"]
      }
    }
  },
  "context": "people",
  "note": "Friends are people that can be called, visited, helped, and invited."
}
