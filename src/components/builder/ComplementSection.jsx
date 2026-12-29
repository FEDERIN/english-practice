import SearchInput from '../SearchInput.jsx'
import { COMPLEMENT_SEARCH_CAP } from '../../data/pickerCaps.js'

var PHRASE_TYPE_LABELS = {
  noun_phrase: 'Noun phrase (Direct Object)',
  prepositional_phrase: 'Prepositional phrase',
  prepositional_phrase_destination: 'Prepositional Phrase (Destination)',
  gerund_phrase: 'Gerund phrase',
  adjective_phrase: 'Adjective phrase',
  adverbial_phrase: 'Adverbial phrase',
}

function complementLegend(complement) {
  if (!complement || complement.id === 'none') return 'Complement'
  if (complement.phraseType && PHRASE_TYPE_LABELS[complement.phraseType]) {
    return PHRASE_TYPE_LABELS[complement.phraseType]
  }
  if (complement.applyArticle || complement.countable) return 'Noun phrase (Direct Object)'
  return 'Complement'
}

export default function ComplementSection({ b }) {
  if (b.availableComplements.length <= 1) return null

  var query = String(b.complementSearch || '').trim().toLowerCase()
  var items
  if (query) {
    items = b.availableComplements.filter(function (item) {
      return String(item.text).toLowerCase().indexOf(query) !== -1
    }).slice(0, COMPLEMENT_SEARCH_CAP)
  } else {
    items = b.displayedComplements
  }

  function displayText(item) {
    if (item.id === 'none') return 'none'
    return item.text
  }

  var showNoResults = query && items.length === 0

  return (
    <fieldset className="builder-panel">
      <legend>{complementLegend(b.complement)}</legend>
      <div className="divider">
        <SearchInput
          value={b.complementSearch}
          placeholder="Search"
          ariaLabel="Search complements"
          id="complement-search"
          onChange={function (event) { b.setComplementSearch(event.target.value) }}
        />
        <button type="button" className="legend-refresh" aria-label="Refresh complements" title="Refresh complements" onClick={function () { b.setDisplayedComplements(b.shuffleComplements(b.availableComplements, b.combination.complementId || 'none')); b.setComplementSearch('') }}>
          ↻
        </button>
      </div>
      <div className="option-list">
        {showNoResults ? (
          <div className="no-results">No results for &ldquo;{b.complementSearch}&rdquo;</div>
        ) : (
          items.map(function (item) {
            var isActive = (b.combination.complementId || 'none') === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={'option-button' + (isActive ? ' is-active' : '')}
                aria-pressed={isActive}
                onClick={function () { b.setPart('complementId', item.id) }}
              >
                {displayText(item)}
              </button>
            )
          })
        )}
      </div>
    </fieldset>
  )
}
