import { familyTree } from './family.js'
import { countriesCategory } from './countries.js'
import { fruitsCategory } from './fruits.js'
import { animalsCategory } from './animals.js'

export var vocabularyCategories = [familyTree, countriesCategory, fruitsCategory, animalsCategory]

export function getVocabularyCategory(id) {
  for (var i = 0; i < vocabularyCategories.length; i++) {
    if (vocabularyCategories[i].id === id) return vocabularyCategories[i]
  }
  return vocabularyCategories[0]
}
