---
name: Review English Phrases
description: Read a file from a project folder and analyze its English phrases for grammar errors and unnatural wording.
---

# Review English Phrases

Use this skill when the user asks to review English phrases/sentences in a file for grammar and naturalness.

## Inputs

- A file path (required). If the user gives a folder, list candidate text files (`.md`, `.txt`, `.json`, `.csv`) and ask which one to review.
- Optional: focus (grammar only, naturalness only, or both). Default: both.

## Workflow

1. Resolve the target path.
   - If the path is relative, resolve it from the current working directory.
   - If the path is a folder, inspect it and pick the most relevant file only when obvious; otherwise ask the user to choose.
2. Read the file with the `read` tool.
3. Extract reviewable English phrases/sentences.
   - Ignore code, IDs, URLs, and metadata unless they contain user-facing English text.
   - Preserve the original line/context so issues can be located.
4. Analyze each phrase for:
   - **Grammar**: tense/form agreement, word order, missing auxiliaries/articles/prepositions, countability/plural issues, punctuation that changes meaning.
   - **Naturalness**: wording a native speaker would not normally use, awkward collocations, unnatural time/complement combinations, overly literal phrasing.
5. If the `english-practice` or a grammar MCP tool is available and useful, use it as a secondary check; do not treat tool output as final without judgment.
6. Report results clearly.

## Output format

For each problematic phrase, report:

- **Original**: the exact phrase
- **Status**: `incorrect` | `unnatural` | `correct but unnatural` | `ok`
- **Grammar**: brief issue or `ok`
- **Naturalness**: brief issue or `ok`
- **Suggested rewrite**: natural corrected version (or `-` if already ok)
- **Reason**: short explanation

After the itemized list, include a short summary:

- Total phrases reviewed
- Grammar issues
- Naturalness issues
- Top recurring pattern (if any)

## Rules

- Do not rewrite meaning unless the user asks.
- Prefer simple, natural English in suggestions.
- When a phrase is grammatically correct but unnatural, say so explicitly.
- If the file is large, review in batches and state what was covered.

### Duration + frequency expressions

Do not classify "duration + every week" as unnatural.

Both constructions are natural:

- He studies French for eight hours every week.
- He studies French for eight hours a week.

"Every week" emphasizes repetition, while "a week"
expresses the weekly amount more concisely.

Do not treat a more concise alternative as a correction.

### Duration + frequency order

Do not classify either order as unnatural or incorrect when a duration and a frequency expression are combined and the context allows the duration to be understood as the duration of each session.

Both constructions are acceptable:

- They study Marathi twice a day for an hour.
- They study Marathi for an hour twice a day.

Do not impose a mandatory order in evaluation. Only flag order when:
- a project rule requires a specific order (`durationAfterTime`), or
- the sentence is genuinely ambiguous in context (and then explain the ambiguity, not just "unnatural").

When reviewing phrases from this project, check `src/data/timeExpressionRules.js`: if the case is covered by `durationEitherOrder` (or both orders are otherwise allowed by project rules), accept both orders.


### Frequency plausibility vs. naturalness

Do not classify a sentence as unnatural merely
because its frequency seems unusual for the activity.

Expressions such as "every month" are grammatically
and naturally compatible with habitual activities.

Examples:
- He studies math every month.
- She practices English every month.
- He visits his doctor every month.

Do not require an explicit purpose, routine, or
additional complement just because the frequency
is relatively low.

Evaluate linguistic naturalness, not how common
or productive the described habit seems in real life.