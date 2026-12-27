import { useState } from 'react'
import { FRUIT_PLACEHOLDER, mealDbImageUrl } from './fruitImage.js'

function imageUrlFor(member) {
  if (member.code) {
    return 'https://flagcdn.com/w160/' + member.code.toLowerCase() + '.png'
  }
  return mealDbImageUrl(member)
}

export default function WordDetail({ member, playing, showTranslation, onPlay }) {
  var [failedId, setFailedId] = useState('')

  if (!member) return null
  var alternates = member.alternateExamples || []
  var imageUrl = imageUrlFor(member)
  var imageFailed = failedId === member.id
  var showRemoteImage = imageUrl && !imageFailed
  var showFruitPlaceholder = member.image && (imageFailed || !imageUrl)
  var showEmoji = member.emoji && !showRemoteImage && !showFruitPlaceholder

  return (
    <aside className="family-detail" aria-live="polite">
      <p className="eyebrow">Selected word</p>
      {showRemoteImage ? (
        <img
          className={member.code ? 'family-detail-flag' : 'family-detail-fruit'}
          src={imageUrl}
          alt=""
          crossOrigin="anonymous"
          loading="lazy"
          width={member.code ? '80' : '96'}
          height={member.code ? '60' : '96'}
          onError={function () { setFailedId(member.id) }}
        />
      ) : null}
      {showEmoji ? <span className="family-detail-emoji" aria-hidden="true">{member.emoji}</span> : null}
      {showFruitPlaceholder ? (
        <img
          className="family-detail-fruit"
          src={FRUIT_PLACEHOLDER}
          alt="Fruits"
          width="96"
          height="96"
        />
      ) : null}
      <h3 className="family-detail-word">{member.en}</h3>
      {member.past && member.participle ? (
        <div className="verb-detail-forms">
          <span className="verb-detail-form">
            <span className="verb-detail-form-label">Base</span>
            <span className="verb-detail-form-value">{member.en}</span>
          </span>
          <span className="verb-detail-form">
            <span className="verb-detail-form-label">Past</span>
            <span className="verb-detail-form-value">{member.past}</span>
          </span>
          <span className="verb-detail-form">
            <span className="verb-detail-form-label">Past participle</span>
            <span className="verb-detail-form-value">{member.participle}</span>
          </span>
        </div>
      ) : null}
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
