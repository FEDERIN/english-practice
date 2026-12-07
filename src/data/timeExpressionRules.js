export var timeExpressionRules = {
  "sleep_daily": {
    "expressions": {
      "global": {
        "excludedVerbs": [
          "sleep"
        ],
        "notCompatibleWithDurationCategories": [
          "daily_duration_long"
        ]
      }
    }
  },
  "daily_frequency": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_long"
        ]
      }
    }
  },
  "periodic_frequency": {
    "every_month": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_long",
          "daily_duration_short"
        ]
      }
    },
    "every_two_days": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_long"
        ]
      }
    },
    "every_monday": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_long"
        ]
      }
    },
    "every_week": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_short"
        ]
      }
    },
    "every_weekend": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_short"
        ]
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
          "daily_duration_long"
        ]
      }
    }
  },
  "repeated_frequency": {
    "expressions": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "daily_duration_short"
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
          "general_duration_short"
        ]
      }
    },
    "this_month": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long"
        ],
        "requiresComplement": {
          "allowedVerbs": ["study", "learn"]
        }
      }
    },
    "this_week": {
      "global": {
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
        }
      }
    }
  },
  "specific_past": {
    "last_night": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short"
        ],
        "notCompatibleWithDurationIds": [
          "all_afternoon"
        ]
      }
    },
    "yesterday": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short"
        ]
      }
    },
    "last_week": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short"
        ]
      }
    },
    "last_weekend": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short"
        ]
      }
    },
    "last_monday": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long",
          "general_duration_short"
        ]
      }
    },
    "last_month": {
      "global": {
        "notCompatibleWithDurationCategories": [
          "general_duration_long"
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
  }
}

