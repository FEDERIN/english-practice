import { getRelationshipValues } from "../../relationshipComplementValues.js";

var relationshipValues = getRelationshipValues(
  ["with_relationship_possessive"],
  false,
);

export var complement = {
  id: "with_relationship_possessive",
  label: "With Relationship - Possessive",
  phraseType: "prepositional_phrase_companion",
  textPrefix: "with ",
  value: relationshipValues,
  countable: false,
  possessive: true,
  possessiveOnly: true,
  plural_subjects: false,
  excludedSubjects: ["it", "we", "they"],
  verbs: ["travel", "fly", "walk"],
  context: "people",
  note: "People you travel with, e.g. 'I travel with my boyfriend'.",
};
