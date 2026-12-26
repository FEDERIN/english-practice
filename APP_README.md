# English Practice (PWA)

A small React app for the **iPad mini 2**. It uses the vocabulary and grammar notes in the parent folder and runs in Safari as an installable, offline-capable web app.

## Why a PWA and not React Native?

The iPad mini 2 stops at **iOS 12.5.8**. Current React Native versions require iOS 13.4 or 15.1, so a native build would need an old, unsupported stack. This web app is built with `build.target: safari12` and avoids CSS/JS features newer than Safari 12.

## Features

- **Sentence Builder** — combine a subject, a verb and a time expression across 12 tenses. The evaluator checks **grammar** (structure) and **naturalness** (time-marker fit) as two separate results, then offers an AI prompt for deeper feedback online.
- **Vocabulary** — topic list that opens one submodule per topic; starts with **Family**, an interactive family tree with English word, example sentence and pronunciation. Both sides of the family are included (paternal and maternal grandparents, uncles, aunts and cousins share the same vocabulary words). A **Family side** filter above the tree shows Paternal (default), Maternal or Both; central family members are always visible. Words are shown from `you`'s perspective (for example "My father's brother is my uncle." and "My mother's father is my grandfather."). Grandchildren work through either child ("My son's daughter is my granddaughter.", "My daughter's son is my grandson.") and nephews/nieces through either sibling ("My sister's son is my nephew.", "My sister's daughter is my niece."), with their "Also:" example sentences in the detail panel. Spanish meanings are hidden by default and can be shown with the **Show translation** toggle (remembered on the device).
- **Fill in the blank** — 24 exercises generated from personal grammar notes (the “Ejercicios / Ejemplos de práctica” sections).
- **Flashcards** — 18 vocabulary entries from `vocabulario.md`, with a “Known” marker.
- **Grammar notes** — 18 topic summaries from `reglas_ingles.md`, searchable and expandable.
- **Progress** — answers and known cards saved in `localStorage`.
- **Offline** — a small service worker caches the app shell after the first visit.

## Build locally

From this folder:

```powershell
npm.cmd install
npm.cmd run icons   # optional: icons are already included in public/icons
npm.cmd run dev
```

Run the evaluator tests:

```powershell
npm.cmd test
```

Production build:

```powershell
npm.cmd run build
```

The output is in `dist/`. Serve it over HTTPS (or `localhost`) — service workers do not run from `file://`.

## Use it on the iPad

1. Serve `dist/` at an address the iPad can reach over HTTPS.
2. Open the address in **Safari** on the iPad mini 2.
3. Tap **Share** → **Add to Home Screen**.
4. Open the new icon. It runs full screen and keeps working offline.

## Updating content

Edit `src/data/content.js`:

- `topics` — grammar reference cards.
- `exercises` — fill-in-the-blank questions (`prompt`, `answer`, `sentence`).
- `flashcards` — English/Spanish pairs.

Edit `src/data/sentenceBuilder.js` to extend the Sentence Builder:

- `subjects` — allowed subjects, with their `am/is/are`, `was/were` and `have/has` forms.
- `verbs` — base, past and participle forms (`src/data/verbs.js`); third-person singular and `-ing` are derived on demand from `base`.
- `timeExpressions` — each one lists `allowedTenses` tense ids plus a short `note`. This is what drives the offline naturalness check.
- `allowedVerbs` (in `src/data/timeExpressionCategories.js`) — per-tense allow-list: when a verb is listed for a tense, that expression only appears for those verbs.
- `excludedVerbs` (same file) — per-tense deny-list: verbs listed here are removed for that expression. Use it when fewer verbs need excluding than including. Both filters can be combined; exclusions are applied after the allow-list.
- `tenses` — rule, form, use, example and exceptions for each tense.
- `stative` (in `src/data/verbs.js`) — marks stative verbs (know, like, want, need, have…). The Builder hides those verbs in continuous tenses (present, past, future, perfect continuous) to avoid sentences like *She will be wanting to study*. Does not affect simple or perfect tenses.

Vocabulary categories live in `src/data/vocabulary/` and are registered in `src/data/vocabulary/index.js`; the Family tree data is in `src/data/vocabulary/family.js` (see `src/docs/VOCABULARY.md`).

Add new practice sentences to the `.md` notes and use the `english-practice` MCP tools (`generate_exercise` + `check_answer`) to produce more fill-in-the-blank items.

## Grammar vs naturalness

The Sentence Builder deliberately returns two independent verdicts. A sentence can match the tense structure perfectly and still sound unnatural with a given time expression (for example, “I will be studying yesterday”). The offline rules catch the common cases; the **Copy AI prompt** button hands the exact combination to an online AI for the nuanced judgment.

## Notes

- UI language is English; vocabulary meanings stay in Spanish because that is what the notes contain.
- The service worker cache name is `english-practice-v11`. Bump it in `public/sw.js` when you deploy a new version so iPads refresh their cached files.
- **TTS (optional):** the 🔊 button uses VoiceRSS. Get a free key at https://www.voicerss.org/ and set VOICERSS_KEY in .env.local (local) or as a Vercel environment variable. Without a key the button stays silent. Do not commit your key.
