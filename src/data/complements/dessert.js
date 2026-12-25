export var complement = {
  id: "dessert",
  label: "Dessert",
  value: ["dessert"],
  countable: false,
  applyArticle: false,
  verbs: ["eat", "make", "prepare", "skip"],
  valueRules: {
    duration: {
      dessert: {
        allowCategories: ["daily_duration_short"],
        blockIds: ["for_an_hour"],
      },
    },
  },
  context: "food",
  note: "Dessert is treated as a general food item without an article.",
};
