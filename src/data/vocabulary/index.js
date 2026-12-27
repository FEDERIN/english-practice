import { vocabularyManifest } from './manifest.js'

export { vocabularyManifest } from './manifest.js'

// Lightweight metadata for the topic list (no member data).
export var vocabularyCategories = vocabularyManifest.map(function (entry) {
  return {
    id: entry.id,
    label: entry.label,
    description: entry.description,
    memberCount: entry.memberCount,
  }
})

var dataCache = {}
var dataPromises = {}

export function getVocabularyCategoryMeta(id) {
  for (var i = 0; i < vocabularyManifest.length; i++) {
    if (vocabularyManifest[i].id === id) return vocabularyManifest[i]
  }
  return vocabularyManifest[0]
}

export function loadVocabularyCategory(id) {
  var entry = getVocabularyCategoryMeta(id)
  if (!entry) return Promise.resolve(null)
  if (dataCache[entry.id]) return Promise.resolve(dataCache[entry.id])
  if (dataPromises[entry.id]) return dataPromises[entry.id]
  dataPromises[entry.id] = Promise.resolve(entry.load()).then(function (category) {
    dataCache[entry.id] = category
    delete dataPromises[entry.id]
    return category
  }).catch(function (err) {
    delete dataPromises[entry.id]
    throw err
  })
  return dataPromises[entry.id]
}

export function areVocabularyCategoriesLoaded() {
  var i
  for (i = 0; i < vocabularyManifest.length; i++) {
    if (!dataCache[vocabularyManifest[i].id]) return false
  }
  return true
}

export function loadAllVocabularyCategories() {
  var pending = []
  var i
  for (i = 0; i < vocabularyManifest.length; i++) {
    pending.push(loadVocabularyCategory(vocabularyManifest[i].id))
  }
  return Promise.all(pending)
}
