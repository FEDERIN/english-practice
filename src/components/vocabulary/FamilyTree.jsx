import { useVocabulary } from '../../hooks/useVocabulary.js'
import FamilyDetail from './FamilyDetail.jsx'

export default function FamilyTree({ category, showTranslation }) {
  var vocab = useVocabulary(category)

  function membersFor(generationId) {
    return category.members.filter(function (member) {
      return member.generation === generationId
    })
  }

  return (
    <div className="family-layout">
      <div className="family-tree-panel">
        <div className="family-tree-scroll">
          <div className="family-tree">
            {category.generations.map(function (generation, index) {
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
      <FamilyDetail
        member={vocab.selectedMember}
        playing={vocab.playingId === vocab.selectedId}
        showTranslation={showTranslation}
        onPlay={function () { vocab.playMember(vocab.selectedMember) }}
      />
    </div>
  )
}
