import assert from 'node:assert/strict'
import { vocabularyManifest, vocabularyCategories, getVocabularyCategoryMeta, loadAllVocabularyCategories } from '../src/data/vocabulary/index.js'
import { familyTree } from '../src/data/vocabulary/family.js'
import { countriesCategory } from '../src/data/vocabulary/countries.js'
import { fruitsCategory } from '../src/data/vocabulary/fruits.js'
import { animalsCategory } from '../src/data/vocabulary/animals.js'
import { irregularVerbsCategory } from '../src/data/vocabulary/irregularVerbs.js'
import { vegetablesCategory } from '../src/data/vocabulary/vegetables.js'
import { vehiclesCategory } from '../src/data/vocabulary/vehicles.js'
import { sportsCategory } from '../src/data/vocabulary/sports.js'
import { professionsCategory } from '../src/data/vocabulary/professions.js'
import { bodyCategory } from '../src/data/vocabulary/body.js'
import { relationshipsCategory } from '../src/data/vocabulary/relationships.js'
import { houseCategory } from '../src/data/vocabulary/house.js'
import { BODY_DIAGRAM_VIEWBOX, bodyDiagramRegions } from '../src/components/vocabulary/body/bodyDiagramRegions.js'
import { HOUSE_DIAGRAM_VIEWBOX, houseDiagramRegions } from '../src/components/vocabulary/house/houseDiagramRegions.js'
import { IRREGULAR_VERB_FORMS } from '../src/data/irregularVerbForms.js'
import { pastForm, participleForm } from '../src/data/sentenceBuilder.js'
import { UNAVAILABLE_MEALDB_IMAGES, UNAVAILABLE_FRUIT_IMAGES, mealDbImageUrl } from '../src/components/vocabulary/shared/fruitImage.js'
import { filterMembersBySide } from '../src/utils/vocabularySide.js'

var GENDERS = ['male', 'female', 'neutral']
var SIDES = ['paternal', 'maternal']

assert.ok(Array.isArray(vocabularyManifest) && vocabularyManifest.length > 0, 'vocabularyManifest must not be empty')
assert.ok(Array.isArray(vocabularyCategories) && vocabularyCategories.length > 0, 'vocabularyCategories must not be empty')
assert.deepEqual(vocabularyCategories.map(function (c) { return c.id }), vocabularyManifest.map(function (c) { return c.id }), 'index categories must match manifest order')

var loadedCategories = await loadAllVocabularyCategories()

var categoryIds = new Set()

