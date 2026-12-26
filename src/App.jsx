import { useState } from 'react'
import Builder from './components/Builder.jsx'
import Vocabulary from './components/vocabulary/Vocabulary.jsx'

var views = [
  { id: 'builder', label: 'Builder' },
  { id: 'vocabulary', label: 'Vocabulary' },
]

export default function App() {
  var [view, setView] = useState('builder')

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">E</span>
          <span>
            <strong>English Practice</strong>
            <small>Built from your notes</small>
          </span>
        </div>
        <nav className="nav" aria-label="Main navigation">
          {views.map(function (item) {
            return (
              <button
                key={item.id}
                type="button"
                className={'nav-button' + (view === item.id ? ' is-active' : '')}
                onClick={function () { setView(item.id) }}
              >
                {item.label}
              </button>
            )
          })}
        </nav>
      </header>

      <main className="app-main">
        {view === 'builder' ? (
          <Builder onExit={function () { setView('builder') }} />
        ) : null}
        {view === 'vocabulary' ? <Vocabulary /> : null}
      </main>

      <footer className="app-footer">
        <span>Offline ready · iPad mini 2 · iOS 12</span>
      </footer>
    </div>
  )
}