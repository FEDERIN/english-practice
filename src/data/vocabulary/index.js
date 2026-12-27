import { familyTree } from './family.js'
import { countriesCategory } from './countries.js'
import { fruitsCategory } from './fruits.js'
import { animalsCategory } from './animals.js'
import { irregularVerbsCategory } from './irregularVerbs.js'
import { vegetablesCategory } from './vegetables.js'

export var vocabularyCategories = [familyTree, countriesCategory, fruitsCategory, animalsCategory, irregularVerbsCategory, vegetablesCategory]

export function getVocabularyCategory(id) {
  for (var i = 0; i < vocabularyCategories.length; i++) {
    if (vocabularyCategories[i].id === id) return vocabularyCategories[i]
  }
  return vocabularyCategories[0]
}
