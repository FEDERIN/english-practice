import SearchInput from '../SearchInput.jsx'
import { TIME_SEARCH_CAP } from '../../data/pickerCaps.js'

export default function TimeExpressionSection({ b }) {
  var q = String(b.timeSearch || '').trim().toLowerCase()
  var base = q ? b.availableTimes : b.displayedTimes.filter(function (item) {
    return b.availableTimes.some(function (a) { return a.id === item.id })
  })
  var filteredTimes = base.filter(function (item) {
    if (!q) return true
    var texts = Array.isArray(item.text) ? item.text : [item.text]
    return texts.some(function (t) { return String(t).toLowerCase().indexOf(q) !== -1 }) || String(item.id).toLowerCase().indexOf(q) !== -1
  })
  var options = filteredTimes.reduce(function (acc, item) {
    var texts = Array.isArray(item.text) ? item.text : [item.text]
    texts.forEach(function (t) {
      acc.push({ id: item.id, text: t })
    })
    return acc
  }, [])
  if (q) options = options.slice(0, TIME_SEARCH_CAP)
  var showNoResults = q && options.length === 0

  return (
    <fieldset className="builder-panel">
      <legend>Time expression</legend>
      <div className="divider">
        <SearchInput
          value={b.timeSearch}
          placeholder="Search"
          ariaLabel="Search time expressions"
          id="time-search"
          onChange={function (event) { b.setTimeSearch(event.target.value) }}
        />
        <button type="button" className="legend-refresh" aria-label="Refresh times" title="Refresh times" onClick={function () { b.setDisplayedTimes(b.shuffleTimes(b.availableTimes, b.combination.timeId, b.combination.timeText)); b.setTimeSearch('') }}>
          ↻
        </button>
      </div>
      <div className="option-list">
        {!b.timeRequired ? (
          <button
            type="button"
            className={'option-button' + ((!b.time || !b.selectedTimeText) ? ' is-active' : '')}
            aria-pressed={!b.time || !b.selectedTimeText}
            onClick={function () { b.setPart('timeId', null, '') }}
          >
            none
          </button>
        ) : null}
        {showNoResults ? (
          <div className="no-results">No results for &ldquo;{b.timeSearch}&rdquo;</div>
        ) : (
          options.map(function (option) {
            var isActive = b.time !== null && option.id === b.time.id && option.text === b.selectedTimeText
            var isCompatible = !!(b.compatibleTimeIds && b.compatibleTimeIds[option.id])
            return (
              <button
                key={option.id + '-' + option.text}
                type="button"
                className={'option-button' + (isActive ? ' is-active' : '') + (isCompatible && !isActive ? ' is-compatible' : '')}
                aria-pressed={isActive}
                onClick={function () { b.setPart('timeId', option.id, option.text) }}
              >
                {option.text}
              </button>
            )
          })
        )}
      </div>
    </fieldset>
  )
}
