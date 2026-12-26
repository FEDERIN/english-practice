import { noTimeWithDefiniteHabitual } from '../habitualArticleRules.js'

export var complement = {
  "id": "assignment",
  "label": "Assignment",
  "value": [
    "assignment"
  ],
  "countable": true,
  "verbs": [
    "do",
    "finish",
    "complete",
    "submit",
    "check"
  ],
  "articles": [
    "an",
    "the",
    ""
  ],
  "noTimeWithArticles": noTimeWithDefiniteHabitual,
  "context": "work",
  "note": "Assignments are tasks that can be done, finished, completed, submitted, and checked."
}
