export var BODY_DIAGRAM_VIEWBOX = '0 0 300 620'

function path(d) {
  return { type: 'path', d: d }
}

function rect(x, y, width, height, rx) {
  return { type: 'rect', x: x, y: y, width: width, height: height, rx: rx }
}

function region(memberId, label, shapes) {
  return { memberId: memberId, label: label, shapes: shapes }
}

// Segmented body map adapted from cuerpo-zonas.html. Each zone selects a
// vocabulary member; the remaining body parts stay available in the cards,
// search and "Choose a part" list.
export var bodyDiagramRegions = [
  region('head', 'Head', [{ type: 'ellipse', cx: 150, cy: 52, rx: 35, ry: 44 }]),
  region('neck', 'Neck', [rect(135, 94, 30, 24)]),
  region('shoulder', 'Shoulder', [
    path('M135 116Q92 118 82 152L112 156L135 138Z'),
    path('M165 116Q208 118 218 152L188 156L165 138Z'),
  ]),
  region('chest', 'Chest', [path('M135 116H165V138L188 156L184 210H116L112 156L135 138Z')]),
  region('belly', 'Belly', [path('M116 210H184L180 280H120Z')]),
  region('hip', 'Hip', [path('M120 280H180L192 326L150 340L108 326Z')]),
  region('arm', 'Arm', [
    path('M82 152L112 156L90 228L66 222Z'),
    path('M218 152L188 156L210 228L234 222Z'),
    path('M62 246L86 252L62 324L44 318Z'),
    path('M238 246L214 252L238 324L256 318Z'),
  ]),
  region('elbow', 'Elbow', [
    path('M66 222L90 228L86 252L62 246Z'),
    path('M234 222L210 228L214 252L238 246Z'),
  ]),
  region('hand', 'Hand', [
    path('M44 318L62 324L54 366Q36 374 30 356Z'),
    path('M256 318L238 324L246 366Q264 374 270 356Z'),
  ]),
  region('thigh', 'Thigh', [
    path('M108 326L150 340L142 438H115Z'),
    path('M192 326L150 340L158 438H185Z'),
  ]),
  region('knee', 'Knee', [rect(115, 438, 27, 34), rect(158, 438, 27, 34)]),
  region('calf', 'Calf', [
    path('M115 472H142L137 570H120Z'),
    path('M185 472H158L163 570H180Z'),
  ]),
  region('foot', 'Foot', [
    path('M120 570H137L140 600Q110 610 98 598Z'),
    path('M180 570H163L160 600Q190 610 202 598Z'),
  ]),
]
