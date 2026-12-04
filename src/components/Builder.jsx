import { useBuilder } from '../hooks/useBuilder.js'
import SubjectSection from './builder/SubjectSection.jsx'
import VerbSection from './builder/VerbSection.jsx'
import InfinitiveVerbSection from './builder/InfinitiveVerbSection.jsx'
import ComplementSection from './builder/ComplementSection.jsx'
import DurationSection from './builder/DurationSection.jsx'
import TimeExpressionSection from './builder/TimeExpressionSection.jsx'
import { speak } from '../services/tts.js'

export default function Builder({ onExit, recordAnswer }) {
  var b = useBuilder(onExit, recordAnswer)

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
          onChange={function (event) { b.setPolarity(event.target.value); b.setResult(null) }}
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
        <TimeExpressionSection b={b} />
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
          className="secondary-button piece-copy"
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
            var text = b.piecesText
            function fallback() {
              var area = document.createElement('textarea')
              area.value = text
              area.setAttribute('readonly', 'readonly')
              area.style.position = 'fixed'
              area.style.top = '-1000px'
              document.body.appendChild(area)
              area.select()
              try { document.execCommand('copy') } catch (error) {}
              document.body.removeChild(area)
              b.setPiecesCopied(true)
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(text).then(function () { b.setPiecesCopied(true) }).catch(fallback)
            } else {
              fallback()
            }
          }}
        >
          {b.piecesCopied ? 'Copied!' : 'Copy pieces'}
        </button>
      </div>
      {b.time && b.time.appliesTo ? (
        <p className="small-note">{b.time.appliesTo}</p>
      ) : null}

      {false && (<form onSubmit={b.check} className="answer-form builder-answer">
        <label htmlFor="builder-sentence">Your sentence</label>
        <div className="answer-row">
          <input
            id="builder-sentence"
            type="text"
            autoComplete="off"
            spellCheck="false"
            value={b.sentence}
            onChange={function (event) {
              b.setSentence(event.target.value)
              b.setCopied(false)
            }}
            placeholder="Write the full sentence here"
          />
          <button type="submit" className="primary-button" disabled={!b.sentence.trim()}>
            Check
          </button>
        </div>
      </form>)}

      {false && b.result ? (
        <div className="builder-result">
          <div className="verdict-row">
            <span className={'verdict ' + (b.result.grammatical ? 'is-good' : 'is-warn')}>
              Grammar: {b.result.grammatical ? 'correct' : 'review'}
            </span>
            <span className={'verdict ' + (b.result.natural ? 'is-good' : 'is-warn')}>
              Natural: {b.result.natural ? 'yes' : 'check'}
            </span>
          </div>

          <div className="result-block">
            <strong>Grammar</strong>
            <p>{b.result.grammarMessage}</p>
          </div>

          <div className="result-block">
            <strong>Naturalness</strong>
            <p>{b.result.naturalMessage}</p>
          </div>

          <div className="result-block">
            <strong>Model sentence</strong>
            <p className="model-sentence">{b.result.expected}</p>
          </div>

          <details className="notes-details">
            <summary>Rule notes and exceptions</summary>
            <ul>
              {b.result.notes.map(function (note, index) {
                return <li key={index}>{note}</li>
              })}
            </ul>
          </details>

          <button type="button" className="secondary-button" onClick={b.copyAiPrompt}>
            {b.copied ? 'AI prompt copied' : 'Copy AI prompt (online)'}
          </button>
          <p className="small-note">
            Open your AI assistant, paste the prompt and ask it to judge grammar and naturalness separately.
          </p>

          <details className="notes-details">
            <summary>Show the prompt</summary>
            <pre className="prompt-box">{b.result.aiPrompt}</pre>
          </details>
        </div>
      ) : null}
    </section>
  )
}
