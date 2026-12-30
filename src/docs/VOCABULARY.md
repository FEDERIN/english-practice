# Vocabulary

Documentation for the vocabulary module data used by
`src/data/vocabulary/manifest.js`, `src/data/vocabulary/index.js` and `src/components/vocabulary/`.

## 1. Purpose

`vocabularyManifest` lists the vocabulary topics shown in the Vocabulary view.
Each category is a set of related words shown as cards or a tree.
`index.js` exposes lightweight metadata for the topic list and lazy-loads the
selected topic's data/module on demand. Selecting a member shows the English
word, its Spanish meaning, an example sentence and a pronunciation button.

The module is data-driven: adding a new category or member does not require
changing the components, as long as the data follows the contract below.

## 2. Category structure

A category may group members by `generations` (tree rows, used by Family) or by
`groups` (named sections, used by Countries, Fruits, Animals, Irregular Verbs and Vegetables).

```js
{
  id: "family",
  label: "Family",
  description: "People in a family and the words we use to talk about them.",
  defaultMemberId: "mother",
  generations: [
    { id: "grandparents", label: "Grandparents" },
    { id: "parents", label: "Parents, aunts & uncles" }
  ],
  members: [
    {
      id: "mother",
      en: "mother",
      es: "madre",
      gender: "female",
      generation: "parents",
      emoji: "👩",
      example: "She is my mother.",
      note: "Informal: mom (US) / mum (UK)."
    }
  ]
}
```

```js
{
  id: "countries",
  label: "Countries",
  description: "Countries of the world, grouped by continent.",
  defaultMemberId: "argentina",
  groups: [
    { id: "america", label: "America" }
  ],
  members: [
    {
      id: "argentina",
      en: "Argentina",
      es: "Argentina",
      group: "america",
      emoji: "🇦🇷",
      example: "I want to visit Argentina."
    }
  ]
}
```

## 3. Properties

| Property | Type | Purpose |
| --- | --- | --- |
| `id` | `string` | Unique, stable category identifier. |
| `label` | `string` | Name shown in the topic list and submodule title. |
| `description` | `string` | Short line shown on the topic card and above the tree. |
| `defaultMemberId` | `string` | Optional member selected when the category opens. |
| `generations` | `array` | Optional ordered rows of a tree, each with `id` and `label`. |
| `groups` | `array` | Optional named sections, each with `id` and `label`. |
| `members` | `array` | People/words shown inside the category. |

Each member has:

| Property | Type | Purpose |
| --- | --- | --- |
| `id` | `string` | Unique within the category. |
| `en` | `string` | English word, also sent to text-to-speech. |
| `es` | `string` | Spanish meaning. |
| `generation` | `string` | Id of the generation row (for tree categories). |
| `group` | `string` | Id of the section (for grouped categories). |
| `emoji` | `string` | Emoji supported by iOS 12 (card/detail icon and fallback flag). Required unless `past`/`participle` are defined or an `image` is provided. |
| `code` | `string` | Optional ISO 3166-1 alpha-2 code (used for FlagCDN images). |
| `image` | `string` | Optional TheMealDB ingredient name (used for fruit/vegetable images). |
| `past` | `string` | Optional irregular simple past form (used by Irregular Verbs). |
| `participle` | `string` | Optional irregular past participle form (used by Irregular Verbs). |
| `example` | `string` | Example sentence that contains the English word (or, for verb entries, one of its forms). |
| `alternateExamples` | `array` | Optional additional example sentences that also contain the English word. |
| `gender` | `string` | Optional: `male`, `female` or `neutral`. |
| `note` | `string` | Optional extra note. |
| `anchor` | `boolean` | Optional flag to highlight the reference node (for example, "you"). |
| `side` | `string` | Optional `paternal` or `maternal`; shown as `father's side` / `mother's side`. |

## 4. Adding a category or member

1. Create a new file in `src/data/vocabulary/` that exports an object with the
   structure above, or add a member to an existing category.
2. Register the new category in `src/data/vocabulary/manifest.js` with `id`,
   `label`, `description`, `memberCount`, `load()` and `loadModule()`.
3. Create the component under `src/components/vocabulary/<submodule>/`. The
   manifest `loadModule()` import must point to it.
4. Run `npm.cmd test` to validate manifest, ids, fields, sections and examples.
5. Bump the service worker cache version in `public/sw.js` when deploying.

## 5. Family

The Family submodule uses `you` (the member with `anchor: true`) as the fixed
reference person. The **Family side** filter offers **Paternal**, **Maternal**
and **Both** and starts on **Paternal** each time the submodule opens (it is
not persisted). Members without `side` (central family: parents, siblings,
children, grandchildren, plus family by marriage) are always visible; members
with a `side` are shown only when the filter matches or is **Both**.

