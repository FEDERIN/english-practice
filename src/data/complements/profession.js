import { professionsCategory } from "../vocabulary/professions.js";

export var complement = {
  id: "profession",
  label: "Profession",
  value: professionsCategory.members.map(function (member) {
    return member.en;
  }),
  countable: true,
  applyArticle: true,
  applyPlural: true,
  plural_subjects: true,
  excludedSubjects: ["it"],
  verbs: ["be"],
  verbRules: {
    be: {
      duration: {
        allowCategories: [],
      },
    },
  },
  context: "profession",
  note: "Professions are types of jobs or careers that people pursue.",
};

