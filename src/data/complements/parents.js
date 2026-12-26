export var complement = {
  "id": "parents",
  "label": "Parents",
  "value": [
    "parents",
    "father",
    "mother"
  ],
  "countable": false,
  "possessive": true,
  "possessiveOnly": true,
  "verbs": [
    "visit",
    "call",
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
  "note": "Parents are family members that can be visited, called, helped, and loved."
}
