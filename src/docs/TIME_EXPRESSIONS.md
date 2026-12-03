# Time Expressions

Documentation for the data contract used by
`src/data/timeExpressionCategories.js`.

## 1. Purpose

`timeExpressionCategories` organizes the time expressions used by
Sentence Builder to generate and evaluate sentences.

Each category groups expressions that share a temporal or semantic
function. A category can also define preferences and filters that help
the generator select useful and natural combinations.

This catalog does not attempt to describe every rule of English grammar.
Its filters control the combinations offered by the application in its
exercises.

## 2. Category structure

``` js
{
  id: "present_moment",
  label: "Present Moment",
  expressions: [
    "right now",
    "at the moment",
    "currently",
    "at present"
  ],
  midExpressions: ["currently"],
  allowedTenses: [
    "present_continuous",
    "present_simple"
  ],
  allowedVerbs: {
    present_simple: [
      "know",
      "understand",
      "want",
      "need"
    ]
  },
  excludedVerbs: {
    present_continuous: [
      "know",
      "want"
    ]
  },
  context: "current_situation",
  polarity: ["affirmative", "negative", "question"],
  note: "Used to describe actions happening now and current states."
}
```

Optional properties should only be included when a category needs them.

## 3. Properties

  -----------------------------------------------------------------------
  Property                Type                    Purpose
  ----------------------- ----------------------- -----------------------
  `id`                    `string`                Unique and stable
                                                  category identifier.

  `label`                 `string`                Human-readable category
                                                  name.

  `expressions`           `string[]`              Time expressions
                                                  belonging to the
                                                  category.

  `allowedTenses`             `string[]`              Tenses to prioritize
                                                  when generating
                                                  combinations with the
                                                  category.

  `allowedVerbs`          `object`                Per-tense verb
                                                  allow-list.

  `excludedVerbs`         `object`                Per-tense verb
                                                  deny-list.

  `midExpressions`        `string[]`              Expressions whose
                                                  position can be moved
                                                  to the middle of a
                                                  sentence for
                                                  naturalness.

  `context`               `string`                Temporal or semantic
                                                  context associated with
                                                  the category.

  `polarity`              `string[]`              Sentence polarities in
                                                  which the expression is
                                                  allowed.

  `note`                  `string`                Brief explanation of
                                                  the category's usage.

  `expressionRules`       `object`                Per-expression rules
                                                  that apply during
                                                  sentence generation
                                                  and evaluation.
  -----------------------------------------------------------------------

Optional properties should be omitted when they are not needed.

## 4. Compatibility rules

### `allowedTenses`

Specifies which tenses should be prioritized when generating
combinations with a category.

It is not a grammatical allow-list and does not mean that other tenses
are necessarily incorrect. A combination that is not listed in
`allowedTenses` may still be grammatical and natural in a different context.

Tense identifiers must match the IDs defined in the tenses catalog.

### `allowedVerbs`

Defines a per-tense verb allow-list.

``` js
allowedVerbs: {
  present_simple: ["know", "understand", "want", "need"]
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
  present_simple: ["sleep"]
}
```

The listed verbs are excluded from the corresponding combination.

If `allowedVerbs` and `excludedVerbs` are both used, apply the
allow-list first and then remove the excluded verbs.

Exclusions should represent deliberate generation decisions, especially
when a combination is not natural for the general context of an
exercise. They should not turn naturalness preferences into universal
grammar rules.

### `midExpressions`

Identifies expressions that can be placed in the middle of a sentence to
produce a more natural construction.

This does not mean that every time expression can move freely, nor does
this property define tense compatibility.

Example:

-   `I am currently studying French.`
-   `I am studying French currently.`

This property is used when selecting and positioning expressions during
sentence construction. If positioning later depends on a specific tense,
the data model should be extended explicitly rather than assuming that
all expressions behave in the same way.

### `context`

Describes the meaning or context represented by the category. Values
should use consistent, understandable identifiers.

Examples currently used in the catalog:

