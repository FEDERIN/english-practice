---
name: Fix Sentence Errors
description: Given an evaluated sentence/error report from english-practice, classify each unnatural or incorrect sentence and update the right data rules so those combinations are blocked, restricted, or ordered correctly.
---

# Fix Sentence Errors

Use this skill when the user shares a sentence-evaluation result (JSON array/object or pasted rows) and wants the invalid combinations fixed in the project.

## Inputs

- A report containing evaluated sentences. Common shape:
  - `indice`, `oracion`, `gramatical`, `natural`, `estado`, `error`, `correccion`, `alternativa_natural`
- Optional: tense/verb/subject context, or the generator settings used.

If the report is missing, ask the user to paste it.

## Goal

Block or constrain the combinations that produced `natural: false` / incorrect results, without over-blocking valid sentences. Prefer data-rule fixes over engine changes.

## Infinitive sentences: validate both verbs

When a sentence has the shape `main verb + to + infinitive` (e.g. `She loves to travel...`), validate the combination for both verbs:

1. **Main verb**: tense, auxiliary, agreement, polarity and its own verb-level requirements.
2. **Infinitive verb treated as the main verb**: complement valency (`requiresComplement`), `excludeDuration`, `blockedArticles`, complement `verbRules`, time-expression `allowedVerbs`/`excludedVerbs`, duration compatibility and duration/time order.

The complement, time expression and duration belong to `complementVerb = infinitiveVerb || verb`. A rule that would reject `She travels to Kenya every week.` must also reject `She loves to travel to Kenya every week.` unless there is an explicit documented exception.

## Workflow

1. **Read and normalize the report**
   - Keep only actionable items (`natural: false`, grammar errors, or explicit "NO NATURAL"/invalid states).
   - Detect infinitive sentences (`infinitiveVerbId` or `to + verb` structure) and mark them for dual validation.
   - Group by recurring pattern (same complement value, same duration class, same time expression, same order issue).
   - Ignore one-off style preferences unless they reveal a real semantic contradiction.

2. **Inspect current state before editing**
   - Run `git status --short` and do not revert unrelated user changes.
   - Locate the pieces used by each sentence:
     - complement: `src/data/complements/manifest.js` and `src/data/complements/<id>.js`
     - time expression: `src/data/timeExpressionCategories.js`, `src/data/timeExpressionTenses.js`, `src/data/timeExpressionForbidden.js`, `src/data/timeExpressionRules.js`
     - duration: `src/data/durations.js`
     - engine/filtering (only if data cannot express it): `src/hooks/builderRules.js`, `src/hooks/builderDerived.js`, `src/hooks/useBuilderActions.js`, `src/utils/generateSentenceBatch.js`, `src/data/sentenceBuilder.js`
   - For infinitive sentences, inspect both `verbId` and `infinitiveVerbId`; build the "infinitive as main verb" equivalent with the same complement, time expression and duration and check it against the same rules.

3. **Map each problem to the right rule**

   | Symptom | Fix location |
   |---|---|
   | Complement value conflicts with time/daypart (`midnight snack` + afternoon/morning/evening) | `src/data/complements/<complement>.js` → `valueRules.timeExpression.<value_slug>.blockIds` (or `blockCategories` / `allowCategories`). For dayparts use `timeExpressionIdsForBlockedDayparts` from `src/data/timeExpressionDayparts.js`. |
   | Complement value conflicts with duration (`snack for three days`, `dessert for an hour`) | same complement file → `valueRules.duration.<value_slug>` (`allowCategories` + `blockIds`) |
   | Verb + complement conflicts with time/duration for all values of that complement | same complement file → `verbRules.<verb>.timeExpression` / `verbRules.<verb>.duration` |
   | Error comes from the infinitive verb in a `main verb + to + infinitive` sentence | Apply the rule to the verb that governs complement/time/duration (`infinitiveVerb \|\| verb`) and verify the same rule holds when that verb is the main verb. Do not fix only the main verb. |
   | Verb conflicts with a time expression globally (e.g. `have` + `as of today` in present simple) | `src/data/timeExpressionCategories.js` (`allowedVerbs`) and/or `src/data/timeExpressionForbidden.js` (`excludedVerbs`); keep tense semantics in mind |
   | Duration/time order is unnatural but both are valid | `src/data/timeExpressionRules.js` → `duration.order.after` / `duration.order.either` (default order is duration before time when no rule applies) |
   | Duration incompatible with a time-expression category/verb | `src/data/timeExpressionRules.js` → `duration.compatible` / `excludeIds` / `appliesTo` |
   | Real semantic impossibility not expressible by data | engine change in `builderRules.js`/`builderDerived.js` (last resort), with tests |

