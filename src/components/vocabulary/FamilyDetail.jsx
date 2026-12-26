export default function FamilyDetail({ member, playing, showTranslation, onPlay }) {
  if (!member) return null
  var alternates = member.alternateExamples || []

  return (
    <aside className="family-detail" aria-live="polite">
      <p className="eyebrow">Selected word</p>
      <h3 className="family-detail-word">{member.en}</h3>
      {showTranslation ? <p className="family-detail-es">{member.es}</p> : null}
      <p className="family-detail-example">&ldquo;{member.example}&rdquo;</p>
      {alternates.length ? (
        <div className="family-detail-alts">
          {alternates.map(function (example, index) {
            return (
              <p key={index} className="family-detail-alt">
                Also: &ldquo;{example}&rdquo;
              </p>
            )
          })}
        </div>
      ) : null}
      {member.note ? <p className="small-note">{member.note}</p> : null}
      <button
        type="button"
        className="secondary-button family-detail-audio"
        disabled={playing}
        aria-label={playing ? 'Playing audio' : 'Play pronunciation'}
        onClick={onPlay}
      >
        {playing ? '...' : '🔊'} Pronounce
      </button>
    </aside>
  )
}
