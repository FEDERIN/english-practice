import { getRelationshipValues } from "../../relationshipComplementValues.js";

var relationshipValues = getRelationshipValues(["with_relationship"], false)
  .concat(getRelationshipValues(["with_relationship"], true))
  .filter(function (value, index, array) {
    return array.indexOf(value) === index;
  });

export var complement = {
  id: "with_relationship",
  label: "With Relationship",
  phraseType: "prepositional_phrase_companion",
  textPrefix: "with ",
  value: relationshipValues,
  countable: false,
  possessive: true,
  possessiveOnly: true,
  excludedSubjects: ["it"],
  verbs: ["travel"],
  context: "people",
  note: "People you travel with, e.g. 'I travel with my friends'."
};