loadedCategories.forEach(function (category) {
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
    var hasPast = typeof member.past === 'string' && member.past.length > 0
    var hasParticiple = typeof member.participle === 'string' && member.participle.length > 0
    var hasVerbForms = member.past !== undefined || member.participle !== undefined
    var hasImage = typeof member.image === 'string' && member.image.length > 0
    if (hasVerbForms) {
      assert.ok(hasPast, 'missing past for ' + member.id)
      assert.ok(hasParticiple, 'missing participle for ' + member.id)
    } else if (!hasImage) {
      assert.ok(member.emoji && typeof member.emoji === 'string', 'missing emoji for ' + member.id)
    }
    if (member.gender !== undefined) {
      assert.ok(GENDERS.indexOf(member.gender) !== -1, 'invalid gender for ' + member.id + ': ' + member.gender)
    }
    if (member.side !== undefined) {
      assert.ok(SIDES.indexOf(member.side) !== -1, 'invalid side for ' + member.id + ': ' + member.side)
    }
    assert.ok(sectionIds.has(member[sectionKey]), 'unknown ' + sectionKey + ' for ' + member.id + ': ' + member[sectionKey])
    membersPerSection[member[sectionKey]] = (membersPerSection[member[sectionKey]] || 0) + 1
    var exampleLower = member.example.toLowerCase()
    var exampleMatches = exampleLower.indexOf(member.en.toLowerCase()) !== -1 ||
      (hasPast && exampleLower.indexOf(member.past.toLowerCase()) !== -1) ||
      (hasParticiple && exampleLower.indexOf(member.participle.toLowerCase()) !== -1)
    assert.ok(
      exampleMatches,
      'example must contain the word or a verb form for ' + member.id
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

assert.equal(getVocabularyCategoryMeta(vocabularyCategories[0].id).id, vocabularyCategories[0].id, 'getVocabularyCategoryMeta should find a known category')
assert.equal(getVocabularyCategoryMeta('missing-category').id, vocabularyCategories[0].id, 'getVocabularyCategoryMeta should fall back to the first category')

// Family-specific: grandchildren and nephews/nieces expose an alternative sentence.
;['grandson', 'granddaughter', 'nephew', 'niece'].forEach(function (id) {
  var member = familyTree.members.filter(function (item) { return item.id === id })[0]
  assert.ok(member, 'missing member: ' + id)
  assert.ok(Array.isArray(member.alternateExamples) && member.alternateExamples.length > 0, id + ' must define alternateExamples')
})

// Family side filter: paternal and maternal show 26 members each (side + central), both shows all 31.
var paternal = filterMembersBySide(familyTree.members, 'paternal')
var maternal = filterMembersBySide(familyTree.members, 'maternal')
var both = filterMembersBySide(familyTree.members, 'both')
assert.equal(paternal.length, 26)
assert.equal(maternal.length, 26)
assert.equal(both.length, familyTree.members.length)
assert.equal(both.length, 31)
assert.ok(paternal.every(function (member) { return !member.side || member.side === 'paternal' }), 'paternal filter leaked a non-paternal side')
assert.ok(maternal.every(function (member) { return !member.side || member.side === 'maternal' }), 'maternal filter leaked a non-maternal side')
assert.ok(paternal.some(function (member) { return member.id === 'you' }), 'central member you must stay visible in paternal')
assert.ok(maternal.some(function (member) { return member.id === 'you' }), 'central member you must stay visible in maternal')
assert.ok(paternal.some(function (member) { return member.id === 'wife' }), 'marriage/in-law members must stay visible in paternal')
assert.ok(maternal.some(function (member) { return member.id === 'husband' }), 'marriage/in-law members must stay visible in maternal')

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
assert.equal(UNAVAILABLE_MEALDB_IMAGES.length, 23, 'unexpected unavailable MealDB image count')
assert.equal(new Set(UNAVAILABLE_MEALDB_IMAGES).size, UNAVAILABLE_MEALDB_IMAGES.length, 'duplicate unavailable MealDB image')
assert.equal(UNAVAILABLE_FRUIT_IMAGES, UNAVAILABLE_MEALDB_IMAGES, 'fruit alias should match shared MealDB list')
var fruitIds = new Set(fruitsCategory.members.map(function (member) { return member.id }))
var unavailableFruitImages = UNAVAILABLE_MEALDB_IMAGES.filter(function (image) {
  return fruitsCategory.members.some(function (member) { return member.image === image })
})
assert.equal(unavailableFruitImages.length, 22, 'unexpected unavailable fruit image count')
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

// Vegetables: 40 botanical vegetables + 8 culinary vegetables (fruit group) = 48.
assert.equal(vegetablesCategory.id, 'vegetables')
assert.equal(vegetablesCategory.label, 'Vegetables')
assert.equal(vegetablesCategory.members.length, 48)
assert.equal(vegetablesCategory.groups.length, 6)
assert.equal(vegetablesCategory.defaultMemberId, 'carrot')
var vegetableGroupIds = vegetablesCategory.groups.map(function (group) { return group.id })
assert.deepEqual(vegetableGroupIds, ['leafy_greens', 'roots', 'tubers_rhizomes', 'bulbs_alliums', 'stems_flowers', 'fruits_used_as_vegetables'])
var vegetableIds = new Set(vegetablesCategory.members.map(function (member) { return member.id }))
var fruitSavoryIds = new Set(fruitsCategory.members.filter(function (member) { return member.group === 'savory' }).map(function (member) { return member.id }))
vegetablesCategory.members.forEach(function (member) {
  assert.ok(typeof member.image === 'string' && member.image.length > 0, 'vegetable missing image: ' + member.id)
  assert.equal(member.code, undefined, 'vegetable must not rely on a flag image: ' + member.id)
  var url = mealDbImageUrl(member)
  if (UNAVAILABLE_MEALDB_IMAGES.indexOf(member.image) !== -1) {
    assert.equal(url, '', 'unavailable vegetable image must not request TheMealDB: ' + member.id)
  } else {
    assert.equal(
      url,
      'https://www.themealdb.com/images/ingredients/' + encodeURIComponent(member.image) + '.png',
      'unexpected TheMealDB URL for ' + member.id
    )
  }
})
// The Fruits "savory" group is intentionally reused in Vegetables.
fruitSavoryIds.forEach(function (id) {
  assert.ok(vegetableIds.has(id), 'vegetable module should include fruit-used-as-vegetable: ' + id)
})
var vegetableOnlyMembers = vegetablesCategory.members.filter(function (member) { return !fruitSavoryIds.has(member.id) })
vegetableOnlyMembers.forEach(function (member) {
  var lower = member.en.toLowerCase()
  var forbidden = ['pea', 'bean', 'okra', 'squash', 'corn', 'avocado', 'cucumber', 'pepper', 'tomato', 'eggplant', 'pumpkin', 'zucchini', 'olive']
  forbidden.forEach(function (word) {
    assert.equal(lower.indexOf(word), -1, 'botanical vegetable list must not include fruit-like item: ' + member.id)
  })
})
UNAVAILABLE_MEALDB_IMAGES.forEach(function (image) {
  assert.ok(
    fruitsCategory.members.some(function (member) { return member.image === image }) ||
      vegetablesCategory.members.some(function (member) { return member.image === image }),
    'unavailable image not used by a food item: ' + image
  )
})

// Vehicles: 40 vehicles across 5 groups with emoji icons.
assert.equal(vehiclesCategory.id, 'vehicles')
assert.equal(vehiclesCategory.label, 'Vehicles')
assert.equal(vehiclesCategory.members.length, 40)
assert.equal(vehiclesCategory.groups.length, 5)
assert.equal(vehiclesCategory.defaultMemberId, 'car')
var vehicleGroupIds = vehiclesCategory.groups.map(function (group) { return group.id })
assert.deepEqual(vehicleGroupIds, ['road', 'rail', 'air', 'water', 'special'])
var vehicleIds = new Set()
vehiclesCategory.members.forEach(function (member) {
  assert.ok(!vehicleIds.has(member.id), 'duplicate vehicle id: ' + member.id)
  vehicleIds.add(member.id)
  assert.ok(member.emoji && member.emoji.length > 0, 'vehicle missing emoji: ' + member.id)
  assert.equal(member.image, undefined, 'vehicle must not rely on a remote image: ' + member.id)
  assert.equal(member.code, undefined, 'vehicle must not rely on a flag image: ' + member.id)
})
var vehicleGroupCounts = {}
vehiclesCategory.members.forEach(function (member) {
  vehicleGroupCounts[member.group] = (vehicleGroupCounts[member.group] || 0) + 1
})
assert.equal(vehicleGroupCounts.road, 8, 'unexpected road vehicle count')
assert.equal(vehicleGroupCounts.rail, 8, 'unexpected rail vehicle count')
assert.equal(vehicleGroupCounts.air, 8, 'unexpected air vehicle count')
assert.equal(vehicleGroupCounts.water, 8, 'unexpected water vehicle count')
assert.equal(vehicleGroupCounts.special, 8, 'unexpected special vehicle count')

// Sports: 40 sports across 5 groups with emoji icons.
assert.equal(sportsCategory.id, 'sports')
assert.equal(sportsCategory.label, 'Sports')
assert.equal(sportsCategory.members.length, 40)
assert.equal(sportsCategory.groups.length, 5)
assert.equal(sportsCategory.defaultMemberId, 'soccer')
var sportGroupIds = sportsCategory.groups.map(function (group) { return group.id })
assert.deepEqual(sportGroupIds, ['ball', 'racket', 'water', 'winter', 'fitness'])
var sportIds = new Set()
sportsCategory.members.forEach(function (member) {
  assert.ok(!sportIds.has(member.id), 'duplicate sport id: ' + member.id)
  sportIds.add(member.id)
  assert.ok(member.emoji && member.emoji.length > 0, 'sport missing emoji: ' + member.id)
  assert.equal(member.image, undefined, 'sport must not rely on a remote image: ' + member.id)
  assert.equal(member.code, undefined, 'sport must not rely on a flag image: ' + member.id)
})
var sportGroupCounts = {}
sportsCategory.members.forEach(function (member) {
  sportGroupCounts[member.group] = (sportGroupCounts[member.group] || 0) + 1
})
assert.equal(sportGroupCounts.ball, 8, 'unexpected ball sport count')
assert.equal(sportGroupCounts.racket, 8, 'unexpected racket sport count')
assert.equal(sportGroupCounts.water, 8, 'unexpected water sport count')
assert.equal(sportGroupCounts.winter, 8, 'unexpected winter sport count')
assert.equal(sportGroupCounts.fitness, 8, 'unexpected fitness sport count')

// Professions: 40 professions across 5 field groups with emoji icons.
assert.equal(professionsCategory.id, 'professions')
assert.equal(professionsCategory.label, 'Professions')
assert.equal(professionsCategory.members.length, 40)
assert.equal(professionsCategory.groups.length, 5)
assert.equal(professionsCategory.defaultMemberId, 'doctor')
var professionGroupIds = professionsCategory.groups.map(function (group) { return group.id })
assert.deepEqual(professionGroupIds, ['health', 'education', 'service', 'trades', 'arts'])
var professionIds = new Set()
professionsCategory.members.forEach(function (member) {
  assert.ok(!professionIds.has(member.id), 'duplicate profession id: ' + member.id)
  professionIds.add(member.id)
  assert.ok(member.emoji && member.emoji.length > 0, 'profession missing emoji: ' + member.id)
  assert.equal(member.image, undefined, 'profession must not rely on a remote image: ' + member.id)
  assert.equal(member.code, undefined, 'profession must not rely on a flag image: ' + member.id)
})
var professionGroupCounts = {}
professionsCategory.members.forEach(function (member) {
  professionGroupCounts[member.group] = (professionGroupCounts[member.group] || 0) + 1
})
assert.equal(professionGroupCounts.health, 8, 'unexpected health profession count')
assert.equal(professionGroupCounts.education, 8, 'unexpected education profession count')
assert.equal(professionGroupCounts.service, 8, 'unexpected service profession count')
assert.equal(professionGroupCounts.trades, 8, 'unexpected trades profession count')
assert.equal(professionGroupCounts.arts, 8, 'unexpected arts profession count')

// Human Body: 40 body parts across 5 area groups with emoji icons.
assert.equal(bodyCategory.id, 'body')
assert.equal(bodyCategory.label, 'Human Body')
assert.equal(bodyCategory.members.length, 40)
assert.equal(bodyCategory.groups.length, 5)
assert.equal(bodyCategory.defaultMemberId, 'head')
var bodyGroupIds = bodyCategory.groups.map(function (group) { return group.id })
assert.deepEqual(bodyGroupIds, ['head', 'torso', 'arms', 'legs', 'inside'])
var bodyIds = new Set()
bodyCategory.members.forEach(function (member) {
  assert.ok(!bodyIds.has(member.id), 'duplicate body part id: ' + member.id)
  bodyIds.add(member.id)
  assert.ok(member.emoji && member.emoji.length > 0, 'body part missing emoji: ' + member.id)
  assert.equal(member.image, undefined, 'body part must not rely on a remote image: ' + member.id)
  assert.equal(member.code, undefined, 'body part must not rely on a flag image: ' + member.id)
})
var bodyGroupCounts = {}
bodyCategory.members.forEach(function (member) {
  bodyGroupCounts[member.group] = (bodyGroupCounts[member.group] || 0) + 1
})
assert.equal(bodyGroupCounts.head, 8, 'unexpected head body part count')
assert.equal(bodyGroupCounts.torso, 8, 'unexpected torso body part count')
assert.equal(bodyGroupCounts.arms, 8, 'unexpected arms body part count')
assert.equal(bodyGroupCounts.legs, 8, 'unexpected legs body part count')
assert.equal(bodyGroupCounts.inside, 8, 'unexpected inside body part count')

// Body diagram: 13 mapped zones, every one points at a body member.
assert.equal(BODY_DIAGRAM_VIEWBOX, '0 0 300 620', 'unexpected body diagram viewBox')
assert.ok(Array.isArray(bodyDiagramRegions) && bodyDiagramRegions.length === 13, 'body diagram needs 13 zones')
var diagramMemberIds = new Set()
bodyDiagramRegions.forEach(function (region) {
  assert.ok(region.memberId && typeof region.memberId === 'string', 'diagram region needs a memberId')
  assert.ok(region.label && typeof region.label === 'string', 'diagram region needs a label: ' + region.memberId)
  assert.ok(bodyIds.has(region.memberId), 'diagram region references unknown body member: ' + region.memberId)
  assert.ok(!diagramMemberIds.has(region.memberId), 'duplicate diagram region member: ' + region.memberId)
  diagramMemberIds.add(region.memberId)
  assert.ok(Array.isArray(region.shapes) && region.shapes.length > 0, 'diagram region needs shapes: ' + region.memberId)
  region.shapes.forEach(function (shape) {
    assert.ok(shape && (shape.type === 'path' || shape.type === 'ellipse' || shape.type === 'circle' || shape.type === 'rect'), 'unsupported diagram shape for: ' + region.memberId)
    if (shape.type === 'path') {
      assert.ok(typeof shape.d === 'string' && shape.d.length > 0, 'diagram path needs d: ' + region.memberId)
    } else if (shape.type === 'rect') {
      assert.ok(typeof shape.x === 'number' && typeof shape.y === 'number', 'diagram rect needs coordinates: ' + region.memberId)
    } else {
      assert.ok(typeof shape.cx === 'number' && typeof shape.cy === 'number', 'diagram shape needs coordinates: ' + region.memberId)
    }
  })
})
assert.deepEqual(Array.from(diagramMemberIds), ['head', 'neck', 'shoulder', 'chest', 'belly', 'hip', 'arm', 'elbow', 'hand', 'thigh', 'knee', 'calf', 'foot'])

// Relationships: 30 people/roles across 4 groups with emoji icons.
assert.equal(relationshipsCategory.id, 'relationships')
assert.equal(relationshipsCategory.label, 'Relationships')
assert.equal(relationshipsCategory.members.length, 30)
assert.equal(relationshipsCategory.groups.length, 4)
assert.equal(relationshipsCategory.defaultMemberId, 'friend')
var relationshipGroupIds = relationshipsCategory.groups.map(function (group) { return group.id })
assert.deepEqual(relationshipGroupIds, ['friendship', 'love', 'work_school', 'community'])
var relationshipIds = new Set()
relationshipsCategory.members.forEach(function (member) {
  assert.ok(!relationshipIds.has(member.id), 'duplicate relationship id: ' + member.id)
  relationshipIds.add(member.id)
  assert.ok(member.emoji && member.emoji.length > 0, 'relationship missing emoji: ' + member.id)
  assert.equal(member.image, undefined, 'relationship must not rely on a remote image: ' + member.id)
  assert.equal(member.code, undefined, 'relationship must not rely on a flag image: ' + member.id)
})
var relationshipGroupCounts = {}
relationshipsCategory.members.forEach(function (member) {
  relationshipGroupCounts[member.group] = (relationshipGroupCounts[member.group] || 0) + 1
})
assert.equal(relationshipGroupCounts.friendship, 8, 'unexpected friendship relationship count')
assert.equal(relationshipGroupCounts.love, 6, 'unexpected love relationship count')
assert.equal(relationshipGroupCounts.work_school, 8, 'unexpected work/school relationship count')
assert.equal(relationshipGroupCounts.community, 8, 'unexpected community relationship count')

// House Parts: 40 items across 5 groups with emoji icons and an interactive map.
assert.equal(houseCategory.id, 'house')
assert.equal(houseCategory.label, 'House Parts')
assert.equal(houseCategory.members.length, 40)
assert.equal(houseCategory.groups.length, 5)
assert.equal(houseCategory.defaultMemberId, 'bedroom')
var houseGroupIds = houseCategory.groups.map(function (group) { return group.id })
assert.deepEqual(houseGroupIds, ['outside', 'rooms', 'inside_parts', 'kitchen_bath', 'home_items'])
var houseIds = new Set()
houseCategory.members.forEach(function (member) {
  assert.ok(!houseIds.has(member.id), 'duplicate house part id: ' + member.id)
  houseIds.add(member.id)
  assert.ok(member.emoji && member.emoji.length > 0, 'house part missing emoji: ' + member.id)
  assert.equal(member.image, undefined, 'house part must not rely on a remote image: ' + member.id)
  assert.equal(member.code, undefined, 'house part must not rely on a flag image: ' + member.id)
})
var houseGroupCounts = {}
houseCategory.members.forEach(function (member) {
  houseGroupCounts[member.group] = (houseGroupCounts[member.group] || 0) + 1
})
assert.equal(houseGroupCounts.outside, 8, 'unexpected outside house part count')
assert.equal(houseGroupCounts.rooms, 8, 'unexpected rooms house part count')
assert.equal(houseGroupCounts.inside_parts, 8, 'unexpected inside parts house part count')
assert.equal(houseGroupCounts.kitchen_bath, 8, 'unexpected kitchen/bath house part count')
assert.equal(houseGroupCounts.home_items, 8, 'unexpected home items house part count')

assert.equal(HOUSE_DIAGRAM_VIEWBOX, '0 0 320 320', 'unexpected house diagram viewBox')
assert.ok(Array.isArray(houseDiagramRegions) && houseDiagramRegions.length >= 10, 'house diagram needs zones')
var houseDiagramMemberIds = new Set()
houseDiagramRegions.forEach(function (region) {
  assert.ok(region.memberId && typeof region.memberId === 'string', 'house diagram region needs a memberId')
  assert.ok(region.label && typeof region.label === 'string', 'house diagram region needs a label: ' + region.memberId)
  assert.ok(houseIds.has(region.memberId), 'house diagram region references unknown member: ' + region.memberId)
  assert.ok(!houseDiagramMemberIds.has(region.memberId), 'duplicate house diagram region member: ' + region.memberId)
  houseDiagramMemberIds.add(region.memberId)
  assert.ok(Array.isArray(region.shapes) && region.shapes.length > 0, 'house diagram region needs shapes: ' + region.memberId)
  region.shapes.forEach(function (shape) {
    assert.ok(shape && (shape.type === 'path' || shape.type === 'ellipse' || shape.type === 'circle' || shape.type === 'rect'), 'unsupported house diagram shape for: ' + region.memberId)
    if (shape.type === 'path') {
      assert.ok(typeof shape.d === 'string' && shape.d.length > 0, 'house diagram path needs d: ' + region.memberId)
    } else if (shape.type === 'rect') {
      assert.ok(typeof shape.x === 'number' && typeof shape.y === 'number', 'house diagram rect needs coordinates: ' + region.memberId)
    } else {
      assert.ok(typeof shape.cx === 'number' && typeof shape.cy === 'number', 'house diagram shape needs coordinates: ' + region.memberId)
    }
  })
})

// Irregular verbs: 60 verbs in 4 pattern groups sharing forms with the Builder.
assert.equal(irregularVerbsCategory.id, 'irregular_verbs')
assert.equal(irregularVerbsCategory.label, 'Irregular Verbs')
assert.equal(irregularVerbsCategory.members.length, 60)
assert.equal(irregularVerbsCategory.groups.length, 4)
assert.equal(irregularVerbsCategory.defaultMemberId, 'go')
var verbGroupIds = irregularVerbsCategory.groups.map(function (group) { return group.id })
assert.deepEqual(verbGroupIds, ['same_form', 'past_participle', 'vowel_changes', 'phrasal'])
var verbGroupCounts = {}
irregularVerbsCategory.members.forEach(function (member) {
  verbGroupCounts[member.group] = (verbGroupCounts[member.group] || 0) + 1
  assert.ok(typeof member.past === 'string' && member.past.length > 0, 'verb missing past: ' + member.id)
  assert.ok(typeof member.participle === 'string' && member.participle.length > 0, 'verb missing participle: ' + member.id)
  var parts = member.en.split(' ')
  var head = parts[0]
  var tail = parts.length > 1 ? ' ' + parts.slice(1).join(' ') : ''
  var forms = IRREGULAR_VERB_FORMS[head]
  assert.ok(forms, 'missing shared irregular forms for ' + head)
  assert.equal(forms.past + tail, member.past, 'past mismatch for ' + member.id)
  assert.equal(forms.participle + tail, member.participle, 'participle mismatch for ' + member.id)
  assert.equal(pastForm({ base: member.en }), member.past, 'Builder past mismatch for ' + member.id)
  assert.equal(participleForm({ base: member.en }), member.participle, 'Builder participle mismatch for ' + member.id)
  assert.ok(
    member.past.toLowerCase() !== (member.en + 'ed').toLowerCase() ||
      member.participle.toLowerCase() !== (member.en + 'ed').toLowerCase(),
    'verb must have an irregular form: ' + member.id
  )
  assert.equal(member.emoji, undefined, 'irregular verb should not need emoji: ' + member.id)
  assert.equal(member.image, undefined, 'irregular verb should not need remote image: ' + member.id)
  assert.equal(member.code, undefined, 'irregular verb should not need flag image: ' + member.id)
})
assert.equal(verbGroupCounts.same_form, 10, 'unexpected same_form verb count')
assert.equal(verbGroupCounts.past_participle, 20, 'unexpected past_participle verb count')
assert.equal(verbGroupCounts.vowel_changes, 20, 'unexpected vowel_changes verb count')
assert.equal(verbGroupCounts.phrasal, 10, 'unexpected phrasal verb count')

console.log('vocabulary validation: OK')
