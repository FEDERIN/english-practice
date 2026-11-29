import SearchInput from '../SearchInput.jsx'

export default function DurationSection({ b }) {
  if (b.availableDurations.length <= 1) return null
  return (
    <fieldset className="builder-panel">
      <legend className="legend-empty"></legend>
      <div className="divider">
        <span className="divider-title">Duration</span>
        <SearchInput
          value={b.durationSearch}
          placeholder="Search duration..."
          onChange={function (event) { b.setDurationSearch(event.target.value) }}
        />
        <button type="button" className="legend-refresh" aria-label="Refresh durations" title="Refresh durations" onClick={function () { b.setDisplayedDurations(b.shuffleDurations(b.availableDurations, b.combination.durationId || 'none')); b.setDurationSearch('') }}>
          ↻
        </button>
      </div>
      <div className="option-list">
        {b.displayedDurations.filter(function (item) {
          return b.availableDurations.some(function (a) { return a.id === item.id })
        }).filter(function (item) {
          var q = String(b.durationSearch || '').trim().toLowerCase()
          if (!q) return true
          return String(item.text).toLowerCase().indexOf(q) !== -1 || String(item.id).toLowerCase().indexOf(q) !== -1
        }).map(function (item) {
          return (
            <button
              key={item.id}
              type="button"
              className={'option-button' + ((b.combination.durationId || 'none') === item.id ? ' is-active' : '')}
              onClick={function () { b.setPart('durationId', item.id) }}
            >
              {item.id === 'none' ? 'none' : item.text}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
