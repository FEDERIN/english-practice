export var complement = {
  id: "meal_occasions",
  label: "Meal Occasions",
  value: ["breakfast", "lunch", "dinner", "brunch", "supper"],
  countable: false,
  applyArticle: false,
  verbs: ["eat", "make", "prepare", "cook", "have", "skip"],
  verbRules: {
    have: {
      timeExpression: {
        allowCategories: [],
        blockCategories: ["yearly_frequency"],
        blockIds: ["every_month"],
      },
    },
  },
  valueRules: {
    timeExpression: {
      breakfast: {
        allowCategories: [],
        blockCategories: [],
        blockIds: [
          "every_night",
          "every_afternoon",
          "every_evening",
          "in_the_evenings",
          "in_the_afternoons",
          "in_the_afternoon",
          "in_the_evening",
          "at_night",
          "every_other_night",
          "on_weekend_afternoons",
          "on_weekend_evenings",
          "three_times_a_month",
          "one_afternoon_a_week",
          "one_evening_a_week",
          "one_night_a_week"
        ],
      },
    },
  },
  context: "meal",
  note: "Meal occasions generally do not require an article when referring to meals in general.",
};
