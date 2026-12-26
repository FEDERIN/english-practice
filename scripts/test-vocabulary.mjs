import assert from 'node:assert/strict'
import { vocabularyCategories, getVocabularyCategory } from '../src/data/vocabulary/index.js'

var GENDERS = ['male', 'female', 'neutral']

assert.ok(Array.isArray(vocabularyCategories) && vocabularyCategories.length > 0, 'vocabularyCategories must not be empty')

var categoryIds = new Set()

vocabularyCategories.forEach(function (category) {
  assert.ok(category.id && typeof category.id === 'string', 'category id required')
  assert.ok(!categoryIds.has(category.id), 'duplicate category id: ' + category.id)
  categoryIds.add(category.id)
  assert.ok(category.label && typeof category.label === 'string', 'category label required for ' + category.id)
  assert.ok(category.description && typeof category.description === 'string', 'category description required for ' + category.id)
  assert.ok(Array.isArray(category.generations) && category.generations.length > 0, 'generations required for ' + category.id)
  assert.ok(Array.isArray(category.members) && category.members.length > 0, 'members required for ' + category.id)

  var generationIds = new Set()
  category.generations.forEach(function (generation) {
    assert.ok(generation.id && typeof generation.id === 'string', 'generation id required in ' + category.id)
    assert.ok(!generationIds.has(generation.id), 'duplicate generation id in ' + category.id + ': ' + generation.id)
    generationIds.add(generation.id)
    assert.ok(generation.label && typeof generation.label === 'string', 'generation label required for ' + generation.id)
  })

  var memberIds = new Set()
  var membersPerGeneration = {}

  category.members.forEach(function (member) {
    assert.ok(member.id && typeof member.id === 'string', 'member id required in ' + category.id)
    assert.ok(!memberIds.has(member.id), 'duplicate member id in ' + category.id + ': ' + member.id)
    memberIds.add(member.id)
    assert.ok(member.en && typeof member.en === 'string', 'missing en for ' + member.id)
    assert.ok(member.es && typeof member.es === 'string', 'missing es for ' + member.id)
    assert.ok(member.example && typeof member.example === 'string', 'missing example for ' + member.id)
    assert.ok(member.emoji && typeof member.emoji === 'string', 'missing emoji for ' + member.id)
    assert.ok(GENDERS.indexOf(member.gender) !== -1, 'invalid gender for ' + member.id + ': ' + member.gender)
    assert.ok(generationIds.has(member.generation), 'unknown generation for ' + member.id + ': ' + member.generation)
    membersPerGeneration[member.generation] = (membersPerGeneration[member.generation] || 0) + 1
    assert.ok(
      member.example.toLowerCase().indexOf(member.en.toLowerCase()) !== -1,
      'example must contain "' + member.en + '" for ' + member.id
    )
  })

  category.generations.forEach(function (generation) {
    assert.ok(membersPerGeneration[generation.id] > 0, 'generation without members in ' + category.id + ': ' + generation.id)
  })

  if (category.defaultMemberId) {
    assert.ok(memberIds.has(category.defaultMemberId), 'defaultMemberId not found in ' + category.id + ': ' + category.defaultMemberId)
  }
})

assert.equal(getVocabularyCategory(vocabularyCategories[0].id).id, vocabularyCategories[0].id, 'getVocabularyCategory should find a known category')
assert.equal(getVocabularyCategory('missing-category').id, vocabularyCategories[0].id, 'getVocabularyCategory should fall back to the first category')

console.log('vocabulary validation: OK')
