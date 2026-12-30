import { relationshipsCategory } from "./vocabulary/relationships.js";
import { pluralize } from "../utils/pluralize.js";

function hasAllowedType(member, allowedTypes) {
  return Array.isArray(member.complementTypes) &&
    member.complementTypes.some(function (type) {
      return allowedTypes.indexOf(type) !== -1;
    });
}

function unique(values) {
  var result = [];
  values.forEach(function (value) {
    if (result.indexOf(value) === -1) result.push(value);
  });
  return result;
}

export function getRelationshipValues(allowedTypes, pluralizeValues) {
  var members = relationshipsCategory.members.filter(function (member) {
    return hasAllowedType(member, allowedTypes);
  });

  var values = members.map(function (member) {
    return pluralizeValues ? pluralize(member.en) : member.en;
  });

  return unique(values);
}
