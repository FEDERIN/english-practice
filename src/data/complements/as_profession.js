import { professionsCategory } from "../vocabulary/professions.js";

var seen = {};
var values = [];
function addValue(value) {
  if (!value || seen[value]) return;
  seen[value] = true;
  values.push(value);
}

professionsCategory.members.forEach(function (member) {
  addValue(member.en);
});

export var complement = {
  id: "as_profession",
  label: "As Profession",
  phraseType: "prepositional_phrase",
  textPrefix: "as ",
  value: values,
  countable: true,
  applyArticle: true,
  applyPlural: true,
  plural_subjects: true,
  excludedSubjects: ["it"],
  verbs: ["practice", "serve", "train", "qualify", "work"],
  verbRules: {
    work: {
      timeExpression: {
        blockCategories: ["yearly_frequency", "special_occasions"],
        blockIds: ["twice_a_day", "every_week", "every_month", "once_a_day"],
      },
      duration: {
        allowCategories: ["daily_duration_long"],
      },
    },
  },
  sense: "profession",
  context: "profession",
  note: "Profession roles used with 'as' after verbs like practice, serve, train, and qualify.",
};

