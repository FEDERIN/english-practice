import { useState } from 'react'
import { vocabularyCategories, getVocabularyCategory } from '../../data/vocabulary/index.js'
import { useVocabularySettings } from '../../hooks/useVocabularySettings.js'
import FamilyTree from './FamilyTree.jsx'

var categoryModules = {
  family: FamilyTree,
}

export default function Vocabulary() {
  var [activeCategoryId, setActiveCategoryId] = useState(null)
  var settings = useVocabularySettings()
  var activeCategory = activeCategoryId ? getVocabularyCategory(activeCategoryId) : null

  if (!activeCategory) {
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
            var count = category.members ? category.members.length : 0
            return (
              <button
                key={category.id}
                type="button"
                className="action-card"
                onClick={function () { setActiveCategoryId(category.id) }}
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

  var Module = categoryModules[activeCategory.id]

  return (
    <section className="screen vocabulary-screen">
      <div className="screen-heading">
        <div>
          <p className="eyebrow">Vocabulary</p>
          <h2>{activeCategory.label}</h2>
        </div>
        <div className="screen-heading-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={function () { setActiveCategoryId(null) }}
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

      <p className="small-note vocabulary-description">{activeCategory.description}</p>

      {Module ? (
        <Module key={activeCategory.id} category={activeCategory} showTranslation={settings.showTranslation} />
      ) : (
        <p className="small-note">This topic is coming soon.</p>
      )}
    </section>
  )
}
