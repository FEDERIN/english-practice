export var complement = {
  "id": "family",
  "label": "Family",
  "value": [
    "family"
  ],
  "countable": false,
  "possessive": true,
  "possessiveOnly": true,
  "verbs": [
    "call",
    "visit",
    "help",
    "love"
  ],
  "verbRules": {
    "call": {
      "duration": {
        "blockCategories": ["daily_duration_long", "daily_duration_medium", "month_duration_long", "past_duration", "occurrence_frequency"],
        "blockIds": ["for_a_week", "for_three_days"]
      }
    }
  },
  "context": "people",
  "note": "Family refers to relatives that can be called, visited, and helped."
}
