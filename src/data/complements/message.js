import { noTimeWithDefiniteHabitual } from '../habitualArticleRules.js'

export var complement = {
  "id": "message",
  "label": "Message",
  "value": [
    "message"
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
    "a",
    "the",
    ""
  ],
  "noTimeWithArticles": noTimeWithDefiniteHabitual,
  "context": "work",
  "note": "Messages are communications that can be written, read, sent, received, checked, and deleted."
}
