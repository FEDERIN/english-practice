import { useEffect, useRef, useState } from 'react'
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
  var [playingKey, setPlayingKey] = useState('')
  var [copiedKey, setCopiedKey] = useState('')
  var [showLevels, setShowLevels] = useState(false)
  var [generating, setGenerating] = useState(false)
  var levelsRef = useRef(null)

  useEffect(function () {
    if (!showLevels) return
    function handlePointerDown(event) {
      if (levelsRef.current && !levelsRef.current.contains(event.target)) {
        setShowLevels(false)
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') setShowLevels(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('touchstart', handlePointerDown, { passive: true })
    document.addEventListener('keydown', handleKeyDown)
    return function () {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('touchstart', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [showLevels])

  var allLevelsSelected = b.selectedVerbLevels.length === b.VERB_LEVELS.length
  var levelLabel = allLevelsSelected ? 'All' : b.selectedVerbLevels.join(',')

  return (
    <section className="screen builder-screen">
      <div className="screen-heading">
        <div>
          <p className="eyebrow">Sentence Builder</p>
          <h2>Combine the pieces</h2>
        </div>
        <div className="screen-heading-actions">
          <div className="level-dropdown" ref={levelsRef}>
            <button
              type="button"
              className="secondary-button"
              aria-expanded={showLevels}
              aria-controls="level-filter-panel"
              onClick={function () { setShowLevels(function (v) { return !v }) }}
            >
              Levels: {levelLabel}
            </button>
            {showLevels ? (
              <div className="level-dropdown-panel" id="level-filter-panel" role="group" aria-label="Verb levels">
                <label className="level-check">
                  <input
                    type="checkbox"
                    checked={allLevelsSelected}
                    onChange={function (e) { b.setAllVerbLevels(e.target.checked) }}
                  />
                  <span>All</span>
                </label>
                {b.VERB_LEVELS.map(function (level) {
                  var checked = b.selectedVerbLevels.indexOf(level) !== -1
                  return (
                    <label key={level} className="level-check">
                      <input type="checkbox" checked={checked} onChange={function () { b.toggleVerbLevel(level) }} />
                      <span>{level}</span>
                    </label>
                  )
                })}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="builder-toolbar">
        <div className="builder-field">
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
        </div>
        <div className="builder-field">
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
        </div>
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

            {(b.builtOptions || [{ key: 'default', built: b.built, piecesText: b.piecesText }]).map(function (option, optionIndex) {
        var optionKey = option.key || String(optionIndex)
        var optionBuilt = option.built || b.built
        var optionPiecesText = option.piecesText || b.piecesText
        var isPlaying = playingKey === optionKey
        var isCopied = copiedKey === optionKey
        var formulaText = optionBuilt.roles && optionBuilt.roles.length ? optionBuilt.roles.join(' + ') : ''
        return (
          <div key={optionKey} className="piece-row" aria-label={optionIndex === 0 ? 'Selected pieces' : 'Selected pieces alternative order'}>
            <span className="piece-label">Selected pieces</span>
            {optionBuilt.parts.map(function (part, index) {
              var isLast = index === optionBuilt.parts.length - 1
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
              disabled={isPlaying}
               aria-label={isPlaying ? 'Playing audio' : 'Play audio'}
              onClick={function () {
                setPlayingKey(optionKey)
                speak(optionPiecesText, {
                  lang: 'en',
                  onEnd: function () { setPlayingKey('') },
                })
              }}
            >
              {isPlaying ? '...' : '🔊'}
            </button>
            <button
              type="button"
              className="secondary-button piece-copy"
              onClick={function () {
                copyText(optionPiecesText, function () { setCopiedKey(optionKey); setTimeout(function () { setCopiedKey('') }, 1200) })
              }}
            >
              {isCopied ? 'Copied!' : 'Copy pieces'}
            </button>
            {formulaText ? <span className="piece-formula" aria-label="Formula">Formula: {formulaText}</span> : null}
          </div>
        )
      })}
      <div className="batch-row">
        <button type="button" className="secondary-button" disabled={generating} onClick={function () { setGenerating(true); b.generateBatch().then(function () { setGenerating(false) }).catch(function () { setGenerating(false) }) }}>
          {generating ? 'Generating...' : 'Generate 100'}
        </button>
        <button type="button" className="secondary-button" disabled={!b.generatedBatch || !b.generatedBatch.items || !b.generatedBatch.items.length} onClick={function () { b.downloadGeneratedTxt() }}>
          Download TXT
        </button>
        <button type="button" className="secondary-button" disabled={!b.generatedBatch || !b.generatedBatch.items || !b.generatedBatch.items.length} onClick={function () { b.downloadGeneratedJson() }}>
          Download JSON
        </button>
        {b.generatedBatch ? <span className="small-note">Generated {b.generatedBatch.items.length} sentences (fixed: tense, polarity, subject, main verb).</span> : null}
      </div>




    </section>
  )
}
