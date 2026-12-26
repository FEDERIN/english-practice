import { noTimeWithDefiniteHabitual } from '../habitualArticleRules.js'

export var complement = {
  "id": "story",
  "label": "Story",
  "value": [
    "story"
  ],
  "countable": true,
  "verbs": [
    "read",
    "write",
    "tell",
    "believe"
  ],
  "articles": [
    "a",
    "the",
    ""
  ],
  "noTimeWithArticles": noTimeWithDefiniteHabitual,
  "context": "reading",
  "note": "Stories are accounts of events that can be read, written, and told."
}
