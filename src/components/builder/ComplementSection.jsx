import SearchInput from '../SearchInput.jsx'
import { COMPLEMENT_SEARCH_CAP } from '../../data/pickerCaps.js'

export default function ComplementSection({ b }) {
  if (b.availableComplements.length <= 1) return null

  var query = String(b.complementSearch || '').trim().toLowerCase()
  var items
  if (query) {
    var verbRequiresComplement = !!(b.complementVerb && b.complementVerb.requiresComplement)
    items = b.availableComplements.filter(function (item) {
      if (item.id === 'none' && !verbRequiresComplement) return true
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
      <legend>COMPLEMENT</legend>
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
