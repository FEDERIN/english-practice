import assert from 'node:assert/strict'
import { vocabularyCategories, getVocabularyCategory } from '../src/data/vocabulary/index.js'
import { familyTree } from '../src/data/vocabulary/family.js'
import { countriesCategory } from '../src/data/vocabulary/countries.js'
import { fruitsCategory } from '../src/data/vocabulary/fruits.js'
import { animalsCategory } from '../src/data/vocabulary/animals.js'
import { UNAVAILABLE_FRUIT_IMAGES, mealDbImageUrl } from '../src/components/vocabulary/shared/fruitImage.js'
import { filterMembersBySide } from '../src/utils/vocabularySide.js'

var GENDERS = ['male', 'female', 'neutral']
var SIDES = ['paternal', 'maternal']

assert.ok(Array.isArray(vocabularyCategories) && vocabularyCategories.length > 0, 'vocabularyCategories must not be empty')

var categoryIds = new Set()

vocabularyCategories.forEach(function (category) {
  assert.ok(category.id && typeof category.id === 'string', 'category id required')
  assert.ok(!categoryIds.has(category.id), 'duplicate category id: ' + category.id)
  categoryIds.add(category.id)
  assert.ok(category.label && typeof category.label === 'string', 'category label required for ' + category.id)
  assert.ok(category.description && typeof category.description === 'string', 'category description required for ' + category.id)

  var sections = category.generations || category.groups
  var sectionKey = category.generations ? 'generation' : 'group'
  assert.ok(Array.isArray(sections) && sections.length > 0, 'generations or groups required for ' + category.id)
  assert.ok(Array.isArray(category.members) && category.members.length > 0, 'members required for ' + category.id)

  var sectionIds = new Set()
  sections.forEach(function (section) {
    assert.ok(section.id && typeof section.id === 'string', 'section id required in ' + category.id)
    assert.ok(!sectionIds.has(section.id), 'duplicate section id in ' + category.id + ': ' + section.id)
    sectionIds.add(section.id)
    assert.ok(section.label && typeof section.label === 'string', 'section label required for ' + section.id)
  })

  var memberIds = new Set()
  var membersPerSection = {}

  category.members.forEach(function (member) {
    assert.ok(member.id && typeof member.id === 'string', 'member id required in ' + category.id)
    assert.ok(!memberIds.has(member.id), 'duplicate member id in ' + category.id + ': ' + member.id)
    memberIds.add(member.id)
    assert.ok(member.en && typeof member.en === 'string', 'missing en for ' + member.id)
    assert.ok(member.es && typeof member.es === 'string', 'missing es for ' + member.id)
    assert.ok(member.example && typeof member.example === 'string', 'missing example for ' + member.id)
    assert.ok(member.emoji && typeof member.emoji === 'string', 'missing emoji for ' + member.id)
    if (member.gender !== undefined) {
      assert.ok(GENDERS.indexOf(member.gender) !== -1, 'invalid gender for ' + member.id + ': ' + member.gender)
    }
    if (member.side !== undefined) {
      assert.ok(SIDES.indexOf(member.side) !== -1, 'invalid side for ' + member.id + ': ' + member.side)
    }
    assert.ok(sectionIds.has(member[sectionKey]), 'unknown ' + sectionKey + ' for ' + member.id + ': ' + member[sectionKey])
    membersPerSection[member[sectionKey]] = (membersPerSection[member[sectionKey]] || 0) + 1
    assert.ok(
      member.example.toLowerCase().indexOf(member.en.toLowerCase()) !== -1,
      'example must contain "' + member.en + '" for ' + member.id
    )
    if (member.alternateExamples !== undefined) {
      assert.ok(Array.isArray(member.alternateExamples), 'alternateExamples must be an array for ' + member.id)
      member.alternateExamples.forEach(function (example) {
        assert.ok(typeof example === 'string' && example.length > 0, 'invalid alternateExample for ' + member.id)
        assert.ok(
          example.toLowerCase().indexOf(member.en.toLowerCase()) !== -1,
          'alternateExample must contain "' + member.en + '" for ' + member.id
        )
      })
    }
  })

  sections.forEach(function (section) {
    assert.ok(membersPerSection[section.id] > 0, 'section without members in ' + category.id + ': ' + section.id)
  })

  if (category.defaultMemberId) {
    assert.ok(memberIds.has(category.defaultMemberId), 'defaultMemberId not found in ' + category.id + ': ' + category.defaultMemberId)
  }
})

assert.equal(getVocabularyCategory(vocabularyCategories[0].id).id, vocabularyCategories[0].id, 'getVocabularyCategory should find a known category')
assert.equal(getVocabularyCategory('missing-category').id, vocabularyCategories[0].id, 'getVocabularyCategory should fall back to the first category')

// Family-specific: grandchildren and nephews/nieces expose an alternative sentence.
;['grandson', 'granddaughter', 'nephew', 'niece'].forEach(function (id) {
  var member = familyTree.members.filter(function (item) { return item.id === id })[0]
  assert.ok(member, 'missing member: ' + id)
  assert.ok(Array.isArray(member.alternateExamples) && member.alternateExamples.length > 0, id + ' must define alternateExamples')
})

