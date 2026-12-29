function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

var NO_DURATION = { allowCategories: [] };
var NO_TIME = { allowCategories: [] };

var values = [
  "experience with animals",
  "experience with Excel",
  "experience with elderly patients",
  "experience in sales",
  "experience in marketing",
  "experience in customer service",
  "experience teaching English",
  "experience managing a team",
  "experience working remotely",
  "experience as a nurse",
  "experience as a receptionist",
];

var timeRules = {};
var durationRules = {};
values.forEach(function (value) {
  timeRules[slugify(value)] = NO_TIME;
  durationRules[slugify(value)] = NO_DURATION;
});

export var complement = {
  id: "experience_uncountable",
  label: "Experience (Uncountable)",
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
