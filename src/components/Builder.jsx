import { useBuilder } from '../hooks/useBuilder.js'
import SubjectSection from './builder/SubjectSection.jsx'
import VerbSection from './builder/VerbSection.jsx'
import InfinitiveVerbSection from './builder/InfinitiveVerbSection.jsx'
import ComplementSection from './builder/ComplementSection.jsx'
import DurationSection from './builder/DurationSection.jsx'
import TimeExpressionSection from './builder/TimeExpressionSection.jsx'
import { speak } from '../services/tts.js'
import { copyText } from '../utils/copyText.js'

export default function Builder({ onExit }) {
  var b = useBuilder()

  return (
    <section className="screen builder-screen">
      <div className="screen-heading">
        <div>
          <p className="eyebrow">Sentence Builder</p>
          <h2>Combine the pieces</h2>
        </div>
        <button type="button" className="secondary-button" onClick={onExit}>
          Back
        </button>
      </div>

      <div className="builder-toolbar">
        <label className="search-label" htmlFor="builder-tense">Target tense</label>
        <select
          id="builder-tense"
          className="select-input"
          value={b.tenseId}
          onChange={function (event) { b.reset(event.target.value) }}
        >
          {b.tenses.map(function (item) {
            return <option key={item.id} value={item.id}>{item.title}</option>
          })}
        </select>
        <label className="search-label" htmlFor="builder-polarity">Polarity</label>
        <select
          id="builder-polarity"
          className="select-input"
          value={b.polarity}
          onChange={function (event) { b.setPolarity(event.target.value) }}
        >
          <option value="affirmative">Affirmative</option>
          <option value="negative">Negative</option>
          <option value="question">Question</option>
          <option value="question_negative">Question (negative)</option>
        </select>
        <button type="button" className="secondary-button" onClick={function () { b.reset(b.tenseId) }}>
          New combination
        </button>
      </div>

      <div className="rule-strip">
        <strong>{b.tense.title}</strong>
        <span>{b.tense.form[b.polarity] || b.tense.form.affirmative}</span>
        <span>{b.tense.use}</span>
      </div>
      {b.ruleNotice ? <p className="small-note" role="status">{b.ruleNotice}</p> : null}

      <div className="builder-grid">
        <SubjectSection b={b} />
        <VerbSection b={b} />
        <InfinitiveVerbSection b={b} />
        <ComplementSection b={b} />
        <DurationSection b={b} />
        {b.availableTimes && b.availableTimes.length > 0 ? <TimeExpressionSection b={b} /> : null}
      </div>

      <div className="piece-row" aria-label="Selected pieces">
        <span className="piece-label">Selected pieces</span>
        {b.built.parts.map(function (part, index) {
          var isLast = index === b.built.parts.length - 1
          return (
            <span key={index} className="piece">
              {part}
              {b.isQuestion && isLast ? '?' : ''}
            </span>
          )
        })}
        <button
          type="button"
          className="secondary-button piece-speak"
          disabled={b.isPlaying}
          onClick={function () {
            b.setIsPlaying(true)
            speak(b.piecesText, {
              lang: 'en',
              onEnd: function () { b.setIsPlaying(false) },
            })
          }}
        >
          {b.isPlaying ? '...' : '🔊'}
        </button>
        <button
          type="button"
          className="secondary-button piece-copy"
          onClick={function () {
            copyText(b.piecesText, function () { b.setPiecesCopied(true) })
          }}
        >
          {b.piecesCopied ? 'Copied!' : 'Copy pieces'}
        </button>
      </div>
      <div className="batch-row">
        <button type="button" className="secondary-button" onClick={function () { b.generateBatch() }}>
          Generate 100
        </button>
        <button type="button" className="secondary-button" disabled={!b.generatedBatch || !b.generatedBatch.items || !b.generatedBatch.items.length} onClick={function () { b.downloadGeneratedTxt() }}>
          Download TXT
        </button>
        <button type="button" className="secondary-button" disabled={!b.generatedBatch || !b.generatedBatch.items || !b.generatedBatch.items.length} onClick={function () { b.downloadGeneratedJson() }}>
          Download JSON
        </button>
        {b.generatedBatch ? <span className="small-note">Generated {b.generatedBatch.items.length} sentences (fixed: tense, polarity, subject, verb, infinitive).</span> : null}
      </div>
      {b.time && b.time.appliesTo ? (
        <p className="small-note">{b.time.appliesTo}</p>
      ) : null}


    </section>
  )
}
