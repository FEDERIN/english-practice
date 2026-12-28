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
    },
    make: {
      duration: {
        allowCategories: ["daily_duration_short"],
      },
    },
  },
  valueRules: {
    timeExpression: {
      water: {
        allowCategories: ["sleep_daily", "daily_frequency", "daily_count_frequency", "time_of_day_habitual", "time_of_day", "once_daily"],
      },
      mineral_water: {
        allowCategories: ["sleep_daily", "daily_frequency", "daily_count_frequency", "time_of_day_habitual", "time_of_day", "once_daily"],
      },
    },
  },
  "context": "beverage",
  "note": "These drinks are commonly consumed directly. They can be drunk, poured, bought, and desired."
}
