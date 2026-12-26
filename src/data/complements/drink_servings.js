import { durationCategories } from '../durations.js'

export var complement = {
  id: "drink_servings",
  label: "Drink Servings",
  value: [
    "cup of coffee",
    "cup of tea",
    "glass of juice",
  ],
  countable: true,
  applyArticle: true,
  verbs: ["have", "drink"],
  sense: "activity",
  valueRules: {
    timeExpression: {
      cup_of_coffee: {
        allowCategories: ["sleep_daily", "daily_frequency", "daily_count_frequency", "time_of_day_habitual", "time_of_day", "once_daily"],
      },
    },
    duration: {
      cup_of_coffee: { blockCategories: durationCategories.map(function (c) { return c.id }) },
      cup_of_tea: { blockCategories: durationCategories.map(function (c) { return c.id }) },
      glass_of_juice: { blockCategories: durationCategories.map(function (c) { return c.id }) },
    },
  },
  context: "food_drink",
  note: "Serving expressions used as food/drink activities with 'have'.",
};
