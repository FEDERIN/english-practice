export var timeExpressionRules = {
  "incomplete_status": {
    "expressions": {
      "global": {
        "polarity": ["negative", "question"]
      }
    }
  },
  "completion_status": {
    "expressions": {
      "global": {
        "polarity": ["affirmative", "question"]
      }
    }
  },
  "sleep_daily": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categoriesVerb": {
              "sleep": [
                "daily_duration_long"
              ]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short"
            ]
          }
        },
        "complement": {
          "required": {
            "verbs": [
              "study",
              "learn"
            ]
          }
        }
      }
    }
  },
  "daily_frequency": {
    "expressions": {
      "present_simple":{
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium",
              "daily_duration_short",
              "general_duration_long"
            ]
          },
          "order": {
            "either": [
              "general_duration_long"
            ]
          }
        }
      },
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long"
            ]
          },
          "order": {
            "after": ["general_duration_short"],
            "either": [
              "general_duration_long"
            ]
          }
        }
      }
    }
  },
  "daily_count_frequency": {
    "expressions": {
      "present_simple": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short",
              "general_duration_long"
            ]
          }
        }
      },
      "global": {
        "polarity": ["affirmative", "question"],
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long"
            ]
          },
          "order": {
            "after": [
              "general_duration_short",
              "general_duration_long"
            ]
          }
        }
      }
    }
  },
  "time_of_day": {
    "expressions": {
      "present_simple": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_an_hour", "for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short"
            ]
          }
        }
      },
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_an_hour", "for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short"
            ]
          }
        }
      }
    },
    "at_night": {
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long",
              "occurrence_frequency"
            ]
          },
          "order": {
            "after": [
              "general_duration_short",
              "general_duration_long"
            ]
          }
        }
      }
    }
  },
  "time_of_day_habitual": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short",
              "general_duration_long"
            ]
          },
          "order": {
            "either": [
              "general_duration_long"
            ]
          }
        }
      }
    }
  },
  "periodic_frequency": {
    "every_month": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "general_duration_long"
            ]
          },
          "excludeIds": [
            "for_several_months",
          ]
        }
      }
    },
    "every_two_days": {
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short"
            ]
          }
        }
      }
    },
    "every_other_night": {
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short"
            ]
          }
        }
      }
    },
    "every_week": {
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_two_hours", "for_an_hour"]
            },
            "categories": [
              "daily_duration_long"
            ]
          }
        }
      }
    },
    "every_weekend": {
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_two_hours", "for_an_hour"]
            },
            "categories": [
              "daily_duration_long"
            ]
          }
        }
      }
    }
  },
  "weekday_frequency": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short"
            ]
          },
          "excludeIds": [
            "for_a_week"
          ]
        }
      }
    }
  },
  "weekend_daypart_frequency": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short",
              "general_duration_long"
            ]
          },
          "order": {
            "after": [
              "general_duration_long"
            ]
          }
        }
      }
    }
  },
  "weekday_daypart_frequency": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_an_hour", "for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short",
              "general_duration_long"
            ]
          },
          "order": {
            "after": [
              "general_duration_long"
            ]
          }
        }
      },
      "present_simple": {
        "complement": {
          "required": {
            "verbs": [
              "study",
              "learn"
            ]
          }
        }
      }
    }
  },
  "once_daily": {
    "expressions": {
      "global": {
        "polarity": ["affirmative", "question"],
        "appliesTo": {
          "notVerbs": [
            "sleep"
          ]
        },
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short",
              "past_duration"
            ]
          },
          "order": {
            "either": [
              "daily_duration_medium", "daily_duration_short"
            ]
          }
        }
      }
    }
  },
  "repeated_frequency": {
    "expressions": {
      "global": {
        "polarity": ["affirmative", "question"],
        "duration": {
          "compatible": {
            categoriesVerb:{
              study: ["daily_duration_medium"],
              run: ["daily_duration_short"]
            },
            "categories": [
              "general_duration_long",
              "past_duration"
            ]
          }
        }
      }
    }
  },
  "weekly_daypart_once": {
    "expressions": {
      "global": {
        "polarity": ["affirmative", "question"],
        "duration": {
          "compatible": {
            "idsVerb": {
              "run": ["for_an_hour", "for_30_minutes", "for_15_minutes", "for_a_few_minutes"]
            },
            "categories": [
              "daily_duration_medium", "daily_duration_short",
              "past_duration"
            ]
          },
          "excludeIds": [
            "for_a_few_minutes"
          ]
        }
      }
    }
  },
  "specific_future": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long",
              "past_duration",
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  },
  "specific_future_weekday": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long",
              "past_duration",
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  },
  "present_moment": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": false
        }
      }
    }
  },
  "current_reference": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long",
              "past_duration",
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  },
  "currently": {
    "currently": {
      "global": {
        "duration": {
          "compatible": false
        }
      },
      "present_simple": {
        "complement": {
          "required": {
            "all": true
          }
        }
      }
    }
  },
  "current_period": {
    "today": {
      "global": {
        "duration": {
          "compatible": {
            "categoriesVerb": {
              "study": [
                "daily_duration_medium", "daily_duration_short",
                "occurrence_frequency"
              ]
            },
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "occurrence_frequency"
            ]
          }
        }
      }
    },
    "this_month": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "specific_time_of_day",
              "occurrence_frequency"
            ]
          }
        },
        "complement": {
          "required": {
            "verbs": [
              "study",
              "learn"
            ]
          }
        }
      }
    },
    "this_week": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "specific_time_of_day",
              "occurrence_frequency"
            ]
          },
          "excludeIds": [
            "for_a_week"
          ]
        },
        "complement": {
          "required": {
            "verbs": [
              "study",
              "learn"
            ]
          }
        }
      }
    },
    "this_year": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long",
              "specific_time_of_day",
              "occurrence_frequency"
            ]
          },
          "excludeIds": [
            "all_afternoon"
          ]
        },
        "complement": {
          "required": {
            "verbs": [
              "study",
              "learn"
            ]
          }
        }
      }
    }
  },
  "current_period_intensity": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": false
        }
      }
    }
  },
  "general_past": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  },
  "specific_past": {
    "last_night": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "occurrence_frequency"
            ]
          }
        }
      }
    },
    "yesterday": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_medium", "daily_duration_short",
              "occurrence_frequency"
            ]
          }
        }
      }
    },
    "last_week": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "occurrence_frequency",
              "specific_time_of_day"
            ]
          }
        }
      }
    },
    "last_weekend": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "occurrence_frequency"
            ]
          }
        }
      }
    },
    "last_month": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "occurrence_frequency"
            ]
          }
        }
      }
    },
    "in_the_20th_century": {
      "global": {
        "duration": {
          "compatible": false
        }
      }
    },
    "in_the_90s": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long",
              "occurrence_frequency"
            ]
          }
        }
      }
    },
    "in_2010": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long",
              "occurrence_frequency"
            ]
          }
        }
      }
    },
    "last_year": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long",
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  },
  "specific_past_weekday": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "categoriesVerb": {
              "study": [
                "daily_duration_medium", "daily_duration_short",
                "past_duration",
                "occurrence_frequency"
              ]
            },
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "past_duration",
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  },
  "future_deadline": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "general_duration_short",
              "general_duration_long",
              "past_duration",
              "specific_time_of_day",
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  },
  "future_reference_short": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long",
              "past_duration",
              "specific_time_of_day",
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  },
  "future_reference_long": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "general_duration_short",
              "general_duration_long",
              "past_duration",
              "specific_time_of_day",
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  },
  "previously": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "general_duration_long",
              "occurrence_frequency"
            ]
          }
        }
      },
      "past_continuous": {
        "duration": {
          "excludeIds": [
            "for_several_months"
          ]
        }
      }
    }
  },
  "special_occasions": {
    "expressions": {
      "global": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium",
              "daily_duration_short",
              "past_duration",
              "specific_time_of_day",
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  },
  "yearly_frequency": {
    "expressions": {
      "present_simple": {
        "duration": {
          "compatible": {
            "categories": [
              "general_duration_long"
            ]
          },
          "excludeIds": [
            "for_a_long_time"
          ]
        }
      },
      "past_continuous": {
        "duration": {
          "compatible": false
        }
      }
    }
  },
  "starting_point": {
    "since_last_year": {
      "present_perfect": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", 
              "daily_duration_short",
              "general_duration_short",
              "past_duration",
              "specific_time_of_day",
              "occurrence_frequency"
            ]
          }
        }
      }
    },
    "since_2020": {
      "present_perfect": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "past_duration",
              "specific_time_of_day",
              "occurrence_frequency"
            ]
          }
        }
      }
    },
    "since_the_beginning_of_the_month": {
      "present_perfect": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "past_duration",
              "specific_time_of_day",
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  },
  "starting_point_weekday": {
    "expressions": {
      "present_perfect": {
        "duration": {
          "compatible": {
            "categories": [
              "daily_duration_long",
              "daily_duration_medium", "daily_duration_short",
              "general_duration_short",
              "past_duration",
              "specific_time_of_day",
              "occurrence_frequency"
            ]
          }
        }
      }
    }
  }
}
