export var HOUSE_DIAGRAM_VIEWBOX = '0 0 320 320'

function path(d) {
  return { type: 'path', d: d }
}

function rect(x, y, width, height, rx) {
  return { type: 'rect', x: x, y: y, width: width, height: height, rx: rx }
}

function region(memberId, label, shapes) {
  return { memberId: memberId, label: label, shapes: shapes }
}

// Simple cross-section house map. Each zone selects a vocabulary member; parts
// not mapped to a zone remain available in cards, search and "Choose a part".
export var houseDiagramRegions = [
  region('chimney', 'Chimney', [rect(228, 34, 22, 52, 2)]),
  region('roof', 'Roof', [path('M34 110 L160 20 L286 110 Z')]),
  region('attic', 'Attic', [path('M92 110 L160 60 L228 110 Z')]),
  region('bedroom', 'Bedroom', [rect(52, 110, 72, 74)]),
  region('bathroom', 'Bathroom', [rect(124, 110, 52, 74)]),
  region('stairs', 'Stairs', [path('M176 110 H228 V184 H210 V170 H198 V156 H186 V142 H176 Z')]),
  region('living_room', 'Living room', [rect(52, 184, 96, 72)]),
  region('kitchen', 'Kitchen', [rect(148, 184, 72, 72)]),
  region('dining_room', 'Dining room', [rect(220, 184, 48, 72)]),
  region('door', 'Door', [rect(92, 214, 28, 42, 2)]),
  region('window', 'Window', [rect(66, 128, 28, 24, 2), rect(232, 130, 24, 22, 2)]),
  region('porch', 'Porch', [rect(28, 256, 52, 18, 2)]),
  region('garage', 'Garage', [rect(228, 206, 64, 50, 2)]),
  region('garden', 'Garden', [path('M10 274 H310 V300 H10 Z')]),
]
