import SearchInput from '../SearchInput.jsx'

export default function TimeExpressionSection({ b }) {
  var q = String(b.timeSearch || '').trim().toLowerCase()
  var filteredTimes = b.displayedTimes.filter(function (item) {
    return b.availableTimes.some(function (a) { return a.id === item.id })
  }).filter(function (item) {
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
  var showNoResults = q && options.length === 0

  return (
    <fieldset className="builder-panel">
      <legend className="legend-empty"></legend>
      <div className="divider">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 auto', minWidth: 0 }}>
          <span className="divider-title">Time expression</span>
          <SearchInput
            value={b.timeSearch}
            placeholder="Search"
            ariaLabel="Search time expressions"
            id="time-search"
            onChange={function (event) { b.setTimeSearch(event.target.value) }}
          />
        </div>
        <button type="button" className="legend-refresh" aria-label="Refresh times" title="Refresh times" onClick={function () { b.setDisplayedTimes(b.shuffleTimes(b.availableTimes, b.combination.timeId, b.combination.timeText)); b.setTimeSearch('') }}>
          ↻
        </button>
      </div>
      <div className="option-list">
        <button
          type="button"
          className={'option-button' + ((!b.time || !b.selectedTimeText) ? ' is-active' : '')}
          aria-pressed={!b.time || !b.selectedTimeText}
          onClick={function () {
            var next = Object.assign({}, b.combination, { timeId: null, timeText: '' })
            b.setCombination(next)
          }}
        >
          none
        </button>
        {showNoResults ? (
          <div className="no-results">No results for &ldquo;{b.timeSearch}&rdquo;</div>
        ) : (
          options.map(function (option) {
            var isActive = b.time !== null && option.id === b.time.id && option.text === b.selectedTimeText
            return (
              <button
                key={option.id + '-' + option.text}
                type="button"
                className={'option-button' + (isActive ? ' is-active' : '')}
                aria-pressed={isActive}
                onClick={function () {
                  b.setPart('timeId', option.id)
                  var next = Object.assign({}, b.combination, { timeId: option.id, timeText: option.text })
                  b.setCombination(next)
                }}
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
