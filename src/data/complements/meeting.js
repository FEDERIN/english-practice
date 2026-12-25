export var complement = {
  "id": "meeting",
  "label": "Meeting",
  "value": [
    "meeting"
  ],
  "countable": true,
  "verbs": [
    "attend",
    "organize",
    "schedule",
    "cancel",
    "have"
  ],
  "sense": "activity",
  "articles": [
    "a",
    "the",
    ""
  ],
  "noTimeWithArticles": {
    "the": true
  },
  "verbRules": {
    "have": {
      "duration": {
        "allowCategories": ["daily_duration_short", "daily_duration_medium"],
        "blockIds": ["for_a_few_minutes"]
      },
      "timeExpression": {
        "blockIds": ["twice_a_day", "once_a_day"],
        "blockCategories": ["sleep_daily", "daily_frequency"]
      }
    }
  },
  "context": "work",
  "note": "Meetings are gatherings that can be attended, organized, scheduled, and cancelled."
}
