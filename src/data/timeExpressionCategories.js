var WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
var DAYPARTS = ["morning", "night", "afternoon", "evening"]

export const timeExpressionCategories = [
  {
    "id": "sleep_daily",
    "label": "Daily Frequency",
    "expressions": [
      "every night",
      "every day"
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
      "every evening"
    ],
    "context": "daily_repetition",
    "note": "Used to describe habits and actions that occur regularly or multiple times within a single day."
  },
  {
    "id": "daily_count_frequency",
    "label": "Daily Count Frequency",
    "expressions": [
      "twice a day"
    ],
    "context": "daily_repetition",
    "note": "Used to describe actions that occur a specific number of times within a single day."
  },
  {
    "id": "time_of_day_habitual",
    "label": "Time of Day (Habitual)",
    "expressions": [
      "in the evenings",
      "in the afternoons",
      "in the mornings"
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
    "context": "recurring_action",
    "note": "Used to describe actions that repeat at regular intervals."
  },
  {
    "id": "weekday_frequency",
    "label": "Weekday Frequency",
    "expressions": WEEKDAYS.map(function (day) { return "every " + day }),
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
    "context": "recurring_action",
    "note": "Used to describe actions that repeat on specific parts of the weekend."
  },
  {
    "id": "weekday_daypart_frequency",
    "label": "Weekday Daypart Frequency",
    "expressions": WEEKDAYS.flatMap(function (day) {
      return DAYPARTS.map(function (part) { return "every " + day + " " + part })
    }),
    "context": "recurring_action",
    "note": "Used to describe actions that repeat on a specific weekday and part of day."
  },
  {
    "id": "yearly_frequency",
    "label": "Yearly Frequency",
    "expressions": [
      "every year"
    ],
    "context": "yearly_repetition",
    "note": "Used to describe actions that repeat once a year."
  },
  {
    "id": "special_occasions",
    "label": "Special Occasions",
    "expressions": [
      "on Thanksgiving every year",
      "on Christmas every year",
      "on New Year's Eve every year"
    ],
    "context": "annual_occasion",
    "note": "Annual events tied to a specific holiday or occasion."
  },
  {
    "id": "once_daily",
    "label": "Once Daily",
    "expressions": [
      "once a day"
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
      "three times a month"
    ],
    "context": "repeated_action",
    "note": "Used to specify numeric repetition frequencies."
  },
  {
    "id": "weekly_daypart_once",
    "label": "Weekly Daypart (Once)",
    "expressions": [
      "one morning every week",
      "one afternoon every week",
      "one evening every week",
      "one night every week"
    ],
    "context": "repeated_action",
    "note": "Used to describe an action that happens once a week in a specific part of the day."
  },
  {
    "id": "specific_future",
    "label": "Specific Future Time",
    "expressions": [
      "tomorrow",
      "next week",
      "next month",
      "next year",
      "next weekend"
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
    "context": "planned_future_event",
    "note": "Used for future events, predictions, arrangements and fixed schedules."
  },
  {
    "id": "specific_future_weekday",
    "label": "Specific Future Weekday",
    "expressions": WEEKDAYS.map(function (day) { return "next " + day }),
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
    "context": "current_situation",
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
        "belong"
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
    "context": "current_status",
    "allowedVerbs": {
      "present_simple": [
        "know",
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
      "by last weekend",
      "by last week",
      "by last month",
      "by last year"
    ],
    "context": "past_action_completion",
    "note": "Used to indicate that an action was completed before a specific point in the past."
  },
  {
    "id": "past_deadline_weekday",
    "label": "Past Deadline Weekday",
    "expressions": WEEKDAYS.map(function (day) { return "by last " + day }),
    "context": "past_action_completion",
    "note": "Used to indicate that an action was completed before a specific weekday in the past."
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
    "context": "completed_action",
    "note": "Used to indicate that an action has been completed before now or before a specific point in the past."
  },
  {
    "id": "recent_completion",
    "label": "Recent Completion",
    "expressions": [
      "just"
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
    "context": "incomplete_action",
    "note": "Used to indicate that an action has not been completed up to the present moment, often in negative sentences or questions."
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
    "context": "current_time_reference",
    "note": "Used to describe a high amount of activity within the current time period."
  },
  {
    "id": "specific_past",
    "label": "Specific Past Time",
    "expressions": [
      "yesterday",
      "last night",
      "last weekend",
      "last week",
      "last month",
      "last year",
      "in 2010",
      "in the 90s",
      "in the 20th century"
    ],
    "context": "completed_past_event",
    "note": "Used to refer to a specific time or completed period in the past."
  },
  {
    "id": "specific_past_weekday",
    "label": "Specific Past Weekday",
    "expressions": WEEKDAYS.map(function (day) { return "last " + day }),
    "context": "completed_past_event",
    "note": "Used to refer to a specific weekday in the past."
  },
  {
    "id": "general_past",
    "label": "General Past Reference",
    "expressions": [
      "in the past"
    ],
    "context": "general_past_reference",
    "note": "Used to refer to a general time in the past without specifying a particular date or period."
  },
  {
    "id": "starting_point",
    "label": "Starting Point",
    "expressions": [
      "since 2020",
      "since last year",
      "since the beginning of the month"
    ],
    "context": "continuing_from_past",
    "note": "Used to indicate when an action or situation began and continues up to a reference point."
  },
  {
    "id": "starting_point_weekday",
    "label": "Starting Point Weekday",
    "expressions": WEEKDAYS.map(function (day) { return "since " + day }),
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
    "context": "future_time_reference",
    "note": "Used to locate an event or action at a particular point in the future."
  }
]
