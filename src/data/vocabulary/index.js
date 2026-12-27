import { familyTree } from './family.js'
import { countriesCategory } from './countries.js'
import { fruitsCategory } from './fruits.js'
import { animalsCategory } from './animals.js'
import { irregularVerbsCategory } from './irregularVerbs.js'

export var vocabularyCategories = [familyTree, countriesCategory, fruitsCategory, animalsCategory, irregularVerbsCategory]

export function getVocabularyCategory(id) {
  for (var i = 0; i < vocabularyCategories.length; i++) {
    if (vocabularyCategories[i].id === id) return vocabularyCategories[i]
  }
  return vocabularyCategories[0]
}
