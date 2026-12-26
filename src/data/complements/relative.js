export var complement = {
  "id": "relative",
  "label": "Relative",
  "value": [
    "aunt",
    "uncle",
    "cousin",
    "sister",
    "brother",
    "niece",
    "nephew",
    "relative"
  ],
  "countable": true,
  "applyArticle": true,
  "applyPlural": true,
  "articles": [
    "a",
    "the",
    ""
  ],
  "possessive": true,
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
  "note": "Relatives are family members that can be visited, called, and helped."
}