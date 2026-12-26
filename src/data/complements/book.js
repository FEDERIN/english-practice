import { noTimeWithDefiniteHabitual } from '../habitualArticleRules.js'

export var complement = {
  "id": "book",
  "label": "Book",
  "value": [
    "book"
  ],
  "countable": true,
  "verbs": [
    "need",
    "read",
    "write",
    "buy",
    "open",
    "finish",
    "love"
  ],
  "articles": [
    "a",
    "the",
    ""
  ],
  "noTimeWithArticles": noTimeWithDefiniteHabitual,
  "context": "reading",
  "note": "Books are written or printed works that can be read, written, bought, opened, and finished."
}
