export var PLURAL_EXCEPTIONS = {
  child: 'children',
  person: 'people',
  man: 'men',
  woman: 'women',
  foot: 'feet',
  tooth: 'teeth',
  mouse: 'mice',
  goose: 'geese',
  ox: 'oxen',
  sheep: 'sheep',
  fish: 'fish',
  deer: 'deer',
  series: 'series',
  species: 'species',
  knife: 'knives',
  wife: 'wives',
  life: 'lives',
  leaf: 'leaves',
  half: 'halves',
  shelf: 'shelves',
  wolf: 'wolves',
  cactus: 'cacti',
  focus: 'foci',
  fungus: 'fungi',
  nucleus: 'nuclei',
  spinach: 'spinach',
  lettuce: 'lettuce',
  broccoli: 'broccoli',
  tomato: 'tomatoes',
  potato: 'potatoes',
  syllabus: 'syllabi'
}

export function pluralize(text) {
  var raw = String(text == null ? '' : text).trim()
  if (!raw) return raw
  var space = raw.lastIndexOf(' ')
  var head = space === -1 ? '' : raw.slice(0, space + 1)
  var word = space === -1 ? raw : raw.slice(space + 1)
  var lower = word.toLowerCase()
  var known = PLURAL_EXCEPTIONS[lower]
  if (known) {
    if (word[0] === word[0].toUpperCase()) known = known.charAt(0).toUpperCase() + known.slice(1)
    return head + known
  }
  if (/(s|x|z|ch|sh)$/i.test(word)) return head + word + 'es'
  if (/[^aeiou]y$/i.test(word)) return head + word.slice(0, -1) + 'ies'
  return head + word + 's'
}
