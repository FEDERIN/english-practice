# AGENTS.md

## Project

React 18 + Vite 8 PWA, `build.target: safari12` (iOS 12 / Safari 12). Only the Builder module is wired into the UI (`src/App.jsx` views = `['builder']`).

## Commands

- `npm.cmd install`
- `npm.cmd run dev` — Vite dev server
- `npm.cmd run build` — production build to `dist/`
- `npm.cmd run preview`
- `npm.cmd test` — runs builder/rules/actions/batch Node test scripts
- `npm.cmd run icons` — regenerate PWA icons

## Environment

- VoiceRSS key via `VOICERSS_KEY` in `.env.local` (gitignored) or Vercel env var; read at build time by `vite.config.js` → `__VOICERSS_KEY__`. Never commit/print the key.
- `base: './'`, outDir `dist/`. Service worker cache name in `public/sw.js` (`english-practice-v8`) must be bumped on deploy.

## Do Not Commit

Personal notes stay uncommitted: `present_simple.md`, `vocabulario.md`, `reglas_ingles.md`, `app/src/data/content.js` (here `src/data/content.js`), `personalities.md`. Also never commit `.env*`.

## Architecture

- `src/components/Builder.jsx` orchestrates; `src/hooks/useBuilder.js` holds all state/effects/handlers/shuffles.
- Section components in `src/components/builder/`: SubjectSection, VerbSection, InfinitiveVerbSection, ComplementSection, DurationSection, TimeExpressionSection.
- Data: `src/data/timeExpressionCategories.js`, `complementsNew.js`, `verbs.js`, `durations.js`; `sentenceBuilder.js` derives flat arrays + re-exports (`buildSentence`, `evaluateSentence`, `randomCombination`, `verbsForTime`, `timesForVerb`, `durationsForVerb`, `getDurationByText`).
- Time-expression data contract and maintenance rules are documented in `src/docs/TIME_EXPRESSIONS.md`. Read this document before adding or changing categories, expressions, or their compatibility/positioning rules; keep the implementation, tests, and related documentation in sync.
- `buildSentence`/`evaluateSentence` signature: `(tenseId, subject, verb, time, polarity, complement, timeText, infinitiveVerb, duration, durationOrder?)` (`durationOrder` optional, used by `buildSentence` for `either` duration/time order).

## Key Constraints

- Tense id for present continuous is `present_continuous` (not `presente_continuo`).
- Stative verbs (`stative: true`) hidden from continuous tenses; `infinitiveOnly` verbs (e.g. `be`) hidden from main Verb picker.
- Complement `none` always first and not shuffled; section hidden when only `none` available. Complements apply to infinitive verb when present, else main verb.
- Complement articles modeled via `articles` array with derived ids; plural via optional `plural` field.
- Duration only applies to whitelisted verbs (sleep); `durationsForVerb` returns `[]` for others (no fallback). Duration hidden when only `none`/empty.
- Time expression defaults to `none`; resets to `none` on tense change.
- Builder state is NOT persisted (intentional).
- Picker caps: Verb 9, Time 14, Complement 10, Duration 10 (with refresh).

## Testing

- Evaluator tests: `npm.cmd test`. No other test runner configured.
- Verify Safari 12 compat: avoid newer CSS/JS features.
