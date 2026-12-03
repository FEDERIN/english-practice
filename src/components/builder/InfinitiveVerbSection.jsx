import SearchInput from '../SearchInput.jsx'

export default function InfinitiveVerbSection({ b }) {
  if (!b.verb || !b.verb.takesInfinitive) return null
  return (
    <fieldset className="builder-panel">
      <legend className="legend-empty"></legend>
      <div className="divider">
        <span className="divider-title">Inf verb</span>
        <SearchInput
          value={b.infinitiveVerbSearch}
          placeholder="Search"
          ariaLabel="Search infinitive verbs"
          id="infinitive-verb-search"
          onChange={function (event) { b.handleInfinitiveVerbSearch(event.target.value) }}
        />
        <button type="button" className="legend-refresh" aria-label="Refresh infinitive verbs" title="Refresh infinitive verbs" onClick={function () { b.setDisplayedInfinitiveVerbs(b.shuffleVerbs(b.verbs, b.combination.infinitiveVerbId || null)) }}>
          ↻
        </button>
      </div>
      <div className="option-list">
        <button
          type="button"
          className={'option-button' + (!b.combination.infinitiveVerbId ? ' is-active' : '')}
          aria-pressed={!b.combination.infinitiveVerbId}
          onClick={function () {
            b.setCombination(function (prev) {
              return {
                subjectId: prev.subjectId,
                verbId: prev.verbId,
                timeId: prev.timeId,
                complementId: prev.complementId || 'none',
                timeText: prev.timeText,
                infinitiveVerbId: null,
                durationId: prev.durationId || 'none',
              }
            })
          }}
        >
          none
        </button>
        {b.displayedInfinitiveVerbs
          .filter(function (item) {
            if (item.id === (b.verb && b.verb.id)) return false
            var mainVerb = b.verbs.filter(function (v) { return v.id === b.verb.id })[0]
            var excluded = (mainVerb && mainVerb.infinitiveExcluded) || []
            return excluded.indexOf(item.id) === -1
          })
          .map(function (item) {
            var isActive = item.id === (b.combination.infinitiveVerbId || '')
            return (
              <button
                key={item.id}
                type="button"
                className={'option-button' + (isActive ? ' is-active' : '')}
                aria-pressed={isActive}
                onClick={function () { b.setPart('infinitiveVerbId', item.id) }}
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
