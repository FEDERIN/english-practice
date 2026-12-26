import { noTimeWithDefiniteHabitual } from '../habitualArticleRules.js'

export var complement = {
  "id": "email",
  "label": "Email",
  "value": [
    "email"
  ],
  "countable": true,
  "verbs": [
    "write",
    "read",
    "send",
    "receive",
    "check",
    "delete"
  ],
  "articles": [
    "an",
    "the",
    ""
  ],
  "noTimeWithArticles": noTimeWithDefiniteHabitual,
  "context": "work",
  "note": "Emails are electronic messages that can be written, read, sent, received, checked, and deleted."
}
