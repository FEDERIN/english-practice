export var complement = {
  "id": "drink",
  "label": "Drink",
  "value": [
    "coffee",
    "tea",
    "juice",
    "mate",
  ],
  "countable": false,
  "verbs": [
    "drink",
    "make",
    "brew",
    "pour",
    "buy",
    "want",
    "love"
  ],
  verbRules: {
    drink: {
      timeExpression: 
      {
        blockCategories: ["yearly_frequency"],
        blockIds: ["every_month"]
      },
    },
    make: {
      duration: {
        allowCategories: ["daily_duration_short"],
      },
    },
  },
  "context": "beverage",
  "note": "Drinks are liquids consumed for hydration, refreshment, or enjoyment. They can be drunk, made, brewed, poured, bought, and desired."
}
