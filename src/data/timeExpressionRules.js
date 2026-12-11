export var timeExpressionRules = {
  "sleep_daily": {
    "expressions": {
      "global": {
        "excludedVerbs": [
          "sleep"
        ],
        "notCompatibleWithDurationCategories": [
          "daily_duration_long", "general_duration_long", "general_duration_short", "specific_time_of_day", "past_duration",
          "occurrence_frequency"
        ],
        "requiresComplement": {
          "allowedVerbs": ["study", "learn"]
        }
      }
    }
  },
  "daily_frequency": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_long",
          "specific_time_of_day",
          "occurrence_frequency"
        ]
      }
    }
  },
  "time_of_day": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day",
          "general_duration_short",
          "general_duration_long",
          "occurrence_frequency"
        ]
      }
    },
    "at_night": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day"
        ],
        "durationAfterTime": [
          "general_duration_short",
          "general_duration_long",
          "daily_duration_long"
        ]
      }
    }
  },
  "time_of_day_habitual": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day",
          "general_duration_short",
          "occurrence_frequency"
        ]
      }
    }
  },
  "periodic_frequency": {
    "every_month": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_long",
          "daily_duration_short",
          "past_duration",
          "specific_time_of_day",
          "occurrence_frequency"
        ]
      }
    },
    "every_two_days": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_long",
          "general_duration_long",
          "general_duration_short",
          "specific_time_of_day",
          "occurrence_frequency",
          "past_duration"
        ]
      }
    },
    "every_other_night": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_long",
          "general_duration_long",
          "general_duration_short",
          "specific_time_of_day",
          "occurrence_frequency",
          "past_duration"
        ]
      }
    },
    "every_week": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_short",
          "general_duration_long",
          "past_duration",
          "specific_time_of_day",
          "general_duration_short",
          "occurrence_frequency"
        ]
      }
    },
    "every_weekend": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short",
          "daily_duration_short",
          "past_duration",
          "specific_time_of_day",
          "occurrence_frequency",
        ]
      }
    },
  },
  "weekday_frequency": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_long",
          "general_duration_long",
          "general_duration_short",
          "specific_time_of_day",
          "occurrence_frequency",
          "past_duration"
        ],
        "notCompatibleWithDurationIds": [
          "for_a_week"
        ],
      }
    }
  },
  "weekend_daypart_frequency": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day",
          "general_duration_short",
          "occurrence_frequency"
        ],
        "durationAfterTime": [
          "general_duration_short",
          "general_duration_long"
        ]
      }
    }
  },
  "weekday_daypart_frequency": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day",
          "occurrence_frequency",
          "general_duration_short"
        ],
        "durationAfterTime": [
          "general_duration_long"
        ]
      },
      "present_simple": {
        "requiresComplement": {
          "allowedVerbs": ["study", "learn"]
        }
      }
    }
  },
  "once_daily": {
    "expressions": {
      "global": {
        "excludedVerbs": [
          "sleep"
        ],
        "notCompatibleWithDurationCategories": [
          "daily_duration_long",
          "specific_time_of_day",
          "occurrence_frequency"
        ]
      }
    }
  },
  "repeated_frequency": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_short",
          "specific_time_of_day",
          "occurrence_frequency"
        ]
      }
    }
  },
  "specific_future": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "specific_time_of_day"
        ]
      }
    }
  },
  "present_moment": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "specific_time_of_day"
        ]
      }
    }
  },
  "current_reference": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "specific_time_of_day"
        ]
      }
    }
  },
  "currently": {
    "currently": {
      "global": {
        "notCompatibleWithDuration": true
      },
      "present_simple": {
        "requiresComplement": true
      }
    }
  },
  "current_period": {
    "today": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short",
          "past_duration"
        ]
      }
    },
    "this_month": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "past_duration"
        ],
        "requiresComplement": {
          "allowedVerbs": ["study", "learn"]
        }
      }
    },
    "this_week": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "general_duration_long"
        ],
        "notCompatibleWithDurationIds": [
          "for_a_week"
        ],
        "requiresComplement": {
          "allowedVerbs": ["study", "learn"]
        }
      }
    },
    "this_year": {
      "global": {
        "requiresComplement": {
          "allowedVerbs": ["study", "learn"]
        },
        "notCompatibleWithDurationIds": [
          "all_afternoon"
        ],
        "notCompatibleWithDurationCategories": [
          "past_duration"
        ]
      }
    }
  },
  "current_period_intensity": {
    "expressions": {
      "global": {
        "notCompatibleWithDuration": true
      }
    }
  },
  "general_past": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day",
          "daily_duration_short",
          "daily_duration_long",
          "general_duration_short",
          "general_duration_long"
        ]
      }
    }
  },
  "specific_past": {
    "last_night": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short",
          "past_duration",
          "specific_time_of_day"
        ]
      }
    },
    "all_last_night": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short",
          "past_duration",
          "specific_time_of_day"
        ]
      }
    },
    "yesterday": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short",
          "specific_time_of_day",
          "past_duration"
        ]
      }
    },
    "last_week": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short",
          "past_duration",
          "specific_time_of_day"
        ]
      }
    },
    "last_weekend": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short",
          "specific_time_of_day",
          "past_duration"
        ]
      }
    },
    "last_monday": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short",
          "specific_time_of_day"
        ]
      }
    },
    "last_month": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "past_duration",
          "specific_time_of_day"
        ]
      }
    },
    "in_the_20th_century":{
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day"
        ]
      }
    },
    "in_the_90s": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day"
        ]
      }
    },
    "in_2010": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day"
        ]
      }
    },
    "last_year": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day"
        ]
      }
    }
  },
  "future_deadline": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_short"
        ]
      }
    }
  },
  "future_reference_short": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_long"
        ]
      }
    }
  },
  "future_reference_long": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_short"
        ]
      }
    }
  },
  "previously":{
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day"
        ]
      },
      "past_continuous": {
        "notCompatibleWithDurationIds": [
          "for_several_months"
        ]
      },
    }
  },
  "yearly_frequency":{
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "past_duration",
          "specific_time_of_day",
          "general_duration_short",
          "occurrence_frequency"
        ],
        "notCompatibleWithDurationIds": [
          "for_a_long_time"
        ]
      },
    }
  }
}

