import { noTimeWithDefiniteHabitual } from '../habitualArticleRules.js'

export var complement = {
  "id": "movie",
  "label": "Movie",
  "value": [
    "movie"
  ],
  "countable": true,
  "verbs": [
    "watch",
    "enjoy",
    "rent",
    "love"
  ],
  "articles": [
    "a",
    "the",
    ""
  ],
  "noTimeWithArticles": {
    "the": {
      "timeCategoryIds": noTimeWithDefiniteHabitual.the.timeCategoryIds
    }
  },
  "context": "entertainment",
  "note": "Movies are films that can be watched, enjoyed, and rented."
}
