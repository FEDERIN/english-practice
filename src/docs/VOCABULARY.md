# Vocabulary

Documentation for the vocabulary module data used by
`src/data/vocabulary/index.js` and `src/components/vocabulary/`.

## 1. Purpose

`vocabularyCategories` lists the vocabulary topics shown in the Vocabulary
view. Each category is a tree of related words grouped by generations (for
example, a family tree). Selecting a member shows the English word, its
Spanish meaning, an example sentence and a pronunciation button.

The module is data-driven: adding a new category or member does not require
changing the components, as long as the data follows the contract below.

## 2. Category structure

``` js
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

## 3. Properties

| Property | Type | Purpose |
| --- | --- | --- |
| `id` | `string` | Unique, stable category identifier. |
| `label` | `string` | Name shown in the topic list and submodule title. |
| `description` | `string` | Short line shown on the topic card and above the tree. |
| `defaultMemberId` | `string` | Optional member selected when the category opens. |
| `generations` | `array` | Ordered rows of the tree, each with `id` and `label`. |
| `members` | `array` | People/words shown inside the generations. |

Each member has:

| Property | Type | Purpose |
| --- | --- | --- |
| `id` | `string` | Unique within the category. |
| `en` | `string` | English word, also sent to text-to-speech. |
| `es` | `string` | Spanish meaning. |
| `gender` | `string` | `male`, `female` or `neutral`. |
| `generation` | `string` | Id of the generation row where the member is placed. |
| `emoji` | `string` | Simple emoji supported by iOS 12. |
| `example` | `string` | Example sentence that contains the English word. |
| `alternateExamples` | `array` | Optional additional example sentences that also contain the English word. |
| `note` | `string` | Optional extra note. |
| `anchor` | `boolean` | Optional flag to highlight the reference node (for example, "you"). |
| `side` | `string` | Optional `paternal` or `maternal`; shown as `father's side` / `mother's side` on the card. |

## 4. Adding a category or member

1. Create a new file in `src/data/vocabulary/` that exports an object with the
   structure above, or add a member to `src/data/vocabulary/family.js`.
2. Register the new category in `src/data/vocabulary/index.js`
   (`vocabularyCategories`).
3. Register the component for the new submodule in `categoryModules` inside
   `src/components/vocabulary/Vocabulary.jsx`. Categories without a component
   show a “coming soon” message.
4. Run `npm.cmd test` to validate ids, fields, generations and examples.
5. Bump the service worker cache version in `public/sw.js` when deploying.

## 5. Family sides and examples

The Family submodule uses `you` (the member with `anchor: true`) as the fixed
reference person. The **Family side** filter offers **Paternal**, **Maternal**
and **Both** and starts on **Paternal** each time the submodule opens (it is
not persisted). Members without `side` (central family: parents, siblings,
children, grandchildren) are always visible; members with a `side` are shown
only when the filter matches or is **Both**.

The Family data represents both sides of the family with separate people that
share the same vocabulary words: `grandfather`/`grandmother`, `uncle`/`aunt` and
`cousin` are the paternal members (`side: "paternal"`), while
`grandfather_maternal`, `grandmother_maternal`, `uncle_maternal`,
`aunt_maternal` and `cousin_maternal` are the maternal ones
(`side: "maternal"`). For example, the two grandfather examples are
“My father's father is my grandfather.” and
“My mother's father is my grandfather.”.

Grandchildren and nephews/nieces list extra possible phrases in
`alternateExamples` (for example `granddaughter` shows “My daughter's daughter
is my granddaughter.” plus **Also: “My son's daughter is my granddaughter.”**;
`grandson`, `nephew` and `niece` work the same way).

## 6. UI notes

- Vocabulary opens on a topic list built from `vocabularyCategories`. Tapping a
  topic opens its submodule (for example, **Family** opens `FamilyTree`) with a
  back button to return to the topic list.
- The tree is rendered as generation rows with simple CSS connectors and
  horizontal scrolling on narrow screens.
- Audio uses `speak()` from `src/services/tts.js`.
- The **Show translation** toggle (off by default) controls whether the
  Spanish meaning (`member.es`) is rendered in the tree nodes and the detail
  panel. The preference is stored in `localStorage` under
  `english-practice-vocabulary-settings-v1`; if storage is unavailable it
  falls back to off.
- The detail panel shows the selected member's word, translation, example and
  any `alternateExamples` under **Also:**.
- Selection and playback state are not persisted (intentional, like the
  Builder).
- Keep CSS compatible with Safari 12: no flex `gap` without a fallback, no
  `:focus-visible` and no `inset`.
