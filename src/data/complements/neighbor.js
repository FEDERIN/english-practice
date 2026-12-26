export var complement = {
  "id": "neighbor",
  "label": "Neighbor",
  "value": [
    "neighbor"
  ],
  "countable": true,
  "verbs": [
    "visit",
    "call",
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
  "note": "Neighbors are people that can be visited, called, helped, and invited."
}