// Family side filter: paternal and maternal show 16 members each (side + central), both shows all 21.
var paternal = filterMembersBySide(familyTree.members, 'paternal')
var maternal = filterMembersBySide(familyTree.members, 'maternal')
var both = filterMembersBySide(familyTree.members, 'both')
assert.equal(paternal.length, 16)
assert.equal(maternal.length, 16)
assert.equal(both.length, familyTree.members.length)
assert.equal(both.length, 21)
assert.ok(paternal.every(function (member) { return !member.side || member.side === 'paternal' }), 'paternal filter leaked a non-paternal side')
assert.ok(maternal.every(function (member) { return !member.side || member.side === 'maternal' }), 'maternal filter leaked a non-maternal side')
assert.ok(paternal.some(function (member) { return member.id === 'you' }), 'central member you must stay visible in paternal')
assert.ok(maternal.some(function (member) { return member.id === 'you' }), 'central member you must stay visible in maternal')

// Countries-specific: 196 countries across 5 continents, each with a flag.
assert.equal(countriesCategory.id, 'countries')
assert.equal(countriesCategory.members.length, 196)
assert.equal(countriesCategory.groups.length, 5)
assert.equal(countriesCategory.defaultMemberId, 'argentina')
var groupIds = countriesCategory.groups.map(function (group) { return group.id })
assert.deepEqual(groupIds, ['africa', 'america', 'asia', 'europe', 'oceania'])
countriesCategory.members.forEach(function (member) {
  assert.ok(member.emoji && member.emoji.length > 0, 'country missing flag emoji: ' + member.id)
  assert.ok(typeof member.code === 'string' && /^[A-Z]{2}$/.test(member.code), 'country missing ISO code: ' + member.id)
  assert.ok(member.group, 'country missing continent: ' + member.id)
})
var argentina = countriesCategory.members.filter(function (member) { return member.id === 'argentina' })[0]
assert.ok(argentina, 'argentina must exist')
assert.equal(argentina.group, 'america')

// Fruits-specific: 53 fruits across 6 groups, each with an image slug.
assert.equal(fruitsCategory.id, 'fruits')
assert.equal(fruitsCategory.members.length, 53)
assert.equal(fruitsCategory.groups.length, 6)
assert.equal(fruitsCategory.defaultMemberId, 'apple')
var fruitGroupIds = fruitsCategory.groups.map(function (group) { return group.id })
assert.deepEqual(fruitGroupIds, ['citrus', 'berries', 'tropical', 'stone_fruits', 'savory', 'other'])
assert.equal(UNAVAILABLE_FRUIT_IMAGES.length, 22, 'unexpected unavailable fruit image count')
assert.equal(new Set(UNAVAILABLE_FRUIT_IMAGES).size, UNAVAILABLE_FRUIT_IMAGES.length, 'duplicate unavailable fruit image')
var fruitIds = new Set(fruitsCategory.members.map(function (member) { return member.id }))
UNAVAILABLE_FRUIT_IMAGES.forEach(function (image) {
  assert.ok(
    fruitsCategory.members.some(function (member) { return member.image === image }),
    'unavailable image not used by a fruit: ' + image
  )
})
fruitsCategory.members.forEach(function (member) {
  assert.ok(typeof member.image === 'string' && member.image.length > 0, 'fruit missing image: ' + member.id)
  var url = mealDbImageUrl(member)
  if (UNAVAILABLE_FRUIT_IMAGES.indexOf(member.image) !== -1) {
    assert.equal(url, '', 'unavailable fruit image must not request TheMealDB: ' + member.id)
  } else {
    assert.equal(
      url,
      'https://www.themealdb.com/images/ingredients/' + encodeURIComponent(member.image) + '.png',
      'unexpected TheMealDB URL for ' + member.id
    )
  }
})
assert.ok(fruitIds.has('date'), 'date fruit must exist')
var dateFruit = fruitsCategory.members.filter(function (member) { return member.id === 'date' })[0]
assert.equal(dateFruit.image, 'Medjool Dates', 'date must use an existing TheMealDB image')
var passionFruit = fruitsCategory.members.filter(function (member) { return member.id === 'passion_fruit' })[0]
assert.ok(passionFruit, 'passion_fruit must exist')
assert.equal(passionFruit.image, 'Passion Fruit', 'passion fruit should keep its canonical ingredient name')
assert.equal(mealDbImageUrl(passionFruit), '', 'passion fruit must skip TheMealDB because its image is a can of juice')

// Animals-specific: 60 animals across 6 groups, emoji-only (no remote images).
assert.equal(animalsCategory.id, 'animals')
assert.equal(animalsCategory.members.length, 60)
assert.equal(animalsCategory.groups.length, 6)
assert.equal(animalsCategory.defaultMemberId, 'dog')
var animalGroupIds = animalsCategory.groups.map(function (group) { return group.id })
assert.deepEqual(animalGroupIds, ['pets', 'farm', 'wild', 'sea', 'birds', 'insects'])
animalsCategory.groups.forEach(function (group) {
  var count = animalsCategory.members.filter(function (member) { return member.group === group.id }).length
  assert.equal(count, 10, 'expected 10 animals in group ' + group.id)
})
animalsCategory.members.forEach(function (member) {
  assert.ok(member.emoji && member.emoji.length > 0, 'animal missing emoji: ' + member.id)
  assert.equal(member.image, undefined, 'animal must not rely on a remote image: ' + member.id)
  assert.equal(member.code, undefined, 'animal must not rely on a flag image: ' + member.id)
})

console.log('vocabulary validation: OK')