4. **Apply rule constraints (project-specific)**

   - `verbRules` is evaluated first and is governing; `valueRules` only narrows what remains. `valueRules` cannot re-allow something blocked by `verbRules`.
   - `isBlockedByRule` behavior:
     - `blockIds` blocks listed ids.
     - if `allowCategories` is an array, it acts as a whitelist (`[]` blocks everything). Omit `allowCategories` when you only need `blockIds`/`blockCategories`.
     - `blockCategories` blocks listed categories.
   - `valueRules` schema is by scope, then by value slug:
     ```js
     valueRules: {
       timeExpression: { breakfast: { blockIds: [...] } },
       duration: { midnight_snack: { allowCategories: [...], blockIds: [...] } },
     }
     ```
   - Value slug is the slugified value (`midnight snack` → `midnight_snack`).
   - A rule cannot target a specific verb+value pair in one object; use `verbRules` for verb-wide restrictions and `valueRules` for value-wide restrictions.
   - Reuse existing helpers/patterns:
     - `src/data/timeExpressionDayparts.js` for morning/afternoon/evening/night id sets.
     - Existing complement patterns (`meal_occasions.js`, `food_items.js`) for per-value rules.
   - Keep changes minimal and consistent with surrounding style.

5. **Add or update tests**

   - `scripts/test-builder-rules.mjs`: rule filtering (`isTimeBlockedByVerbComplementRule`, `isTimeBlockedByValueComplementRule`, `isDurationBlockedByValueComplementRule`, `deriveBuilderState`).
   - `scripts/test-sentence-builder.mjs`: time-expression/verb compatibility, order, batch generation behavior.
   - Add assertions for the exact reported pattern and one nearby allowed case (to avoid over-blocking).
   - For infinitive sentences, test both forms: `verbId: mainVerb` with `infinitiveVerbId` and `verbId: infinitiveVerb` as the main verb.

6. **Verify**

   - Run: `npm.cmd test`
   - Smoke-check the reported generator shape with Node when useful:
     ```js
     import { loadAllComplements } from './src/data/sentenceBuilder.js'
     import { generateSentenceBatch } from './src/utils/generateSentenceBatch.js'
     await loadAllComplements()
     const batch = generateSentenceBatch({ tenseId, polarity, subjectId, verbId, count: 20000 })
     ```
   - Confirm the reported bad patterns are absent and plausible alternatives still exist.
   - For infinitive sentences, verify both the infinitive form and the equivalent sentence with the infinitive as the main verb.

7. **Report back**

   - List each pattern and the rule/file that fixes it.
   - Note any case intentionally not blocked (ambiguous/borderline naturalness).
   - Mention test/smoke-check results.
   - Do not bump `public/sw.js` unless the user asked to deploy.

## Classification checklist

- Contradiction (block): `midnight snack` in morning/afternoon/evening; multi-day duration for a single snack/meal.
- Unrealistic duration (restrict): too-long meal durations; too-short meal where appropriate.
- Tense/time-expression mismatch (data rule): `have` + `at the moment`/`as of today` in present simple.
- Order preference (order rule): prefer duration-before-time when `every morning for a few minutes` reads unnatural.
- Frequency plausibility: do not block only because uncommon; block when semantically odd for the specific item (`breakfast twice a day`, `midnight snack twice a day`).
- Infinitive rule parity: if the infinitive-as-main sentence is invalid, the infinitive form must also be invalid (and vice versa unless explicitly exempted).

## Output to user

Provide a compact mapping:

- `sentence/pattern` → `cause` → `file` → `rule`
- Tests run
- Remaining borderline cases (if any)
