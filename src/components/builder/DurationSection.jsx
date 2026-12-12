import SearchInput from '../SearchInput.jsx'
import { DURATION_SEARCH_CAP } from '../../data/pickerCaps.js'

export default function DurationSection({ b }) {
  if (b.availableDurations.length <= 1) return null
  var q = String(b.durationSearch || '').trim().toLowerCase()
  var base = q ? b.availableDurations : b.displayedDurations.filter(function (item) {
    return b.availableDurations.some(function (a) { return a.id === item.id })
  })
  var items = base.filter(function (item) {
    if (!q) return true
    return String(item.text).toLowerCase().indexOf(q) !== -1 || String(item.id).toLowerCase().indexOf(q) !== -1
  })
  if (q) items = items.slice(0, DURATION_SEARCH_CAP)
  var showNoResults = q && items.length === 0

  return (
    <fieldset className="builder-panel">
      <legend>Duration</legend>
      <div className="divider">
        <SearchInput
          value={b.durationSearch}
          placeholder="Search"
          ariaLabel="Search durations"
          id="duration-search"
          onChange={function (event) { b.setDurationSearch(event.target.value) }}
        />
        <button type="button" className="legend-refresh" aria-label="Refresh durations" title="Refresh durations" onClick={function () { b.setDisplayedDurations(b.shuffleDurations(b.availableDurations, b.combination.durationId || 'none')); b.setDurationSearch('') }}>
          ↻
        </button>
      </div>
      <div className="option-list">
        <button
          type="button"
          className={'option-button' + ((b.combination.durationId || 'none') === 'none' ? ' is-active' : '') + (b.compatibleDurationIds && b.compatibleDurationIds['none'] && (b.combination.durationId || 'none') !== 'none' ? ' is-compatible' : '')}
          aria-pressed={(b.combination.durationId || 'none') === 'none'}
          onClick={function () { b.setPart('durationId', 'none') }}
        >
          none
        </button>
        {showNoResults ? (
          <div className="no-results">No results for &ldquo;{b.durationSearch}&rdquo;</div>
        ) : (
          items.map(function (item) {
            var isActive = (b.combination.durationId || 'none') === item.id
            var isCompatible = !!(b.compatibleDurationIds && b.compatibleDurationIds[item.id])
            return (
              <button
                key={item.id}
                type="button"
                className={'option-button' + (isActive ? ' is-active' : '') + (isCompatible && !isActive ? ' is-compatible' : '')}
                aria-pressed={isActive}
                onClick={function () { b.setPart('durationId', item.id) }}
              >
                {item.id === 'none' ? 'none' : item.text}
              </button>
            )
          })
        )}
      </div>
    </fieldset>
  )
}
