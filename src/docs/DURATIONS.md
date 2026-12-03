# Durations

Documentation for the data contract used by `src/data/durations.js`.

## 1. Purpose

`durationCategories` organizes the duration expressions used by Sentence
Builder to generate and evaluate sentences.

Each category groups expressions that share a duration-related meaning.
A category can also define tense preferences and verb filters that help
the generator select useful and natural combinations.

Duration expressions describe how long an action or situation lasts.
They do not independently establish when the action occurs.

This catalog does not attempt to describe every rule of English grammar.
Its filters control the combinations offered by the application in its
exercises.

## 2. Category structure

``` js
{
  id: "general_duration",
  label: "General Duration",
  expressions: [
    "for two hours",
    "for three days",
    "for a week",
    "for several months",
    "for a long time"
  ],
  allowedTenses: [
    "simple_past",
    "present_perfect",
    "present_perfect_continuous",
    "past_continuous"
  ],
  allowedVerbs: {
    present_simple: ["sleep"]
  },
  excludedVerbs: {
    present_simple: ["meet"]
  },
  requiresTimeReference: {
    future_perfect: true,
    future_perfect_continuous: true
  },
  context: "time_duration",
  note: "Used to express how long an action or situation lasts."
}
```

Optional properties should only be included when a category needs them.

## 3. Properties

  ------------------------------------------------------------------------------------
  Property                             Type                    Purpose
  ------------------------------------ ----------------------- -----------------------
  `id`                                 `string`                Unique and stable
                                                               category identifier.

  `label`                              `string`                Human-readable category
                                                               name.

  `expressions`                        `string[]`              Duration expressions
                                                               belonging to the
                                                               category.

  `allowedTenses`                      `string[]`              Tenses to prioritize
                                                               when generating
                                                               combinations with the
                                                               category.

  `allowedVerbs`                       `object`                Per-tense verb
                                                               allow-list.

  `excludedVerbs`                      `object`                Per-tense verb
                                                               deny-list.

  `requiresTimeReference`              `object`                Indicates which tenses
                                                               require an additional
                                                               time reference when
                                                               generating a sentence
                                                               with the duration.

  `notCompatibleWithTimeExpressions`   `boolean`               Prevents combining the
                                                               duration with a
                                                               separate time
                                                               expression when the
                                                               exercise requires that
                                                               restriction.

  `context`                            `string`                Semantic context
                                                               associated with the
                                                               category.

  `note`                               `string`                Brief explanation of
                                                               the category's usage.
  ------------------------------------------------------------------------------------

Optional properties should be omitted when they are not needed.

## 4. Duration categories

### `general_duration`

Groups expressions that specify how long an action or situation lasts.

Examples:

-   `for a few minutes`
-   `for 15 minutes`
-   `for 30 minutes`
-   `for an hour`
-   `for two hours`
-   `for several hours`
-   `for three days`
-   `for a week`
-   `for several months`
-   `for a long time`

The duration can describe habitual actions, completed actions, or
activities that continue over a period of time.

Example sentences:

-   `I study for two hours every day.`
-   `I studied for two hours yesterday.`
-   `I have been studying for two hours.`

### `daily_duration`

Groups duration expressions intended for activities or situations
lasting several hours within a single day, particularly when used in
daily routines.

Examples:

-   `for several hours`
-   `for six hours`
-   `for seven hours`
-   `for eight hours`
-   `for nine hours`
-   `for ten hours`

Example sentences:

-   `I sleep for eight hours every night.`
-   `I work for six hours every day.`

This category represents a selection preference for exercises. It does
not define a separate grammatical type of duration.

### `past_duration`

Groups expressions that describe an activity or situation extending
throughout an entire period in the past.

Examples:

-   `all morning`
-   `all afternoon`
-   `all evening`
-   `all night`

Example sentences:

-   `I studied all morning.`
-   `I was working all afternoon.`
-   `I had been studying all night.`

The past context comes from the tense and the sentence context, not
exclusively from the duration expression.

## 5. Compatibility rules

### `allowedTenses`

Specifies which tenses should be prioritized when generating
combinations with a duration category.

It is not a grammatical allow-list and does not mean that other tenses
are necessarily incorrect.

A duration expression may be grammatically compatible with additional
tenses that are not listed in this property.

Tense identifiers must match the IDs defined in the tenses catalog.

### `allowedVerbs`

Defines a per-tense verb allow-list.

``` js
allowedVerbs: {
  present_simple: ["sleep"]
}
```

When a category defines `allowedVerbs` for a tense, the generator should
only consider the listed verbs for that category-and-tense combination.

If no allow-list is defined for a tense, this property does not impose a
verb restriction for that tense.

`allowedVerbs` represents a catalog decision for the exercises. It does
not claim that other verbs are grammatically incorrect in English.

### `excludedVerbs`

Defines a per-tense verb deny-list.

``` js
excludedVerbs: {
  present_simple: ["meet"]
}
```

The listed verbs are excluded from the corresponding combination.

If `allowedVerbs` and `excludedVerbs` are both used, apply the
allow-list first and then remove the excluded verbs.

Exclusions should represent deliberate generation decisions. They should
not turn naturalness preferences into universal grammar rules.

### `requiresTimeReference`

Indicates whether a duration category requires an additional time
reference for a particular tense when generating an exercise.

``` js
requiresTimeReference: {
  future_simple: true,
  future_continuous: true,
  future_perfect: true,
  future_perfect_continuous: true
}
```

