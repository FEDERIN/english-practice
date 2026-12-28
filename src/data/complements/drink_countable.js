export var complement = {
  id: "drink_countable",
  label: "Drink - Countable",
  value: [
    "smoothie",
    "cocktail",
    "milkshake",
    "mocktail",
    "soft drink",
    "energy drink",
    "sports drink",
    "iced coffee"
  ],
  countable: true,
  verbs: [
    "drink",
    "make",
    "pour",
    "buy",
    "want"
  ],
  applyArticle: true,
  applyPlural: true,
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
  context: "beverage",
  note: "Countable beverages refer to individual drinks or servings. Singular forms require an article or another determiner."
};