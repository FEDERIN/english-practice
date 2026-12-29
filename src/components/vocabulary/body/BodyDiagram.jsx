import { BODY_DIAGRAM_VIEWBOX, bodyDiagramRegions } from './bodyDiagramRegions.js'

function renderShape(shape, index) {
  if (shape.type === 'ellipse') {
    return (
      <ellipse
        key={index}
        cx={shape.cx}
        cy={shape.cy}
        rx={shape.rx}
        ry={shape.ry}
      />
    )
  }
  if (shape.type === 'circle') {
    return <circle key={index} cx={shape.cx} cy={shape.cy} r={shape.r} />
  }
  if (shape.type === 'rect') {
    return (
      <rect
        key={index}
        x={shape.x}
        y={shape.y}
        width={shape.width}
        height={shape.height}
        rx={shape.rx}
      />
    )
  }
  return <path key={index} d={shape.d} />
}

export default function BodyDiagram({ selectedMemberId, onSelect }) {
  return (
    <svg
      className="body-diagram-svg"
      viewBox={BODY_DIAGRAM_VIEWBOX}
      role="group"
      aria-label="Human body diagram. Tap a body area or organ to see its name."
    >
      {bodyDiagramRegions.map(function (region) {
        var isActive = selectedMemberId === region.memberId
        return (
          <g
            key={region.memberId}
            className={'body-region body-tone-' + region.tone + (isActive ? ' is-active' : '')}
            role="button"
            tabIndex={0}
            aria-label={region.label}
            aria-pressed={isActive}
            onClick={function () { onSelect(region.memberId) }}
            onKeyDown={function (event) {
              if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
                event.preventDefault()
                onSelect(region.memberId)
              }
            }}
          >
            {region.shapes.map(renderShape)}
            <title>{region.label}</title>
          </g>
        )
      })}
    </svg>
  )
}
