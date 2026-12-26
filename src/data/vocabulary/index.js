import { familyTree } from './family.js'

export var vocabularyCategories = [familyTree]

export function getVocabularyCategory(id) {
  for (var i = 0; i < vocabularyCategories.length; i++) {
    if (vocabularyCategories[i].id === id) return vocabularyCategories[i]
  }
  return vocabularyCategories[0]
}
