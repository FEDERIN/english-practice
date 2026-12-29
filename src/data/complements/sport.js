import { sportsCategory } from '../vocabulary/sports.js'

var PLAYABLE_SPORT_IDS = {
  soccer: true,
  basketball: true,
  baseball: true,
  volleyball: true,
  rugby: true,
  american_football: true,
  handball: true,
  cricket: true,
  tennis: true,
  table_tennis: true,
  badminton: true,
  golf: true,
  billiards: true,
  darts: true,
  water_polo: true,
  ice_hockey: true,
}

var sportValues = sportsCategory.members
  .filter(function (member) { return PLAYABLE_SPORT_IDS[member.id] === true })
  .map(function (member) { return member.en })

export var complement = {
  id: "sport",
  label: "Sport",
  value: sportValues,
  countable: false,
  verbs: ["play"],
  context: "sports",
  note: "Playable sports used with 'play'. Sourced from vocabulary sportsCategory; go/do sports are intentionally excluded.",
};
