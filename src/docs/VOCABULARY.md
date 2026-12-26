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
| `label` | `string` | Name shown in the category chips. |
| `description` | `string` | Short line shown above the tree. |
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
| `note` | `string` | Optional extra note. |
| `anchor` | `boolean` | Optional flag to highlight the reference node (for example, "you"). |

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

## 5. UI notes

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
- Selection and playback state are not persisted (intentional, like the
  Builder).
- Keep CSS compatible with Safari 12: no flex `gap` without a fallback, no
  `:focus-visible` and no `inset`.
