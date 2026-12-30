import { HOUSE_DIAGRAM_VIEWBOX, houseDiagramRegions } from './houseDiagramRegions.js'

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

export default function HouseDiagram({ selectedMemberId, onSelect }) {
  return (
    <svg
      className="house-diagram-svg"
      viewBox={HOUSE_DIAGRAM_VIEWBOX}
      role="group"
      aria-label="House diagram. Tap a house part to see its name."
    >
      {houseDiagramRegions.map(function (region) {
        var isActive = selectedMemberId === region.memberId
        return (
          <g
            key={region.memberId}
            className={'house-zone' + (isActive ? ' is-active' : '')}
            role="button"
            tabIndex="0"
            aria-label={region.label}
            aria-pressed={isActive}
            onClick={function () { onSelect(region.memberId) }}
            onKeyDown={function (event) {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSelect(region.memberId)
              }
            }}
          >
            <title>{region.label}</title>
            {region.shapes.map(renderShape)}
          </g>
        )
      })}
    </svg>
  )
}
