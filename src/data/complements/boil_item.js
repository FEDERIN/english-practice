export var complement = {
  id: "boil_item",
  label: "Boil Item",
  value: [
    "water",
    "eggs",
    "pasta",
    "potatoes",
    "rice",
  ],
  countable: false,
  applyArticle: false,
  verbs: ["boil"],
  verbRules: {
    boil: {
      duration: {
        allowCategories: ["daily_duration_short"],
      },
    },
  },
  context: "food",
  note: "Things that can be boiled.",
};
