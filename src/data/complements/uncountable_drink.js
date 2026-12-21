export var complement = {
  "id": "uncountable_drink",
  "label": "Drink",
  "value": [
    "water",
    "milk",
    "beer",
    "soda",
    "sparkling water",
    "mineral water",
    "coconut water",
    "wine"
  ],
  "countable": false,
  "verbs": [
    "drink",
    "pour",
    "buy",
    "want"
  ],
  verbRules: {
    drink: {
      timeExpression: 
      {
        blockCategories: ["yearly_frequency"],
        blockIds: ["every_month"]
      },
    }
  },
  "context": "beverage",
  "note": "These drinks are commonly consumed directly. They can be drunk, poured, bought, and desired."
}
