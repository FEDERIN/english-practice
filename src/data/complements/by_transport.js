import { vehiclesCategory } from "../vocabulary/vehicles.js";

export var complement = {
  id: "by_transport",
  label: "By Transport",
  phraseType: "prepositional_phrase_means_of_transportation",
  textPrefix: "by ",
  value: vehiclesCategory.members
    .filter(function (member) {
      return (
        Array.isArray(member.complementTypes) &&
        member.complementTypes.indexOf("by_transport") !== -1
      );
    })
    .map(function (member) {
      return member.en;
    }),
  countable: false,
  excludedSubjects: ["it"],
  verbs: ["travel"],
  sense: "transport",
  context: "transport",
  note: "Means of transportation used with 'travel by'.",
};
