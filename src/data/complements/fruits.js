import { fruitsCategory } from '../vocabulary/fruits.js'

var fruitValues = fruitsCategory.members
  .filter(function (member) { return member.group !== 'savory' })
  .map(function (member) { return member.en })

function buildFruitRules(values) {
  var timeExpression = {}
  var duration = {}
  for (var i = 0; i < values.length; i++) {
    var value = values[i]
    timeExpression[value] = { blockCategories: ["special_occasions"], blockIds: ["every_month"] }
    duration[value] = { allowCategories: ["daily_duration_short", "daily_duration_medium"] }
  }
  return { timeExpression: timeExpression, duration: duration }
}

export var complement = {
  id: "fruits",
  label: "Fruits",
  value: fruitValues,
  countable: true,
  applyArticle: true,
  applyPlural: true,
  plural_subjects: true,
  verbs: ["eat", "prepare", "have", "love"],
  verbRules: {
    have: {
      duration: { allowCategories: [] },
    },
  },
  valueRules: buildFruitRules(fruitValues),
  context: "food",
  sense: "activity",
  note: "Fruit items eaten as food.",
};
