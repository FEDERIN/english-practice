import SearchInput from '../SearchInput.jsx'

export default function ComplementSection({ b }) {
  if (b.availableComplements.length <= 1) return null
  return (
    <fieldset className="builder-panel">
      <legend className="legend-empty"></legend>
      <div className="divider">
        <span className="divider-title">Complement</span>
        <SearchInput
          value={b.complementSearch}
          placeholder="Search complement..."
          onChange={function (event) { b.setComplementSearch(event.target.value) }}
        />
        <button type="button" className="legend-refresh" aria-label="Refresh complements" title="Refresh complements" onClick={function () { b.setDisplayedComplements(b.shuffleComplements(b.availableComplements, b.combination.complementId || 'none')); b.setComplementSearch('') }}>
          ↻
        </button>
      </div>
      <div className="option-list">
        {b.displayedComplements.filter(function (item) {
          var q = String(b.complementSearch || '').trim().toLowerCase()
          if (!q) return true
          return String(item.text).toLowerCase().indexOf(q) !== -1 || String(item.id).toLowerCase().indexOf(q) !== -1
        }).map(function (item) {
          return (
            <button
              key={item.id}
              type="button"
              className={'option-button' + ((b.combination.complementId || 'none') === item.id ? ' is-active' : '')}
              onClick={function () { b.setPart('complementId', item.id) }}
            >
              {item.id === 'none' ? 'none' : item.text}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
