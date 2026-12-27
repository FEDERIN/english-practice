import { useVocabulary } from '../../../hooks/useVocabulary.js'
import { SIDE_FILTERS } from '../../../utils/vocabularySide.js'
import WordDetail from '../shared/WordDetail.jsx'

var SIDE_LABELS = {
  paternal: "father's side",
  maternal: "mother's side",
}

var SIDE_FILTER_LABELS = {
  paternal: 'Paternal',
  maternal: 'Maternal',
  both: 'Both',
}

export default function FamilyModule({ category, showTranslation }) {
  var vocab = useVocabulary(category)
  var sideLabelId = category.id + '-family-side'

  var visibleGenerations = category.generations.filter(function (generation) {
    return vocab.visibleMembers.some(function (member) {
      return member.generation === generation.id
    })
  })

  function membersFor(generationId) {
    return vocab.visibleMembers.filter(function (member) {
      return member.generation === generationId
    })
  }

  return (
    <div className="family-module">
      <div className="family-main-bar">
        <div className="family-side-filter">
          <span className="search-label" id={sideLabelId}>Family side</span>
          <div className="family-side-options" role="group" aria-labelledby={sideLabelId}>
            {SIDE_FILTERS.map(function (side) {
              var isActive = vocab.sideFilter === side
              return (
                <button
                  key={side}
                  type="button"
                  className={'chip family-side-chip' + (isActive ? ' is-active' : '')}
                  aria-pressed={isActive}
                  onClick={function () { vocab.changeSideFilter(side) }}
                >
                  {SIDE_FILTER_LABELS[side]}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="family-layout">
        <div className="family-tree-panel">
          <div className="family-tree-scroll">
            <div className={'family-tree' + (vocab.sideFilter === 'both' ? ' is-both' : '')}>
              {visibleGenerations.map(function (generation, index) {
                return (
                  <div key={generation.id} className="family-generation">
                    {index > 0 ? <span className="family-connector" aria-hidden="true" /> : null}
                    <p className="family-generation-label">{generation.label}</p>
                    <div className="family-row">
                      {membersFor(generation.id).map(function (member) {
                        var isActive = vocab.selectedId === member.id
                        return (
                          <button
                            key={member.id}
                            type="button"
                            className={'family-node' + (isActive ? ' is-active' : '') + (member.anchor ? ' is-anchor' : '')}
                            aria-pressed={isActive}
                            onClick={function () { vocab.selectMember(member.id) }}
                          >
                            <span className="family-node-emoji" aria-hidden="true">{member.emoji}</span>
                            {member.side && SIDE_LABELS[member.side] ? (
                              <span className="family-node-side">{SIDE_LABELS[member.side]}</span>
                            ) : null}
                            <span className="family-node-word">{member.en}</span>
                            {showTranslation ? <span className="family-node-es">{member.es}</span> : null}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <p className="small-note family-tree-hint">
            {showTranslation
              ? 'Tap a person to see the word, its meaning and hear it.'
              : 'Tap a person to see the word and hear it. Turn on Show translation to see the meaning.'}
          </p>
        </div>
        <WordDetail
          member={vocab.selectedMember}
          playing={vocab.playingId === vocab.selectedId}
          showTranslation={showTranslation}
          onPlay={function () { vocab.playMember(vocab.selectedMember) }}
        />
      </div>
    </div>
  )
}
