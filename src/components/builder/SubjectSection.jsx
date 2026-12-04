export default function SubjectSection({ b }) {
  return (
    <fieldset className="builder-panel">
      <legend>Subject</legend>
      <div className="option-list">
        {b.subjects.map(function (item) {
          var isActive = item.id === b.subject.id
          return (
            <button
              key={item.id}
              type="button"
              className={'option-button' + (isActive ? ' is-active' : '')}
              aria-pressed={isActive}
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
