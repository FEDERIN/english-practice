export var FRUIT_PLACEHOLDER = './vocabulary/fruit-placeholder.svg'
export var VEGETABLE_PLACEHOLDER = './vocabulary/vegetable-placeholder.svg'

// These ingredient images are not published by TheMealDB (HTTP 404), even when
// the ingredient itself appears in the API ingredient list (e.g. Coconut).
// Skip the remote request and render the local placeholder directly.
export var UNAVAILABLE_MEALDB_IMAGES = [
  'Cantaloupe',
  'Coconut',
  'Custard Apple',
  'Dragon Fruit',
  'Feijoa',
  'Gooseberry',
  'Granadilla',
  'Grapes',
  'guava',
  'Lychee',
  'Mandarin',
  'Melon',
  'Mulberry',
  'Nectarine',
  'Passion Fruit',
  'Persimmon',
  'Plum',
  'Quince',
  'Soursop',
  'Star Fruit',
  'Tangerine',
  'Watermelon',
  'Cauliflower',
]

// Backward-compatible alias for existing fruit code/tests.
export var UNAVAILABLE_FRUIT_IMAGES = UNAVAILABLE_MEALDB_IMAGES

export function mealDbImageUrl(member) {
  if (!member || !member.image) return ''
  if (UNAVAILABLE_MEALDB_IMAGES.indexOf(member.image) !== -1) return ''
  return 'https://www.themealdb.com/images/ingredients/' + encodeURIComponent(member.image) + '.png'
}