When a tense is marked as `true`, the generator should select an
additional compatible time expression from `timeExpressionCategories`.

The time reference and duration have different responsibilities:

-   Duration expressions answer **How long?**
-   Time expressions answer **When?** or **By when?**

Example:

-   `I will study for two hours tomorrow.`
-   `I will be studying for two hours tomorrow.`
-   `I will have worked for two hours by noon.`
-   `I will have been working for two hours by noon.`

The duration catalog does not define or duplicate time references.
Compatibility is determined using the `allowedTenses` property of the
corresponding time-expression categories.

This property represents an exercise-generation requirement. It does not
mean that the corresponding tense always requires an explicit time
expression to form a grammatical sentence.

If a tense is not listed in `requiresTimeReference`, this property does
not impose an additional time-reference requirement.

### `notCompatibleWithTimeExpressions`

Indicates that a duration category should not be combined with a
separate time expression in the corresponding exercise.

This is a generation constraint, not a universal grammar rule.

Only include this property when the exercise design has a specific
reason to prevent the combination.

### `context`

Describes the semantic meaning associated with the duration category.

Examples:

-   `daily_duration`
-   `time_duration`
-   `past_action_duration`

`context` describes semantic intent. It does not replace compatibility
rules or determine the tense on its own.

### `note`

Provides a brief explanation of the category's usage.

Notes should describe the meaning of the duration expressions rather
than repeat the category name.

## 6. Duration and time-expression integration

The duration catalog and time-expression catalog have separate
responsibilities.

  -------------------------------------------------------------------------------
  Catalog                         Responsibility          Example
  ------------------------------- ----------------------- -----------------------
  `durations.js`                  Describes how long an   `for two hours`
                                  action lasts.           

  `timeExpressionCategories.js`   Describes when an       `tomorrow`, `by noon`
                                  action occurs or its    
                                  temporal reference.     
  -------------------------------------------------------------------------------

The Sentence Builder combines both catalogs when generating sentences.

The generator should consider:

1.  Whether the selected tense is included in the duration category's
    `allowedTenses`.
2.  Whether the selected tense is compatible with the chosen time
    expression.
3.  Whether `requiresTimeReference` requires an additional time
    expression.
4.  Whether the selected verb passes the duration category's verb
    filters.

The selected time expression must support the same tense used by the
duration.

Duration expressions and time expressions must not duplicate each
other's responsibilities.

## 7. Grammar and naturalness

The generator and evaluator should distinguish between:

1.  **Grammar:** whether the sentence is structurally well-formed.
2.  **Naturalness:** whether the combination of verb, tense, duration
    and temporal context sounds usual or appropriate.

A combination can be grammatical but not very natural as a
general-purpose example.

For example:

-   `I sleep for eight hours every night.` --- Natural as a daily
    routine.
-   `I am sleeping for eight hours.` --- Grammatically possible, but its
    naturalness depends on the intended context.
-   `I will have been working for two hours by noon.` --- Natural when
    describing the duration of an activity up to a future reference
    point.

Duration filters are generation and teaching criteria. They must not be
presented as absolute rules of English.

## 8. Catalog maintenance conventions

-   Every category must have a unique, descriptive `id` written in
    `snake_case`.
-   `expressions` must not contain empty strings or duplicate
    expressions.
-   Duration expression IDs must be unique in the flattened catalog.
-   Keep tense IDs synchronized with the tenses catalog.
-   Keep verb IDs synchronized with `verbs.js`.
-   Use `allowedTenses` for prioritization, not to declare grammatical
    validity.
-   Use `allowedVerbs` when an explicit allow-list is required.
-   Use `excludedVerbs` for specific, justified exceptions.
-   Use `requiresTimeReference` only when the generator needs an
    additional temporal reference for a particular tense.
-   Do not duplicate time expressions inside the duration catalog.
-   Do not create duplicate categories solely to represent a grammar
    rule.
-   Keep `note` brief and focused on the category's meaning.
-   Do not add properties unless the generator or evaluator has a
    concrete need for them.

## 9. Recommended validation

Catalog tests should verify that:

-   Category IDs are unique.
-   Every category has an `id`, `label`, and at least one expression.
-   No expression is empty or duplicated.
-   Flattened duration IDs are unique.
-   Tense IDs in `allowedTenses`, `allowedVerbs`, `excludedVerbs`, and
    `requiresTimeReference` exist in the tenses catalog.
-   Verbs in `allowedVerbs` and `excludedVerbs` exist in `verbs.js`.
-   `requiresTimeReference` values are booleans.
-   `notCompatibleWithTimeExpressions`, when present, is a boolean.
-   When both `allowedVerbs` and `excludedVerbs` are present, filtering
    follows the required order: allow-list first, deny-list second.
-   All category properties needed by the generator are preserved when
    transforming `durationCategories` into the flattened `durations`
    catalog.
-   Required time references are selected from compatible categories in
    `timeExpressionCategories`.

## 10. Data model naming

Use the following property names for the agreed responsibilities:

-   `allowedTenses` for tense preferences.
-   `allowedVerbs` for per-tense verb allow-lists.
-   `excludedVerbs` for per-tense verb deny-lists.
-   `requiresTimeReference` for additional temporal-reference
    requirements.

Keep duration expressions and time expressions in their respective
catalogs.

When changing properties, update the consuming code, tests, and related
documentation so that multiple versions of the data contract do not
coexist.
