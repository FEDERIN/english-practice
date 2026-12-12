// How many options each picker shows. The shuffles in useBuilder and the
// sections' search results both read these, so the picker limits documented in
// AGENTS.md have a single source of truth.

export var VERB_CAP = 9
export var TIME_CAP = 14
export var COMPLEMENT_CAP = 10
export var DURATION_CAP = 10

// Search reaches options that are not among the shuffled ones, so it is capped
// higher than the picker itself.
export var TIME_SEARCH_CAP = 30
export var COMPLEMENT_SEARCH_CAP = 30
export var DURATION_SEARCH_CAP = 30
