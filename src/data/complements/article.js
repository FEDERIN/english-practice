import { noTimeWithDefiniteHabitual } from '../habitualArticleRules.js'

export var complement = {
  "id": "article",
  "label": "Article",
  "value": [
    "article"
  ],
  "countable": true,
  "verbs": [
    "read",
    "write",
    "publish"
  ],
  "articles": [
    "an",
    "the",
    ""
  ],
  "noTimeWithArticles": noTimeWithDefiniteHabitual,
  "context": "reading",
  "note": "Articles are written pieces that can be read, written, and published."
}
