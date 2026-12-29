import { vegetablesCategory } from '../vocabulary/vegetables.js'
import { UNCOUNTABLE_VEGETABLE_IDS } from '../vegetableUncountableIds.js'

var vegetableValues = vegetablesCategory.members
  .filter(function (member) { return UNCOUNTABLE_VEGETABLE_IDS[member.id] === true })
  .map(function (member) { return member.en })

function buildVegetableRules(values) {
  var timeExpression = {}
  var duration = {}
  for (var i = 0; i < values.length; i++) {
    var value = values[i]
    timeExpression[value] = { blockCategories: ["special_occasions"], blockIds: ["every_month"] }
    duration[value] = { allowCategories: ["daily_duration_short", "daily_duration_medium"], blockIds: ["for_four_hours", "for_three_hours", "for_two_hours"] }
  }
  return { timeExpression: timeExpression, duration: duration }
}

export var complement = {
  id: "vegetables_uncountable",
  label: "Vegetables (uncountable)",
  value: vegetableValues,
  countable: false,
  applyArticle: false,
  applyPlural: false,
  verbs: ["eat", "make", "prepare", "cook", "have", "love"],
  verbRules: {
    have: {
      duration: { allowCategories: [] },
    },
  },
  valueRules: buildVegetableRules(vegetableValues),
  context: "food",
  sense: "activity",
  note: "Uncountable vegetables; no article or plural.",
};
