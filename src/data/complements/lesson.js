export var complement = {
  "id": "lesson",
  "label": "Lesson",
  "value": [
    "lesson"
  ],
  "countable": true,
  "verbs": [
    "teach",
    "learn",
    "prepare",
    "review",
    "have"
  ],
  "sense": "activity",
  "articles": [
    "a",
    "the"
  ],
  "possessive": true,
  "noTimeWithArticles": {
    "the": true,
    "possessive": {
      "timeExpressionIds": [
        "this_week",
        "this_month",
        "this_year",
        "in_three_days",
        "in_a_week",
        "in_a_month",
        "in_a_year"
      ],
      "durationIds": ["for_several_months"]
    },
    "a": {
      "timeExpressionIds": [
        "this_week",
        "this_month",
        "this_year",
        "in_three_days",
        "in_a_week",
        "in_a_month",
        "in_a_year"
      ],
      "durationIds": ["for_several_months"]
    }
  },
  "valueRules": {
    "duration": {
      "lesson": {
        "allowCategories": ["daily_duration_short", "daily_duration_medium"],
        "blockIds": ["for_a_few_minutes", "for_15_minutes", "for_three_hours", "for_four_hours"]
      }
    }
  },
  "context": "education",
  "note": "Lessons are periods of teaching that can be studied, taught, learned, prepared, and reviewed."
}
