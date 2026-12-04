import SearchInput from '../SearchInput.jsx'

export default function VerbSection({ b }) {
  return (
    <fieldset className="builder-panel">
      <legend className="legend-empty"></legend>
      <div className="divider">
        <span className="divider-title">Verb</span>
        <SearchInput
          value={b.verbSearch}
          placeholder="Search"
          ariaLabel="Search verbs"
          id="verb-search"
          onChange={function (event) { b.handleVerbSearch(event.target.value) }}
        />
        <button type="button" className="legend-refresh" aria-label="Refresh verbs" title="Refresh verbs" onClick={function () { b.setDisplayedVerbs(b.shuffleVerbs(b.availableVerbs, b.combination.verbId)) }}>
          ↻
        </button>
      </div>
      <div className="option-list">
        {b.displayedVerbs
          .filter(function (item) {
            if (item.infinitiveOnly) return false
            if (b.continuousTenses.indexOf(b.tenseId) === -1) return true
            return !item.stative
          })
          .map(function (item) {
            var isActive = item.id === b.verb.id
            return (
              <button
                key={item.id}
                type="button"
                className={'option-button' + (isActive ? ' is-active' : '')}
                aria-pressed={isActive}
                onClick={function () { b.setPart('verbId', item.id) }}
              >
                {item.base}
                <small>{item.ing}</small>
              </button>
            )
          })}
      </div>
    </fieldset>
  )
}
