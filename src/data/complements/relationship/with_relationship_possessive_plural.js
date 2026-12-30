import { getRelationshipValues } from "../../relationshipComplementValues.js";

var relationshipValues = getRelationshipValues(["with_relationship_possessive"], true);

export var complement = {
  id: "with_relationship_possessive_plural",
  label: "With Relationship - Possessive Plural",
  phraseType: "prepositional_phrase_companion",
  textPrefix: "with ",
  value: relationshipValues,
  countable: false,
  possessive: true,
  possessiveOnly: true,
  plural_subjects: true,
  excludedSubjects: ["i", "he", "she", "it"],
  verbs: ["travel", "fly", "walk"],
  context: "people",
  note: "People you travel with, e.g. 'They travel with their boyfriends'."
};
