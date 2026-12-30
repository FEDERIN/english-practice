export var complement = {
  id: "travel_for",
  label: "Travel For (Purpose)",
  phraseType: "prepositional_phrase_purpose",
  textPrefix: "for ",
  value: [
    "work",
    "business",
    "pleasure",
    "fun",
    "leisure",
    "meetings",
    "conferences",
    "training",
    "research",
    "competitions",
    "tournaments",
    "concerts",
    "festivals",
    "sporting events",
    "weddings",
    "family events",
    "family reasons",
    "personal reasons",
    "health reasons",
    "medical treatment",
    "volunteer work",
    "Christmas"
  ],
  countable: false,
  plural_subjects: false,
  excludedSubjects: ["it"],
  verbs: ["travel"],
  verbRules: {
    travel: {
      duration: {
        blockCategories: ["daily_duration_short"]
      }
    }
  },
  valueRules: {
    timeExpression: {
      christmas: {
        blockCategories: [
          "sleep_daily",
          "daily_frequency",
          "daily_count_frequency",
          "time_of_day_habitual",
          "periodic_frequency",
          "weekday_frequency",
          "weekend_daypart_frequency",
          "weekday_daypart_frequency",
          "repeated_frequency",
          "weekly_daypart_once",
          "once_daily"
        ],
        blockIds: [
          "on_new_year_s_eve_every_year",
          "on_thanksgiving_every_year"
        ]
      }
    }
  },
  context: "travel",
  note: "Reasons or purposes for travel, e.g. 'I travel for work'."
};