The Family data represents both sides of the family with separate people that
share the same vocabulary words: `grandfather`/`grandmother`, `uncle`/`aunt` and
`cousin` are the paternal members (`side: "paternal"`), while
`grandfather_maternal`, `grandmother_maternal`, `uncle_maternal`,
`aunt_maternal` and `cousin_maternal` are the maternal ones
(`side: "maternal"`). For example, the two grandfather examples are
"My father's father is my grandfather." and
"My mother's father is my grandfather.".

The `Family by marriage` row groups non-blood/marriage family ties: `husband`,
`wife`, `father-in-law`, `mother-in-law`, `stepfather`, `stepmother`,
`stepbrother` and `stepsister`. `half-brother` and `half-sister` are in the
`You, siblings & cousins` row because they share one parent. These added
members have no `side` and are always visible.

Grandchildren and nephews/nieces list extra possible phrases in
`alternateExamples` (for example `granddaughter` shows "My daughter's daughter
is my granddaughter." plus **Also: "My son's daughter is my granddaughter."**;
`grandson`, `nephew` and `niece` work the same way).

## 6. Countries

The Countries submodule shows 196 countries grouped by continent (Africa, America,
Asia, Europe, Oceania). Each country has its flag (image from FlagCDN with emoji fallback), ISO code,
English name, Spanish name and an example sentence. The default selection is
`argentina`.

The toolbar offers continent chips (**All** by default) and a search field that
filters by English or Spanish name. Each continent heading can be collapsed or
expanded (all open by default); while searching, groups stay expanded so results
remain visible. If the selected country is filtered out, the detail panel moves
to the first visible result.

## 7. Fruits

The Fruits submodule shows 53 fruits grouped by type (Citrus, Berries & grapes,
Tropical, Stone fruits, Fruits used as vegetables, Other). Each fruit has an
emoji, an English name, a Spanish name, an example sentence and an `image`
ingredient name for
TheMealDB (`https://www.themealdb.com/images/ingredients/<image>.png`). The
default selection is `apple`.

Images are loaded from TheMealDB without a key and cached by the service worker
for offline use. When an ingredient image does not exist or fails to load, the
card and detail panel show the bundled `public/vocabulary/fruit-placeholder.svg`
image instead. Known 404 ingredient images are listed in `UNAVAILABLE_FRUIT_IMAGES`
inside `src/components/vocabulary/shared/fruitImage.js`; those fruits skip the
TheMealDB request and render the placeholder directly. `date` uses `Medjool Dates`
because `Dates` is not published by TheMealDB; `passion_fruit` is skipped because
the only available TheMealDB image is a can of juice, not a fruit photo. The toolbar offers type chips (**All** by default), an
English or Spanish search and collapsible type headings, matching the Countries
behavior.

## 8. Animals

The Animals submodule shows 60 animals in 6 groups of 10 (Pets, Farm animals,
Wild animals, Sea animals, Birds, Insects & small animals). Each animal has an
emoji, an English name, a Spanish name, an example sentence and an optional
note. The default selection is `dog`. Animals use only the member `emoji` and
never request remote images, so they work offline. Emojis must be supported by
iOS 12; avoid newer ones such as the flamingo (🦩), sloth, otter or seal.

The toolbar offers type chips (**All** by default), an English or Spanish
search and collapsible group headings, matching the Countries and Fruits
behavior.

## 9. Irregular Verbs

The Irregular Verbs submodule shows 60 verbs in 4 pattern groups: Same in all
three (`same_form`, 10), Past = participle (`past_participle`, 20), Vowel
changes (`vowel_changes`, 20) and Phrasal verbs (`phrasal`, 10). Each verb has a
base form (`en`), a Spanish meaning (`es`), `past`, `participle`, an example
sentence and an optional note. The default selection is `go`. Verb entries do
not use `emoji`, `image` or `code`.

The forms live in `IRREGULAR_VERB_FORMS` (`src/data/irregularVerbForms.js`),
which is also used by `pastForm`/`participleForm` in `sentenceBuilder.js`.
Phrasal verbs reuse the head form from this map (for example `wake up` →
`woke up` / `woken up`). The toolbar offers pattern chips (**All** by default),
a search across base, Spanish, past and participle, and collapsible headings.
Cards show only non-repeated forms; tapping a verb shows the full detail.
Pronunciation reads the three forms together (for example "go, went, gone").

## 10. Vegetables

The Vegetables submodule shows 48 items grouped by type (Leafy greens, Root
vegetables, Tubers & rhizomes, Bulbs & alliums, Stems & flowers, Fruits used as
vegetables). It includes botanical vegetables and also reuses the Fruits
"Fruits used as vegetables" group (tomato, cucumber, eggplant, bell pepper,
zucchini, pumpkin, olive, avocado) because they are commonly treated as vegetables.
Each item has an English name, Spanish name, a TheMealDB ingredient image slug
and an example sentence. The default selection is `carrot`.

## 11. Vehicles

The Vehicles submodule shows 40 vehicles grouped by where they travel (Road,
Rail, Air & cable, Water, Special vehicles). Each vehicle has an English name,
Spanish name, an emoji, an example sentence and an optional note. The default
selection is `car`. Vehicle entries do not use `image` or `code`.

