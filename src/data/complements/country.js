import { countriesCategory } from '../vocabulary/countries.js'

var CONTINENTS = [
  "Africa",
  "Antarctica",
  "Asia",
  "Europe",
  "North America",
  "Oceania",
  "South America"
]

var countryNames = countriesCategory.members.map(function (member) { return member.en }).concat(CONTINENTS)

export var complement = {
  "id": "country",
  "label": "Country or Continent",
  "value": countryNames,
  "countable": false,
  "verbs": [
    "visit"
  ],
  "verbRules": {
    "visit": {
      "duration": {
        "allowCategories": ["month_duration_long", "general_duration_short"]
      },
      "timeExpression": {
        "allowCategories": ["periodic_frequency", "yearly_frequency"],
        "blockIds": ["every_week", "every_two_days", "every_other_night", "every_weekend"]
      }
    }
  },
  "context": "travel",
  "note": "Countries are distinct territorial bodies or political entities recognized as independent nations. They can be traveled to, flown to, moved to, and returned from."
}
