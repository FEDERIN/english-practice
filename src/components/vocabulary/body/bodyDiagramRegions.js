export var BODY_DIAGRAM_VIEWBOX = '0 0 240 460'

function ellipse(cx, cy, rx, ry) {
  return { type: 'ellipse', cx: cx, cy: cy, rx: rx, ry: ry }
}

function mirrorEllipses(cx, cy, rx, ry) {
  return [ellipse(cx, cy, rx, ry), ellipse(240 - cx, cy, rx, ry)]
}

function path(d) {
  return { type: 'path', d: d }
}

function region(memberId, label, tone, shapes) {
  return { memberId: memberId, label: label, tone: tone, shapes: shapes }
}

// Shape layers are painted in this order: silhouette, face features,
// clickable detail hotspots, then internal organs/markers. Later layers
// receive pointer events first, so organs stay clickable over the torso and
// detail hotspots stay clickable over the limbs.
export var bodyDiagramRegions = [
  // Silhouette
  region('ear', 'Ear', 'skin', mirrorEllipses(85, 64, 7, 12)),
  region('neck', 'Neck', 'skin', [path('M107 98 L107 124 Q120 132 133 124 L133 98 Z')]),
  region('chest', 'Chest', 'skin', [path('M120 122 C136 122 150 126 160 134 C168 142 166 160 162 176 L158 200 C146 206 132 208 120 208 C108 208 94 206 82 200 L78 176 C74 160 72 142 80 134 C90 126 104 122 120 122 Z')]),
  region('belly', 'Belly', 'skin', [path('M82 200 C94 206 108 208 120 208 C132 208 146 206 158 200 L154 234 C152 248 156 266 162 286 C148 294 134 298 120 298 C106 298 92 294 78 286 C84 266 88 248 86 234 Z')]),
  region('arm', 'Arm', 'skin', [
    path('M78 132 C64 136 54 150 49 170 L30 268 C27 280 31 292 42 298 L56 296 C63 288 66 274 68 260 L89 168 C91 154 87 140 78 132 Z'),
    path('M162 132 C176 136 186 150 191 170 L210 268 C213 280 209 292 198 298 L184 296 C177 288 174 274 172 260 L151 168 C149 154 153 140 162 132 Z'),
  ]),
  region('hand', 'Hand', 'skin', [
    path('M32 294 C22 306 22 324 28 338 C33 349 46 352 55 344 C62 335 62 314 56 296 Z'),
    path('M208 294 C218 306 218 324 212 338 C207 349 194 352 185 344 C178 335 178 314 184 296 Z'),
  ]),
  region('leg', 'Leg', 'skin', [
    path('M78 288 C74 306 76 324 80 342 C82 358 82 378 82 402 C82 410 90 414 100 410 C108 406 110 398 110 388 L112 348 C116 330 122 310 124 292 Z'),
    path('M162 288 C166 306 164 324 160 342 C158 358 158 378 158 402 C158 410 150 414 140 410 C132 406 130 398 130 388 L128 348 C124 330 118 310 116 292 Z'),
  ]),
  region('foot', 'Foot', 'skin', [
    path('M82 406 C70 410 58 418 56 428 C55 436 64 442 78 442 L106 442 C116 442 120 434 116 426 C112 418 110 412 110 406 Z'),
    path('M158 406 C170 410 182 418 184 428 C185 436 176 442 162 442 L134 442 C124 442 120 434 124 426 C128 418 130 412 130 406 Z'),
  ]),
  region('head', 'Head', 'skin', [path('M120 20 C141 20 154 36 154 58 C154 76 145 92 128 100 C125 102 115 102 112 100 C95 92 86 76 86 58 C86 36 99 20 120 20 Z')]),
  region('hair', 'Hair', 'hair', [path('M86 58 C84 30 100 14 120 14 C140 14 156 30 154 58 C149 40 137 30 120 30 C103 30 91 40 86 58 Z')]),

  // Face features
  region('eye', 'Eye', 'feature', [ellipse(107, 58, 6.5, 4.5), ellipse(133, 58, 6.5, 4.5)]),
  region('nose', 'Nose', 'nose', [path('M120 63 C118 69 114 75 114 78 Q120 83 126 78 C126 75 122 69 120 63 Z')]),
  region('mouth', 'Mouth', 'mouth', [path('M109 87 Q120 82 131 87 Q120 96 109 87 Z')]),

  // Detail hotspots over the torso and limbs
  region('shoulder', 'Shoulder', 'hotspot', mirrorEllipses(78, 136, 16, 13)),
  region('waist', 'Waist', 'hotspot', [path('M83 230 Q120 238 157 230 L156 246 Q120 254 84 246 Z')]),
  region('hip', 'Hip', 'hotspot', mirrorEllipses(84, 282, 11, 14)),
  region('elbow', 'Elbow', 'hotspot', mirrorEllipses(56, 210, 15, 13)),
  region('wrist', 'Wrist', 'hotspot', mirrorEllipses(46, 289, 12, 10)),
  region('palm', 'Palm', 'hotspot', mirrorEllipses(43, 320, 11, 14)),
  region('thumb', 'Thumb', 'hotspot', mirrorEllipses(58, 316, 6, 10)),
  region('finger', 'Finger', 'hotspot', mirrorEllipses(42, 341, 11, 7)),
  region('nail', 'Nail', 'hotspot', mirrorEllipses(42, 349, 5, 2.5)),
  region('thigh', 'Thigh', 'hotspot', mirrorEllipses(100, 316, 18, 26)),
  region('knee', 'Knee', 'hotspot', mirrorEllipses(96, 351, 17, 11)),
  region('calf', 'Calf', 'hotspot', mirrorEllipses(95, 378, 13, 17)),
  region('ankle', 'Ankle', 'hotspot', mirrorEllipses(96, 405, 12, 8)),
  region('heel', 'Heel', 'hotspot', mirrorEllipses(102, 420, 8, 5)),
  region('toe', 'Toe', 'hotspot', mirrorEllipses(70, 434, 10, 8)),

  // Inside the body
  region('brain', 'Brain', 'organ', [path('M105 39 C101 32 108 26 115 28 C118 23 127 24 127 30 C134 28 139 35 136 41 C139 46 134 52 127 50 C124 55 116 55 113 50 C107 52 102 46 105 39 Z')]),
  region('lung', 'Lung', 'organ', [ellipse(104, 156, 12, 18), ellipse(136, 156, 12, 18)]),
  region('heart', 'Heart', 'organ', [path('M124 156 C120 150 112 154 114 160 C116 166 124 172 124 174 C124 172 132 166 134 160 C136 154 128 150 124 156 Z')]),
  region('stomach', 'Stomach', 'organ', [path('M96 184 C106 180 116 184 116 192 C116 200 108 204 100 200 C94 197 92 188 96 184 Z')]),
  region('liver', 'Liver', 'organ', [path('M124 182 C134 178 146 182 150 190 C150 198 140 202 130 198 C122 194 120 186 124 182 Z')]),
  region('kidney', 'Kidney', 'organ', [ellipse(102, 224, 7, 5), ellipse(138, 224, 7, 5)]),
  region('bone', 'Bone', 'bone', [path('M86 320 C82 314 88 308 94 312 C98 310 102 310 106 312 C112 308 118 314 114 320 C118 326 112 332 106 328 C102 330 98 330 94 328 C88 332 82 326 86 320 Z')]),
  region('muscle', 'Muscle', 'muscle', [path('M176 164 C184 172 186 190 180 204 C172 194 170 176 176 164 Z')]),
]
