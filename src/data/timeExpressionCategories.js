export const timeExpressionCategories = [
  {
    id: "sleep_daily",
    label: "Daily Frequency",
    expressions: ["every night", "every day"],
    allowedTenses: ["present_simple", "past_continuous"],
    expressionRules: {
      expressions: {
        global: {
          excludedVerbs: ['sleep'],
          notCompatibleWithDurationCategories: ["daily_duration_long"],
        },
      }
    },
    context: "habitual_action",
    note: "Used to describe habits and daily routines.",
  },
  {
    id: "daily_frequency",
    label: "Daily Frequency",
    expressions: [
      "every morning",
      "every afternoon",
      "every evening",
      "twice a day",
    ],
    allowedTenses: ["present_simple"],
    excludedVerbs: {
      present_simple: ["sleep"],
    },
    expressionRules: {
      expressions:{
        global: {
          notCompatibleWithDurationCategories: ["daily_duration_long"]
        }
      },
    },
    context: "daily_repetition",
    note: "Used to describe habits and actions that occur regularly or multiple times within a single day.",
  },
  {
    id: "periodic_frequency",
    label: "Periodic Frequency",
    expressions: [
      "every week",
      "every month",
      "every two days",
      "every Monday",
      "every weekend",
    ],
    allowedTenses: ["present_simple", "past_continuous"],
    excludedVerbs: {
      present_simple: ["sleep"],
    },
    expressionRules: {
      every_month: {
        global: {
          notCompatibleWithDurationCategories: [
            "daily_duration_long",
            "daily_duration_short",
          ],
        },
      },
      every_two_days: {
        global: {
          notCompatibleWithDuration: [
            "daily_duration_long"
          ]
        }
      },
      every_monday: {
        global: {
          notCompatibleWithDuration: [
            "daily_duration_long"
          ]
        }
      },
      every_week: {
        global: {
          notCompatibleWithDuration: [
            "daily_duration_short"
          ]
        }
      },
      every_weekend: {
        global: {
          notCompatibleWithDuration: [
            "daily_duration_short"
          ]
        }
      }
    },
    context: "recurring_action",
    note: "Used to describe actions that repeat at regular intervals.",
  },
  {
    id: "yearly_frequency",
    label: "Yearly Frequency",
    expressions: [
      "every year"
    ],
    allowedTenses: ["present_simple", "past_continuous"],
    excludedVerbs: {
      present_simple: ["study"],
    },
    context: "yearly_repetition",
    note: "Used to describe actions that repeat once a year.",
  },
  {
    id: "once_daily",
    label: "Once Daily",
    expressions: ["once a day"],
    allowedTenses: ["present_simple"],
    expressionRules: {
      expressions: {
        global: {
          excludedVerbs: ['sleep'],
          notCompatibleWithDurationCategories: ["daily_duration_long"],
        },
      }
    },
    context: "repeated_action",
    note: "Used to describe actions that occur once per day.",
  },
  {
    id: "repeated_frequency",
    label: "Repeated Frequency",
    expressions: ["twice a week", "three times a month"],
    allowedTenses: ["present_simple"],
    excludedVerbs: {
      present_simple: ["sleep"],
    },
    expressionRules: {
      expressions:{
        global: {
          notCompatibleWithDurationCategories: ["daily_duration_short"]
        }
      },
    },
    context: "repeated_action",
    note: "Used to specify how often an action is repeated.",
  },
  {
    id: "specific_future",
    label: "Specific Future Time",
    expressions: [
      "tomorrow",
      "next week",
      "next month",
      "next year",
      "next Monday",
      "next weekend",
    ],
    allowedTenses: ["simple_future", "present_continuous", "present_simple"],
    allowedVerbs: {
      present_simple: [
        "leave",
        "depart",
        "start",
        "open",
        "arrive",
        "begin",
        "close",
        "finish",
      ],
    },
    excludedVerbs: {
      present_simple: ["sleep"],
      present_continuous: ["study"],
    },
    context: "planned_future_event",
    note: "Used for future events, predictions, arrangements and fixed schedules.",
  },
  {
    id: "currently",
    label: "Currently",
    expressions: ["currently"],
    midExpressions: ["currently"],
    allowedTenses: ["present_continuous"],
    expressionRules: {
      currently: {
        global: {
          notCompatibleWithDuration: true,
        },
        present_simple: {
          requiresComplement: true,
        },
      },
    },
    context: "current_situation",
    excludedVerbs: {
      present_continuous: [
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
        "have",
      ]
    },
    note: "Used to describe actions happening at the present moment and states or situations that are currently true.",
  },
  {
    id: "present_moment",
    label: "Present Moment",
    expressions: ["right now", "at the moment", "at present"],
    allowedTenses: ["present_continuous", "present_simple"],
    context: "current_situation",
    allowedVerbs: {
      present_simple: [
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
        "have",
      ],
    },
    excludedVerbs: {
      present_continuous: [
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
        "have",
      ],
    },
    note: "Used to describe actions happening at the present moment and states or situations that are currently true.",
  },
  {
    id: "current_reference",
    label: "Current Reference",
    expressions: ["as of now", "as of today", "as of this moment"],
    allowedTenses: ["present_simple", "present_perfect"],
    context: "current_status",
    allowedVerbs: {
      present_simple: ["know", "have", "own", "believe", "need", "want"],
      present_perfect: [
        "complete",
        "finish",
        "change",
        "update",
        "receive",
        "achieve",
      ],
      present_perfect_continuous: [
        "work",
        "study",
        "develop",
        "learn",
        "wait",
        "prepare",
      ],
    },
    note: "Used to describe current status, changes and situations up to the present reference point.",
  },
  {
    id: "past_deadline",
    label: "Past Deadline",
    expressions: [
      "by yesterday",
      "by last night",
      "by last Monday",
      "by last weekend",
      "by last week",
      "by last month",
      "by last year",
    ],
    allowedTenses: ["past_perfect"],
    context: "past_action_completion",
    note: "Used to indicate that an action was completed before a specific point in the past.",
  },
  {
    id: "past_reference",
    label: "Past Reference",
    expressions: ["previously"],
    midExpressions: ["previously"],
    allowedTenses: ["simple_past", "past_continuous"],
    context: "past_action_reference",
    note: "Used to refer to an action or situation that occurred in the past.",
  },
  {
    id: "completion_status",
    label: "Completion Status",
    expressions: ["already"],
    midExpressions: ["already"],
    allowedTenses: [
      "present_perfect",
      "present_perfect_continuous",
      "past_perfect",
    ],
    context: "completed_action",
    note: "Used to indicate that an action has been completed before now or before a specific point in the past.",
  },
  {
    id: "recent_completion",
    label: "Recent Completion",
    expressions: ["just"],
    allowedTenses: ["present_perfect", "present_perfect_continuous"],
    midExpressions: ["just"],
    context: "recently_completed_action",
    note: "Used to indicate that an action has happened very recently or that an activity has just been taking place.",
  },
  {
    id: "incomplete_status",
    label: "Incomplete Status",
    expressions: ["yet"],
    allowedTenses: ["present_perfect", "present_perfect_continuous"],
    context: "incomplete_action",
    note: "Used to indicate that an action has not been completed up to the present moment, often in negative sentences or questions.",
    polarity: ["negative", "question"],
  },
  {
    id: "current_period",
    label: "Current Period",
    expressions: ["today", "this week", "this month", "this year"],
    allowedTenses: [
      "present_continuous",
      "present_perfect",
      "present_perfect_continuous",
      "simple_past",
    ],
    expressionRules: {
      today: {
        global: {
          notCompatibleWithDurationCategories: ["general_duration_long", "general_duration_short"],
        }
      },
      this_month:{
        global: {
          notCompatibleWithDurationCategories: ["general_duration_long"]
        }
      },
      this_week:{
        global: {
          notCompatibleWithDurationIds: ["for_a_week"]
        }
      }
    },
    context: "current_time_reference",
    note: "Used to refer to a time period that includes the present moment, allowing actions that are ongoing, completed or repeated within that period.",
  },
  {
    id: "specific_past",
    label: "Specific Past Time",
    expressions: [
      "yesterday",
      "last night",
      "last Monday",
      "last weekend",
      "last week",
      "last month",
      "last year",
      "in 2010",
      "in the 90s",
      "in the 20th century",
    ],
    allowedTenses: ["simple_past", "past_continuous"],
    expressionRules: {
      last_night: {
        global: {
          notCompatibleWithDurationCategories: ["general_duration_long", "general_duration_short"],
          notCompatibleWithDurationIds: ["all_afternoon"]
        },
      },
      yesterday: {
        global: {
          notCompatibleWithDurationCategories: ["general_duration_long", "general_duration_short"],
        }
      },
      last_week: {
        global: {
          notCompatibleWithDurationCategories: ["general_duration_long", "general_duration_short"],
        }
      },
      last_weekend: {
        global: {
          notCompatibleWithDurationCategories: ["general_duration_long", "general_duration_short"],
        }
      },
      last_monday:{
        global: {
          notCompatibleWithDurationCategories: ["general_duration_long", "general_duration_short"],
        }
      },
      last_month:{
        global: {
          notCompatibleWithDurationCategories: ["general_duration_long"],
        }
      }
    },
    context: "completed_past_event",
    note: "Used to refer to a specific time or completed period in the past.",
  },
  {
    id: "general_past",
    label: "General Past Reference",
    expressions: ["in the past"],
    allowedTenses: ["simple_past"],
    context: "general_past_reference",
    note: "Used to refer to a general time in the past without specifying a particular date or period.",
  },
  {
    id: "starting_point",
    label: "Starting Point",
    expressions: [
      "since 2020",
      "since Monday",
      "since last year",
      "since the beginning of the month",
    ],
    allowedTenses: [
      "present_perfect_continuous",
      "present_perfect",
      "past_perfect_continuous",
    ],
    context: "continuing_from_past",
    note: "Used to indicate when an action or situation began and continues up to a reference point.",
  },
  {
    id: "future_deadline",
    label: "Future Deadline",
    expressions: [
      "by next week",
      "by the end of the month",
      "by the end of the year",
    ],
    allowedTenses: [
      "simple_future",
      "future_perfect",
      "future_perfect_continuous",
    ],
    excludedVerbs: {
      simple_future: ["sleep"],
      future_perfect: ["sleep"],
      future_perfect_continuous: ["sleep"],
    },
    expressionRules: {
      expressions: {
        global: {
          notCompatibleWithDurationCategories: ["daily_duration_short"],
        },
      }
    },
    context: "future_action_completion",
    note: "Used to indicate that an action should be completed before a specific point in the future.",
  },
  {
    id: "future_reference_short",
    label: "Future Reference",
    expressions: [
      "tomorrow at eight",
      "this time next week",
      "in two hours",
    ],
    allowedTenses: ["simple_future", "future_continuous", "present_continuous", "future_perfect_continuous"],
    excludedVerbs: {
      present_continuous: ["study"],
    },
    expressionRules: {
      expressions: {
        global: {
          notCompatibleWithDurationCategories: ["daily_duration_long"],
        },
      }
    },
    context: "future_time_reference",
    note: "Used to locate an event or action at a particular point in the future.",
  },
  {
    id: "future_reference_long",
    label: "Future Reference",
    expressions: [
      "in three days",
      "in a week",
      "in a month",
      "in a year",
    ],
    allowedTenses: ["simple_future", "future_continuous", "present_continuous", "future_perfect_continuous"],
    excludedVerbs: {
      present_continuous: ["study"],
    },
    expressionRules: {
      expressions: {
        global: {
          notCompatibleWithDurationCategories: ["daily_duration_short"],
        },
      }
    },
    context: "future_time_reference",
    note: "Used to locate an event or action at a particular point in the future.",
  },
];
