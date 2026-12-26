export var complement = {
  "id": "grandparents",
  "label": "Grandparents",
  "value": [
    "grandparents",
    "grandmother",
    "grandfather"
  ],
  "countable": false,
  "possessive": true,
  "possessiveOnly": true,
  "verbs": [
    "visit",
    "call",
    "help"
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
  "note": "Grandparents are family members that can be visited, called, and helped."
}
