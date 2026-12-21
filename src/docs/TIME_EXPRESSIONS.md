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
  allowedVerbs: {
    present_simple: [
      "know",
      "understand",
      "want",
      "need"
    ]
  },
  context: "current_situation",
  polarity: ["affirmative", "negative", "question"],
  note: "Used to describe actions happening now and current states."
}
```

`allowedTenses` se define en `src/data/timeExpressionTenses.js` (mapa `categoryId -> tenseIds[]`).
`excludedVerbs` se define en `src/data/timeExpressionForbidden.js` (`categoryId -> { excludedVerbs: { tenseId: [...] } }`).
Ambos se mergean en `sentenceBuilder.js` al construir las expresiones.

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
                                                  (source: `timeExpressionTenses.js`,
                                                  keyed by category id).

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

  -----------------------------------------------------------------------

`expressionRules` are defined in a separate file:
`src/data/timeExpressionRules.js` (keyed by category id). See section 4.

Optional properties should be omitted when they are not needed.

## 4. Compatibility rules

### `allowedTenses`

Defined in `src/data/timeExpressionTenses.js` (`timeExpressionAllowedTenses`, keyed by category id).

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

Defined in `src/data/timeExpressionForbidden.js` (`timeExpressionForbidden`, keyed by category id).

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
evaluation. In this project the rules live in
`src/data/timeExpressionRules.js` (keyed by category id), and
`sentenceBuilder.js` resolves them per expression.

Shape:

```js
timeExpressionRules = {
  [categoryId]: {
    expressions: {            // default for all expressions in the category
      global?: RuleBlock,
      [tenseId]?: RuleBlock
    },
    [expressionId]: {         // override for one expression (slug only)
      global?: RuleBlock,
      [tenseId]?: RuleBlock
    }
  }
}
```

Resolution: the expression-specific override is merged over `expressions`
(default) by scope (`global`/tense) and by field; the override wins. This
means an override only needs to declare what changes.

Rules can be global (apply to all tenses) or specific to a tense.

``` js
currently: {
  global: {
    duration: { compatible: false }
  },
  present_simple: {
    complement: { required: { all: true } }
  }
}
```

#### `global`

Rules that apply regardless of the selected tense.

##### `appliesTo` (rule-block guard)

Limits which verbs a rule block applies to. This is different from the
category-level `allowedVerbs`/`excludedVerbs` filter (which controls what
the picker shows).

```js
appliesTo: { notVerbs: ["sleep"] } // rule applies to every verb except sleep
appliesTo: { verbs: ["study"] }     // rule applies only to these verbs
```

##### `duration`

Groups duration compatibility and ordering:

```js
duration: {
  compatible: {
    categories: ["daily_duration_medium", "daily_duration_short"], // default allow-list (ausente/true = todas)
    categoriesVerb: { sleep: ["daily_duration_long"] },  // override mandante por verbo (categorías)
    idsVerb: { run: ["for_two_hours"] }                  // override mandante por verbo (duration IDs)
  },
  // o compatible: false // no compatible con ninguna duración
  excludeIds: ["for_a_week"], // excepciones puntuales por duration id

  order: {
    after: true | ["general_duration_long"],   // duration goes after time
    either: true | ["daily_duration_medium", "daily_duration_short"] // both orders accepted
  }
}
```

Default: si no hay `duration.compatible` (o es `true`), la duración es compatible con todas las categorías. Si el verbo está en `idsVerb`, esa lista de **duration IDs** manda (override) para ese verbo. Si no, si el verbo está en `categoriesVerb`, manda la lista de categorías para ese verbo; si no, se usa `categories`. `excludeIds` cubre excepciones puntuales por id. Use `order` cuando ambas son compatibles pero la posición importa.

#### Per-tense rules

Rules that apply only when a specific tense is selected.

##### `requiresComplement`

Marks that the sentence must include a complement for that tense/scope.

Canonical forms:

```js
requiresComplement: { all: true }                 // all verbs (respects appliesTo)
requiresComplement: { verbs: ["study", "learn"] }  // only these verbs
requiresComplement: { notVerbs: ["sleep"] }        // all except these verbs
```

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
-   Keep `timeExpressionRules` in sync: category ids and expression
    slugs only (no raw-text keys, no orphan overrides); use
    `expressions` as the default bucket and per-expression slug keys for
    overrides.
-   Use `appliesTo` for rule-block guards; do not overload category-level
    `allowedVerbs/excludedVerbs` with that meaning.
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

For `timeExpressionRules` (`scripts/test-sentence-builder.mjs`):

-   Every rule category id exists in `timeExpressionCategories`.
-   Override keys are expression slugs that exist in that category (no raw-text keys, no orphans).
-   Scope keys are `global` or known tense ids.
-   Rule-block keys are known (`appliesTo`, `duration`, `complement`) and their subkeys are valid.
-   Verb ids referenced by `appliesTo` / `complement.required` exist in `verbs.js`.
-   Duration category ids and duration ids referenced by `duration.compatible` / `duration.excludeIds` / `duration.order` exist in `durations.js`.

## 8. Data model naming

Current naming contract:

-   Category-level verb filters use `allowedVerbs` / `excludedVerbs` (picker/evaluation filtering).
-   Rule-block verb guard uses `appliesTo` (`verbs` / `notVerbs`) — different semantic from category filters.
-   Duration rule uses `duration.compatible` (`categories`, `categoriesVerb`, `idsVerb`) / `duration.excludeIds` / `duration.order`.
-   Complement rule uses `complement.required` (`all` / `verbs` / `notVerbs`).
-   `midExpressions` marks expressions whose position can be moved for naturalness.

When renaming properties, update the consuming code, tests, and related
documentation so that multiple versions of the data contract do not
coexist.