-   `habitual_action`
-   `recurring_action`
-   `repeated_action`
-   `planned_future_event`
-   `current_situation`
-   `current_status`
-   `continuous_past_action`
-   `completed_past_action`
-   `completed_past_event`
-   `past_experience`
-   `continuing_from_past`
-   `completion_deadline`
-   `future_time_reference`

`context` describes the semantic intent. It does not replace
compatibility rules or determine the tense on its own.

### `polarity`

Restricts the sentence types in which an expression can be used.

Expected values in the model:

-   `affirmative`
-   `negative`
-   `question`

Only include this property when an expression has a relevant restriction
for the exercises. For example, `yet` is commonly taught in negative and
interrogative sentences.

### `expressionRules`

Defines per-expression rules that apply during sentence generation and
evaluation. Rules can be global (apply to all tenses) or specific to a
tense.

``` js
expressionRules: {
  currently: {
    global: {
      notCompatibleWithDuration: true
    },
    present_simple: {
      requiresComplement: true
    }
  }
}
```

#### `global`

Rules that apply regardless of the selected tense.

##### `notCompatibleWithDuration`

When set to `true`, the expression cannot be combined with a duration
in the generated sentence.

Use it when the expression answers "when" or "how" in a way that is
incompatible with "how long".

#### Per-tense rules

Rules that apply only when a specific tense is selected.

##### `requiresComplement`

When set to `true` for a tense, the sentence must include a complement
when this expression is used with that tense.

Use it when the expression sounds incomplete without an object in a
particular tense.

## 5. Grammar and naturalness

The generator and evaluator should distinguish between:

1.  **Grammar:** whether the sentence is structurally well-formed.
2.  **Naturalness:** whether the combination of verb, tense, time
    expression, and context sounds usual or appropriate.

A combination can be grammatical but not very natural as a
general-purpose example.

For example, `I sleep every morning` is grammatical, but may sound
unusual without a specific context, such as someone who works night
shifts.

For this reason, a dedicated category such as `sleep_daily` can be
useful for offering expressions that are more suitable for that verb. It
should not be interpreted as a different grammatical category or as a
claim that other combinations are impossible.

The catalog filters are generation and teaching criteria. They must not
be presented as absolute rules of English.

## 6. Catalog maintenance conventions

-   Every category must have a unique, descriptive `id` written in
    `snake_case`.
-   `expressions` must not contain empty strings or duplicate
    expressions.
-   Keep tense IDs synchronized with the tenses catalog.
-   Keep verb IDs synchronized with `verbs.js`.
-   Use `allowedTenses` for prioritization, not to declare grammatical
    validity.
-   Use `allowedVerbs` when an explicit allow-list is required.
-   Use `excludedVerbs` for specific, justified exceptions.
-   Do not create duplicate categories solely to represent a grammar
    rule. Dedicated categories are appropriate when they improve
    selection and the naturalness of exercises.
-   Do not assume that all expressions in a category have the same
    sentence position.
-   Keep `note` brief and focused on the category's meaning.
-   Do not add properties unless the generator or evaluator has a
    concrete need for them.

## 7. Recommended validation

Catalog tests should verify that:

-   Category IDs are unique.
-   Every category has an `id`, `label`, and at least one expression.
-   No expression is empty or duplicated.
-   Tense IDs in `allowedTenses`, `allowedVerbs`, and `excludedVerbs` exist
    in the tenses catalog.
-   Verbs in `allowedVerbs` and `excludedVerbs` exist in `verbs.js`.
-   Every value in `midExpressions` also exists in `expressions`.
-   `polarity` values belong to the set supported by the generator.
-   When both `allowedVerbs` and `excludedVerbs` are present, filtering
    follows the required order: allow-list first, deny-list second.

## 8. Data model naming

Use the following property names for the agreed responsibilities:

-   Rename `verbExamples` to `allowedVerbs` when the list controls which
    verbs the generator can select.
-   Correct `polary` to `polarity`.
-   Keep the name `midExpressions`: it represents expressions whose
    position can be moved for naturalness.

When renaming properties, update the consuming code, tests, and related
documentation so that multiple versions of the data contract do not
coexist.
