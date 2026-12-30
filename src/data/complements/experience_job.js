import { professionsCategory } from "../vocabulary/professions.js";

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

var NO_DURATION = { allowCategories: [] };
var NO_TIME = { allowCategories: [] };

var values = professionsCategory.members.map(function (member) {
  return member.en;
});

var timeRules = {};
var durationRules = {};
values.forEach(function (value) {
  timeRules[slugify(value)] = NO_TIME;
  durationRules[slugify(value)] = NO_DURATION;
});

export var complement = {
  id: "experience_job",
  label: "Experience (Role)",
  phraseType: "noun_phrase",
  textPrefix: "experience as ",
  value: values,
  countable: true,
  applyArticle: true,
  applyPlural: true,
  plural_subjects: true,
  excludedSubjects: ["it"],
  verbs: ["have"],
  sense: "experience",
  valueRules: {
    timeExpression: timeRules,
    duration: durationRules,
  },
  context: "experience",
  note: "Uncountable experience takes a preposition or -ing depending on what follows: with + people/tools/things, in + field, -ing for activities, as + role.",
};

