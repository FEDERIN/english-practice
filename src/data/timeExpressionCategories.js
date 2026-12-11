export const timeExpressionCategories = [
  {
    "id": "sleep_daily",
    "label": "Daily Frequency",
    "expressions": [
      "every night",
      "every day"
    ],
    "allowedTenses": [
      "present_simple",
      "past_continuous"
    ],
    "context": "habitual_action",
    "note": "Used to describe habits and daily routines."
  },
  {
    "id": "daily_frequency",
    "label": "Daily Frequency",
    "expressions": [
      "every morning",
      "every afternoon",
      "every evening",
      "twice a day"
    ],
    "allowedTenses": [
      "present_simple"
    ],
    "excludedVerbs": {
      "present_simple": [
        "sleep"
      ]
    },
    "context": "daily_repetition",
    "note": "Used to describe habits and actions that occur regularly or multiple times within a single day."
  },
  {
    "id": "time_of_day_habitual",
    "label": "Time of Day (Habitual)",
    "expressions": [
      "in the evenings",
      "in the afternoons",
      "in the mornings"
    ],
    "allowedTenses": [
      "present_simple",
      "simple_past"
    ],
    "context": "habitual_time_of_day",
    "note": "Used to describe habitual or repeated actions in the evenings."
  },
  {
    "id": "time_of_day",
    "label": "Time of Day",
    "expressions": [
      "in the morning",
      "in the afternoon",
      "in the evening",
      "at night"
    ],
    "allowedTenses": [
      "present_simple",
      "simple_past",
      "simple_future",
      "past_continuous",
      "future_continuous"
    ],
    "context": "time_of_day",
    "note": "Used to locate an action in a general part of the day (habitual or specific)."
  },
  {
    "id": "periodic_frequency",
    "label": "Periodic Frequency",
    "expressions": [
      "every week",
      "every month",
      "every two days",
      "every other night",
      "every weekend"
    ],
    "allowedTenses": [
      "present_simple",
      "simple_past"
    ],
    "excludedVerbs": {
      "present_simple": [
        "sleep"
      ]
    },
    "context": "recurring_action",
    "note": "Used to describe actions that repeat at regular intervals."
  },
  {
    "id": "weekday_frequency",
    "label": "Weekday Frequency",
    "expressions": [
      "every Monday",
      "every Tuesday",
      "every Wednesday",
      "every Thursday",
      "every Friday",
      "every Saturday",
      "every Sunday"
    ],
    "allowedTenses": [
      "present_simple",
      "simple_past"
    ],
    "excludedVerbs": {
      "present_simple": [
        "sleep"
      ]
    },
    "context": "recurring_action",
    "note": "Used to describe actions that repeat on a specific weekday."
  },
  {
    "id": "weekend_daypart_frequency",
    "label": "Weekend Daypart Frequency",
    "expressions": [
      "on weekend afternoons",
      "on weekend evenings",
      "on weekend mornings"
    ],
    "allowedTenses": [
      "present_simple",
      "simple_past"
    ],
    "excludedVerbs": {
      "present_simple": [
        "sleep"
      ]
    },
    "context": "recurring_action",
    "note": "Used to describe actions that repeat on specific parts of the weekend."
  },
  {
    "id": "weekday_daypart_frequency",
    "label": "Weekday Daypart Frequency",
    "expressions": [
      "every Monday morning",
      "every Monday night",
      "every Monday afternoon",
      "every Monday evening"
    ],
    "allowedTenses": [
      "present_simple",
      "simple_past"
    ],
    "excludedVerbs": {
      "present_simple": [
        "sleep"
      ]
    },
    "context": "recurring_action",
    "note": "Used to describe actions that repeat on a specific weekday and part of day."
  },
  {
    "id": "yearly_frequency",
    "label": "Yearly Frequency",
    "expressions": [
      "every year"
    ],
    "allowedTenses": [
      "present_simple",
      "past_continuous"
    ],
    "excludedVerbs": {
      "present_simple": [
        "study"
      ]
    },
    "context": "yearly_repetition",
    "note": "Used to describe actions that repeat once a year."
  },
  {
    "id": "once_daily",
    "label": "Once Daily",
    "expressions": [
      "once a day"
    ],
    "allowedTenses": [
      "present_simple"
    ],
    "context": "repeated_action",
    "note": "Used to describe actions that occur once per day."
  },
  {
    "id": "repeated_frequency",
    "label": "Repeated Frequency",
    "expressions": [
      "once a week",
      "twice a week",
      "three times a month",
      "one morning a week",
      "one afternoon a week",
      "one evening a week",
      "one night a week"
    ],
    "allowedTenses": [
      "present_simple"
    ],
    "excludedVerbs": {
      "present_simple": [
        "sleep"
      ]
    },
    "context": "repeated_action",
    "note": "Used to specify how often an action is repeated."
  },
  {
    "id": "specific_future",
    "label": "Specific Future Time",
    "expressions": [
      "tomorrow",
      "next week",
      "next month",
      "next year",
      "next Monday",
      "next weekend"
    ],
    "allowedTenses": [
      "simple_future",
      "present_continuous",
      "present_simple"
    ],
    "allowedVerbs": {
      "present_simple": [
        "leave",
        "depart",
        "start",
        "open",
        "arrive",
        "begin",
        "close",
        "finish"
      ]
    },
    "excludedVerbs": {
      "present_simple": [
        "sleep"
      ],
      "present_continuous": [
        "study"
      ]
    },
    "context": "planned_future_event",
    "note": "Used for future events, predictions, arrangements and fixed schedules."
  },
  {
    "id": "currently",
    "label": "Currently",
    "expressions": [
      "currently"
    ],
    "midExpressions": [
      "currently"
    ],
    "allowedTenses": [
      "present_continuous"
    ],
    "context": "current_situation",
    "excludedVerbs": {
      "present_continuous": [
        "know",
        "want",
        "need",
        "understand",
        "prefer",
        "believe",
        "like",
        "love",
        "hate",
        "remember",
        "mean",
        "own",
        "belong",
        "have"
      ]
    },
    "note": "Used to describe actions happening at the present moment and states or situations that are currently true."
  },
  {
    "id": "present_moment",
    "label": "Present Moment",
    "expressions": [
      "right now",
      "at the moment",
      "at present"
    ],
    "allowedTenses": [
      "present_continuous",
      "present_simple"
    ],
    "context": "current_situation",
    "allowedVerbs": {
      "present_simple": [
        "need",
        "want",
        "know",
        "understand",
        "prefer",
        "believe",
        "like",
        "love",
        "hate",
        "remember",
        "mean",
        "own",
        "belong",
        "have"
      ]
    },
    "excludedVerbs": {
      "present_continuous": [
        "know",
        "want",
        "need",
        "understand",
        "prefer",
        "believe",
        "like",
        "love",
        "hate",
        "remember",
        "mean",
        "own",
        "belong",
        "have"
      ]
    },
    "note": "Used to describe actions happening at the present moment and states or situations that are currently true."
  },
  {
    "id": "current_reference",
    "label": "Current Reference",
    "expressions": [
      "as of now",
      "as of today",
      "as of this moment"
    ],
    "allowedTenses": [
      "present_simple",
      "present_perfect"
    ],
    "context": "current_status",
    "allowedVerbs": {
      "present_simple": [
        "know",
        "have",
        "own",
        "believe",
        "need",
        "want"
      ],
      "present_perfect": [
        "complete",
        "finish",
        "change",
        "update",
        "receive",
        "achieve"
      ],
      "present_perfect_continuous": [
        "work",
        "study",
        "develop",
        "learn",
        "wait",
        "prepare"
      ]
    },
    "note": "Used to describe current status, changes and situations up to the present reference point."
  },
  {
    "id": "past_deadline",
    "label": "Past Deadline",
    "expressions": [
      "by yesterday",
      "by last night",
      "by last Monday",
      "by last weekend",
      "by last week",
      "by last month",
      "by last year"
    ],
    "allowedTenses": [
      "past_perfect"
    ],
    "context": "past_action_completion",
    "note": "Used to indicate that an action was completed before a specific point in the past."
  },
  {
    "id": "previously",
    "label": "Previously",
    "expressions": [
      "previously"
    ],
    "midExpressions": [
      "previously"
    ],
    "allowedTenses": [
      "simple_past",
      "past_continuous"
    ],
    "context": "past_action_reference",
    "note": "Used to refer to an action or situation that occurred in the past."
  },
  {
    "id": "completion_status",
    "label": "Completion Status",
    "expressions": [
      "already"
    ],
    "midExpressions": [
      "already"
    ],
    "allowedTenses": [
      "present_perfect",
      "present_perfect_continuous",
      "past_perfect"
    ],
    "context": "completed_action",
    "note": "Used to indicate that an action has been completed before now or before a specific point in the past."
  },
  {
    "id": "recent_completion",
    "label": "Recent Completion",
    "expressions": [
      "just"
    ],
    "allowedTenses": [
      "present_perfect",
      "present_perfect_continuous"
    ],
    "midExpressions": [
      "just"
    ],
    "context": "recently_completed_action",
    "note": "Used to indicate that an action has happened very recently or that an activity has just been taking place."
  },
  {
    "id": "incomplete_status",
    "label": "Incomplete Status",
    "expressions": [
      "yet"
    ],
    "allowedTenses": [
      "present_perfect",
      "present_perfect_continuous"
    ],
    "context": "incomplete_action",
    "note": "Used to indicate that an action has not been completed up to the present moment, often in negative sentences or questions.",
    "polarity": [
      "negative",
      "question"
    ]
  },
  {
    "id": "current_period",
    "label": "Current Period",
    "expressions": [
      "today",
      "this week",
      "this month",
      "this year"
    ],
    "allowedTenses": [
      "present_continuous",
      "present_perfect",
      "present_perfect_continuous",
      "simple_past"
    ],
    "context": "current_time_reference",
    "note": "Used to refer to a time period that includes the present moment, allowing actions that are ongoing, completed or repeated within that period."
  },
  {
    "id": "current_period_intensity",
    "label": "Current Period Intensity",
    "expressions": [
      "a lot this week",
      "a lot this month"
    ],
    "allowedTenses": [
      "present_continuous",
      "present_perfect",
      "present_perfect_continuous",
      "simple_past"
    ],
    "context": "current_time_reference",
    "note": "Used to describe a high amount of activity within the current time period."
  },
  {
    "id": "specific_past",
    "label": "Specific Past Time",
    "expressions": [
      "yesterday",
      "last night",
      "last Monday",
      "last weekend",
      "last week",
      "last month",
      "last year",
      "in 2010",
      "in the 90s",
      "in the 20th century"
    ],
    "allowedTenses": [
      "simple_past",
      "past_continuous"
    ],
    "context": "completed_past_event",
    "note": "Used to refer to a specific time or completed period in the past."
  },
  {
    "id": "general_past",
    "label": "General Past Reference",
    "expressions": [
      "in the past"
    ],
    "allowedTenses": [
      "simple_past"
    ],
    "context": "general_past_reference",
    "note": "Used to refer to a general time in the past without specifying a particular date or period."
  },
  {
    "id": "starting_point",
    "label": "Starting Point",
    "expressions": [
      "since 2020",
      "since Monday",
      "since last year",
      "since the beginning of the month"
    ],
    "allowedTenses": [
      "present_perfect_continuous",
      "present_perfect",
      "past_perfect_continuous"
    ],
    "context": "continuing_from_past",
    "note": "Used to indicate when an action or situation began and continues up to a reference point."
  },
  {
    "id": "future_deadline",
    "label": "Future Deadline",
    "expressions": [
      "by next week",
      "by the end of the month",
      "by the end of the year"
    ],
    "allowedTenses": [
      "simple_future",
      "future_perfect",
      "future_perfect_continuous"
    ],
    "excludedVerbs": {
      "simple_future": [
        "sleep"
      ],
      "future_perfect": [
        "sleep"
      ],
      "future_perfect_continuous": [
        "sleep"
      ]
    },
    "context": "future_action_completion",
    "note": "Used to indicate that an action should be completed before a specific point in the future."
  },
  {
    "id": "future_reference_short",
    "label": "Future Reference",
    "expressions": [
      "tomorrow at eight",
      "this time next week",
      "in two hours"
    ],
    "allowedTenses": [
      "simple_future",
      "future_continuous",
      "present_continuous",
      "future_perfect_continuous"
    ],
    "excludedVerbs": {
      "present_continuous": [
        "study"
      ]
    },
    "context": "future_time_reference",
    "note": "Used to locate an event or action at a particular point in the future."
  },
  {
    "id": "future_reference_long",
    "label": "Future Reference",
    "expressions": [
      "in three days",
      "in a week",
      "in a month",
      "in a year"
    ],
    "allowedTenses": [
      "simple_future",
      "future_continuous",
      "present_continuous",
      "future_perfect_continuous"
    ],
    "excludedVerbs": {
      "present_continuous": [
        "study"
      ]
    },
    "context": "future_time_reference",
    "note": "Used to locate an event or action at a particular point in the future."
  }
]