Image URLs and unavailable-image handling are shared through
`src/components/vocabulary/shared/fruitImage.js` (`mealDbImageUrl`,
`UNAVAILABLE_MEALDB_IMAGES`). Members whose image is unavailable or fails to
load use the local vegetable placeholder (`public/vocabulary/vegetable-placeholder.svg`).

## 12. Sports

The Sports submodule shows 40 sports grouped by type (Ball sports,
Racket & target, Water & adventure, Winter & wheels, Fitness & combat). Each
sport has an English name, Spanish name, an emoji and an example sentence. The
default selection is `soccer`. Sport entries do not use `image` or `code`.

## 13. Professions

The Professions submodule shows 40 professions grouped by field (Health & care,
Education & science, Public service & law, Trades & transport, Arts & business).
Each profession has an English name, Spanish name, an emoji and an example
sentence. The default selection is `doctor`. Profession entries do not use
`image` or `code`.

## 14. Human Body

The Human Body submodule shows 40 body parts grouped by area (Head & face,
Torso, Arms & hands, Legs & feet, Inside the body). Each part has an English
name, Spanish name, an emoji and an example sentence. The default selection is
`head`. Body part entries do not use `image` or `code`.

The module also renders an interactive inline SVG body map (`BodyDiagram.jsx`)
with 13 clickable segmented zones defined in `bodyDiagramRegions.js`:
`head`, `neck`, `shoulder`, `chest`, `belly` (stomach area), `hip`, `arm`,
`elbow`, `hand`, `thigh`, `knee`, `calf` (shins) and `foot`. The segmented
layout follows the `cuerpo-zonas.html` structure (single front-view silhouette,
background-colored strokes between zones, amber active highlight). The parts not
mapped to a diagram zone remain available in the grouped cards, search and
detail panel.

Clicking, tapping or keyboard-activating a zone selects the matching member,
clears any filter/search that hides it and updates the detail panel. The panel
shows the selected word as a large label and provides a `<details>` list of
diagram zones for browsers where SVG focus is unreliable (Safari 12). The SVG
uses no external assets or new dependencies.

## 15. Relationships

The Relationships submodule shows 30 people and relationship roles grouped by
type (Friendship & social, Love & partnership, Work & school, Community & roles).
Each item has an English name, Spanish name, an emoji and an example sentence.
The default selection is `friend`. Relationship entries do not use `image` or
`code`. Family members by blood or marriage (for example spouse, in-laws,
stepfamily) belong in the Family topic instead.

## 16. House Parts

The House Parts submodule shows 40 house-related words grouped by area
(Outside, Rooms, Inside parts, Kitchen & bath, Home items). Each item has an
English name, Spanish name, an emoji and an example sentence. The default
selection is `bedroom`. House entries do not use `image` or `code`.

The module also renders an interactive inline SVG house cross-section
(`HouseDiagram.jsx`) with clickable zones defined in `houseDiagramRegions.js`.
Zones map to vocabulary members (for example roof, chimney, bedroom, kitchen,
bathroom, living room, stairs, door, window, garage, garden). Parts not mapped
to a diagram zone remain available in the grouped cards, search and detail
panel.

Clicking, tapping or keyboard-activating a zone selects the matching member,
clears any filter/search that hides it and updates the detail panel. The panel
shows the selected word as a large label and provides a `<details>` list of
diagram zones for browsers where SVG focus is unreliable (Safari 12). The SVG
uses no external assets or new dependencies.

## 17. UI notes

- Vocabulary opens on a topic list built from `vocabularyManifest` metadata.
  Tapping a topic lazy-loads its data and submodule, then renders it with a back
  button to return to the topic list. Submodule components live in
  `src/components/vocabulary/<topic>/` and shared code in
  `src/components/vocabulary/shared/`.
- The Family tree is rendered as generation rows with simple CSS connectors and
  horizontal scrolling on narrow screens. Countries, Fruits, Animals, Irregular
  Verbs, Vegetables, Vehicles, Sports, Professions, Human Body, Relationships
  and House Parts are rendered as grouped card grids. The Human Body module adds
  an interactive SVG body map beside the cards, and House Parts adds an
  interactive SVG house map.
- Audio uses `speak()` from `src/services/tts.js`.
- The **Show translation** toggle (off by default) controls whether the Spanish
  meaning (`member.es`) is rendered in the cards and the detail panel. The
  preference is stored in `localStorage` under
  `english-practice-vocabulary-settings-v1`; if storage is unavailable it falls
  back to off.
- The detail panel (`WordDetail`) shows the selected member's image (flag or
  TheMealDB food image, with fallback) or its emoji when there is no image, the
  verb forms for irregular verbs (shown without repeating identical forms),
  word, translation, example, `alternateExamples` under **Also:** and an optional
  note.
- Selection and playback state are not persisted (intentional, like the
  Builder).
- Keep CSS compatible with Safari 12: no flex `gap` without a fallback, no
  `:focus-visible` and no `inset`.
