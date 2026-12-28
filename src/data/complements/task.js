export var complement = {
  "id": "task",
  "label": "Task",
  "value": [
    "task"
  ],
  "countable": true,
  "verbs": [
    "do",
    "finish",
    "complete",
    "start",
    "attempt"
  ],
  "articles": [
    "a",
    "the",
    ""
  ],
  "verbRules": {
    "complete": {
      "duration": {
        "blockCategories": ["month_duration_long", "general_duration_long", "general_duration_short"]
      }
    }
  },
  "context": "work",
  "note": "Tasks are pieces of work that can be done, finished, completed, and started."
}
