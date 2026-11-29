export default function SubjectSection({ b }) {
  return (
    <fieldset className="builder-panel">
      <legend className="legend-empty"></legend>
      <div className="divider">
        <span className="divider-title">Subject</span>
      </div>
      <div className="option-list">
        {b.subjects.map(function (item) {
          return (
            <button
              key={item.id}
              type="button"
              className={'option-button' + (item.id === b.subject.id ? ' is-active' : '')}
              onClick={function () { b.setPart('subjectId', item.id) }}
            >
              {item.text}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
