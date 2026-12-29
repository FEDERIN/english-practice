import { professionsCategory } from "../vocabulary/professions.js";

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

var NO_DURATION = { allowCategories: [] };
var NO_TIME = { allowCategories: [] };

function articleFor(text) {
  return /^[aeiou]/i.test(text) ? "an" : "a";
}

var values = professionsCategory.members.map(function (member) {
  return "experience as " + articleFor(member.en) + " " + member.en;
});

var timeRules = {};
var durationRules = {};
values.forEach(function (value) {
  timeRules[slugify(value)] = NO_TIME;
  durationRules[slugify(value)] = NO_DURATION;
});

export var complement = {
  id: "experience_job",
  label: "Experience Job",
  phraseType: "noun_phrase",
  value: values,
  countable: false,
  applyArticle: false,
  verbs: ["have"],
  sense: "experience",
  valueRules: {
    timeExpression: timeRules,
    duration: durationRules,
  },
  context: "experience",
  note: "Uncountable experience takes a preposition or -ing depending on what follows: with + people/tools/things, in + field, -ing for activities, as + role.",
};
