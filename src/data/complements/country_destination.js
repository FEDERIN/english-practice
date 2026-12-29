import { complement as country } from './country.js'

var BLOCK_DAILY_TIME = {
  "blockCategories": ["sleep_daily", "daily_frequency", "daily_count_frequency", "time_of_day_habitual", "once_daily"],
  "blockIds": ["every_two_days", "every_other_night"]
}

export var complement = {
  "id": "country_destination",
  "label": "Country or Continent (destination)",
  "phraseType": "prepositional_phrase_destination",
  "value": country.value.map(function (value) { return "to " + value }),
  "countable": false,
  "verbs": [
    "travel",
    "fly",
    "move",
    "return",
    "go"
  ],
  "verbRules": {
    "travel": {
      "timeExpression": BLOCK_DAILY_TIME,
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long"]
      }
    },
    "fly": {
      "timeExpression": BLOCK_DAILY_TIME,
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long", "general_duration_short", "general_duration_long"]
      }
    },
    "move": {
      "timeExpression": BLOCK_DAILY_TIME,
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long"]
      }
    },
    "return": {
      "timeExpression": BLOCK_DAILY_TIME,
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long"]
      }
    },
    "go": {
      "timeExpression": BLOCK_DAILY_TIME,
      "duration": {
        "blockCategories": ["daily_duration_short", "daily_duration_medium", "daily_duration_long"]
      }
    }
  },
  "context": "travel",
  "note": "Countries and continents used as destinations with verbs that require 'to'."
}
