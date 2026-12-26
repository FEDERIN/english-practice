export var complement = {
  "id": "food",
  "label": "Food",
  "value": [
    "food"
  ],
  "countable": false,
  "verbs": [
    "eat",
    "prepare",
    "buy",
    "order",
    "love"
  ],
  "valueRules": {
    "timeExpression": {
      "food": {
        "blockCategories": ["special_occasions"]
      }
    }
  },
  "context": "food",
  "note": "Food is what people eat and can be eaten, cooked, prepared, bought, and ordered."
}
