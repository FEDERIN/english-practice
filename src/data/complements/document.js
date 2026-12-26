import { noTimeWithDefiniteHabitual } from '../habitualArticleRules.js'

export var complement = {
  "id": "document",
  "label": "Document",
  "value": [
    "document"
  ],
  "countable": true,
  "verbs": [
    "write",
    "read",
    "create",
    "edit",
    "review",
    "save",
    "update"
  ],
  "articles": [
    "a",
    "the",
    ""
  ],
  "noTimeWithArticles": noTimeWithDefiniteHabitual,
  "context": "work",
  "note": "Documents are files that can be written, read, created, edited, reviewed, and saved."
}
