import { complement as country } from './country.js'

export var complement = {
  "id": "country_destination",
  "label": "Country or Continent (destination)",
  "value": country.value.map(function (value) { return "to " + value }),
  "countable": false,
  "verbs": [
    "travel",
    "fly",
    "move",
    "return"
  ],
  "verbRules": {
    "travel": {
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long"]
      }
    },
    "fly": {
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long", "general_duration_short", "general_duration_long"]
      }
    },
    "move": {
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long"]
      }
    },
    "return": {
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long"]
      }
    }
  },
  "context": "travel",
  "note": "Countries and continents used as destinations with verbs that require 'to'."
}
