export const durationCompoundAdjectiveCategories = [
  {
    id: "hours_short",
    label: "Hours (short)",
    expressions: ["one-hour"],
  },
  {
    id: "hours_medium",
    label: "Hours (medium)",
    expressions: ["two-hour", "three-hour", "four-hour"],
  },
  {
    id: "hours_long",
    label: "Hours (long)",
    expressions: [
      "five-hour",
      "six-hour",
      "eight-hour",
      "ten-hour",
      "twelve-hour",
      "twenty-four-hour",
    ],
  },
  {
    id: "hour_fractions",
    label: "Hour fractions",
    expressions: ["half-hour", "quarter-hour"],
  },
  {
    id: "minutes",
    label: "Minutes",
    expressions: [
      "thirty-minute",
      "forty-five-minute",
      "sixty-minute",
      "ninety-minute",
    ],
  },
  {
    id: "days",
    label: "Days",
    expressions: ["two-day", "three-day", "seven-day"],
  },
  {
    id: "weeks",
    label: "Weeks",
    expressions: ["two-week", "three-week"],
  },
  {
    id: "months",
    label: "Months",
    expressions: ["six-month"],
  },
  {
    id: "years",
    label: "Years",
    expressions: ["one-year", "two-year", "five-year"],
  },
];

export const durationCompoundAdjectives = durationCompoundAdjectiveCategories.flatMap(
  function (category) {
    return category.expressions.map(function (expression) {
      return {
        text: expression,
        categoryId: category.id,
      };
    });
  }
);
