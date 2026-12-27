import { useState } from 'react'
import { vocabularyCategories, getVocabularyCategoryMeta, loadVocabularyCategory } from '../../data/vocabulary/index.js'
import { useVocabularySettings } from '../../hooks/useVocabularySettings.js'

var moduleCache = {}
var modulePromises = {}

function loadVocabularyModule(id) {
  var entry = getVocabularyCategoryMeta(id)
  if (!entry) return Promise.resolve(null)
  if (moduleCache[entry.id]) return Promise.resolve(moduleCache[entry.id])
  if (modulePromises[entry.id]) return modulePromises[entry.id]
  modulePromises[entry.id] = Promise.resolve(entry.loadModule()).then(function (Module) {
    moduleCache[entry.id] = Module
    delete modulePromises[entry.id]
    return Module
  }).catch(function (err) {
    delete modulePromises[entry.id]
    throw err
  })
  return modulePromises[entry.id]
}

export default function Vocabulary() {
  var [activeCategoryId, setActiveCategoryId] = useState(null)
  var [activeCategory, setActiveCategory] = useState(null)
  var [ActiveModule, setActiveModule] = useState(null)
  var [loading, setLoading] = useState(false)
  var [loadError, setLoadError] = useState('')
  var settings = useVocabularySettings()

  function openCategory(id) {
    var requestId = id
    setActiveCategoryId(requestId)
    setActiveCategory(null)
    setActiveModule(null)
    setLoadError('')
    setLoading(true)

    Promise.all([loadVocabularyCategory(requestId), loadVocabularyModule(requestId)])
      .then(function (result) {
        var category = result[0]
        var Module = result[1]
        setActiveCategoryId(function (current) {
          if (current !== requestId) return current
          setActiveCategory(category)
          setActiveModule(function () { return Module })
          setLoading(false)
          return current
        })
      })
      .catch(function () {
        setActiveCategoryId(function (current) {
          if (current !== requestId) return current
          setLoadError('Could not load this topic. Please try again.')
          setLoading(false)
          return current
        })
      })
  }

  function goBack() {
    setActiveCategoryId(null)
    setActiveCategory(null)
    setActiveModule(null)
    setLoadError('')
    setLoading(false)
  }

  if (!activeCategoryId) {
    return (
      <section className="screen vocabulary-screen">
        <div className="screen-heading">
          <div>
            <p className="eyebrow">Vocabulary</p>
            <h2>Choose a topic</h2>
          </div>
        </div>

        <div className="action-grid">
          {vocabularyCategories.map(function (category) {
            var count = category.memberCount || 0
            return (
              <button
                key={category.id}
                type="button"
                className="action-card"
                onClick={function () { openCategory(category.id) }}
              >
                {count > 0 ? <span className="action-badge">{count} {count === 1 ? 'word' : 'words'}</span> : null}
                <strong>{category.label}</strong>
                <span className="action-text">{category.description}</span>
                <span className="action-arrow" aria-hidden="true">→</span>
              </button>
            )
          })}
        </div>
      </section>
    )
  }

  var activeMeta = getVocabularyCategoryMeta(activeCategoryId)

  return (
    <section className="screen vocabulary-screen">
      <div className="screen-heading">
        <div>
          <p className="eyebrow">Vocabulary</p>
          <h2>{(activeCategory && activeCategory.label) || (activeMeta && activeMeta.label) || 'Topic'}</h2>
        </div>
        <div className="screen-heading-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={goBack}
          >
            ← Vocabulary
          </button>
          <button
            type="button"
            className={'secondary-button translation-toggle' + (settings.showTranslation ? ' is-on' : '')}
            aria-pressed={settings.showTranslation}
            onClick={settings.toggleTranslation}
          >
            Show translation: {settings.showTranslation ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      <p className="small-note vocabulary-description">{(activeCategory && activeCategory.description) || (activeMeta && activeMeta.description) || ''}</p>

      {loading ? <p className="small-note">Loading topic...</p> : null}
      {loadError ? <p className="small-note">{loadError}</p> : null}
      {!loading && !loadError && activeCategory && ActiveModule ? (
        <ActiveModule key={activeCategory.id} category={activeCategory} showTranslation={settings.showTranslation} />
      ) : null}
    </section>
  )
}
