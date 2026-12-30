# AGENTS.md

## Project

React 18 + Vite 8 PWA, `build.target: safari12` (iOS 12 / Safari 12). Two modules are wired into the UI (`src/App.jsx` views = `['builder']`, `'vocabulary'`): Builder and Vocabulary.

## Commands

- `npm.cmd install`
- `npm.cmd run dev` — Vite dev server
- `npm.cmd run build` — production build to `dist/`
- `npm.cmd run preview`
- `npm.cmd test` — runs builder/rules/actions/batch and vocabulary Node test scripts
- `npm.cmd run icons` — regenerate PWA icons

## Environment

- VoiceRSS key via `VOICERSS_KEY` in `.env.local` (gitignored) or Vercel env var. Never commit/print the key. `api/tts.js` is the Vercel serverless wrapper; shared logic lives in `api/_ttsHandler.js` (also used by the Vite dev/preview middleware in `vite.config.js`, which loads the key from `.env.local` via `loadEnv`).
- `base: './'`, outDir `dist/`. Service worker cache name in `public/sw.js` (`english-practice-v23`) must be bumped on deploy.

## Do Not Commit

Personal notes stay uncommitted: `present_simple.md`, `vocabulario.md`, `reglas_ingles.md`, `app/src/data/content.js` (here `src/data/content.js`), `personalities.md`. Also never commit `.env*`.

## Architecture

- `src/components/Builder.jsx` orchestrates; `src/hooks/useBuilder.js` holds all state/effects/handlers/shuffles.
- Section components in `src/components/builder/`: SubjectSection, VerbSection, InfinitiveVerbSection, ComplementSection, DurationSection, TimeExpressionSection.
- Data: `src/data/timeExpressionCategories.js`, `complements.js`, `verbs.js`, `durations.js`, `irregularVerbForms.js`; `sentenceBuilder.js` derives flat arrays + re-exports (`buildSentence`, `evaluateSentence`, `randomCombination`, `verbsForTime`, `timesForVerb`, `durationsForVerb`, `getDurationByText`) and uses the shared `IRREGULAR_VERB_FORMS` map for past/participle forms.
- Time-expression data contract and maintenance rules are documented in `src/docs/TIME_EXPRESSIONS.md`. Read this document before adding or changing categories, expressions, or their compatibility/positioning rules; keep the implementation, tests, and related documentation in sync.
- `buildSentence`/`evaluateSentence` signature: `(tenseId, subject, verb, time, polarity, complement, timeText, infinitiveVerb, duration, durationOrder?)` (`durationOrder` optional, used by `buildSentence` for `either` duration/time order).
- Vocabulary: `src/components/vocabulary/Vocabulary.jsx` shows the topic list from lightweight metadata and lazy-loads the selected topic's data/module via `src/data/vocabulary/manifest.js` (`family`, `countries`, `fruits`, `animals`, `irregular_verbs`, `vegetables`, `vehicles`, `sports`, `professions`, `body`, `relationships`, `house`), with the back button and "Show translation" toggle. `src/data/vocabulary/index.js` exposes manifest metadata plus cached loaders (`loadVocabularyCategory`); submodules live in `src/components/vocabulary/<topic>/` and shared `WordDetail.jsx` lives in `src/components/vocabulary/shared/`. `family/FamilyModule.jsx` renders the Family side filter (Paternal default / Maternal / Both), generations and tree nodes, with `you` as the fixed reference; `src/utils/vocabularySide.js` filters members by side. `countries/CountriesModule.jsx` renders continent chips (All default) and a search, grouped country cards and the detail panel. `fruits/FruitsModule.jsx` and `vegetables/VegetablesModule.jsx` render type chips (All default), search, grouped TheMealDB-image cards and a local placeholder fallback. `animals/AnimalsModule.jsx`, `vehicles/VehiclesModule.jsx`, `sports/SportsModule.jsx`, `professions/ProfessionsModule.jsx`, `body/BodyModule.jsx`, `relationships/RelationshipsModule.jsx` and `house/HouseModule.jsx` render type chips (All default), search, grouped emoji cards and the detail panel; emojis must be supported by iOS 12. `BodyModule.jsx` also renders `BodyDiagram.jsx`, an interactive inline SVG body map with 13 clickable segmented zones from `bodyDiagramRegions.js` (head/neck/shoulders/chest/belly/hips/arms/elbows/hands/thighs/knees/calves/feet) that select the matching body-part member, plus a `<details>` HTML list of zones for Safari 12 accessibility. `HouseModule.jsx` renders `HouseDiagram.jsx`, an interactive inline SVG house cross-section with clickable zones from `houseDiagramRegions.js` that select the matching house-part member, plus a `<details>` HTML list of zones. `verbs/IrregularVerbsModule.jsx` renders pattern chips (All default), search across base/Spanish/past/participle, grouped cards with base forms and reads the three forms in pronunciation audio. `shared/fruitImage.js` owns TheMealDB image URLs and `UNAVAILABLE_MEALDB_IMAGES` (404 images skipped). `shared/WordDetail.jsx` shows member image/flag with fallback or emoji when there is no image, a compact verb-form block for irregular verbs, word/Spanish (only when enabled)/example/alternateExamples/audio. Data lives in `src/data/vocabulary/` and is registered in `src/data/vocabulary/manifest.js`; irregular forms live in `src/data/irregularVerbForms.js`. Contract and maintenance rules are documented in `src/docs/VOCABULARY.md`; keep data, tests and docs in sync.

## Key Constraints

- Tense id for present continuous is `present_continuous` (not `presente_continuo`).
- Stative verbs (`stative: true`) hidden from continuous tenses; `infinitiveOnly` verbs (e.g. `be`) hidden from main Verb picker.
- Complement `none` always first and not shuffled; section hidden when only `none` available. Complements apply to infinitive verb when present, else main verb.
- Complement articles modeled via `articles` array with derived ids; plural via optional `plural` field.
- Duration only applies to whitelisted verbs (sleep); `durationsForVerb` returns `[]` for others (no fallback). Duration hidden when only `none`/empty.
- Time expression defaults to `none`; resets to `none` on tense change.
- Builder state is NOT persisted (intentional).
- Picker caps: Verb 9, Time 9, Complement 9, Duration 9 (with refresh).

## Testing

- Evaluator tests: `npm.cmd test`. No other test runner configured.
- Verify Safari 12 compat: avoid newer CSS/JS features.
