import { timeExpressionCategories } from './timeExpressionCategories.js'

export var DAYPART_NAMES = ["morning", "afternoon", "evening", "night"]

var DAYPART_CATEGORY_IDS = [
  "sleep_daily",
  "daily_frequency",
  "time_of_day_habitual",
  "time_of_day",
  "periodic_frequency",
  "weekend_daypart_frequency",
  "weekday_daypart_frequency",
  "weekly_daypart_once",
]

function slugifyExpression(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
}

export var timeExpressionIdsByDaypart = (function () {
  var out = {}
  for (var p = 0; p < DAYPART_NAMES.length; p++) out[DAYPART_NAMES[p]] = []
  var seen = {}
  for (var c = 0; c < timeExpressionCategories.length; c++) {
    var cat = timeExpressionCategories[c]
    if (DAYPART_CATEGORY_IDS.indexOf(cat.id) === -1) continue
    for (var e = 0; e < cat.expressions.length; e++) {
      var expr = String(cat.expressions[e]).toLowerCase()
      var id = slugifyExpression(expr)
      if (seen[id]) continue
      for (var d = 0; d < DAYPART_NAMES.length; d++) {
        if (expr.indexOf(DAYPART_NAMES[d]) !== -1) {
          out[DAYPART_NAMES[d]].push(id)
          seen[id] = true
          break
        }
      }
    }
  }
  return out
})()

export function timeExpressionIdsForBlockedDayparts(allowedDayparts, extraIds) {
  var allowed = Array.isArray(allowedDayparts) ? allowedDayparts : []
  var ids = []
  for (var p = 0; p < DAYPART_NAMES.length; p++) {
    var part = DAYPART_NAMES[p]
    if (allowed.indexOf(part) !== -1) continue
    var list = timeExpressionIdsByDaypart[part]
    for (var i = 0; i < list.length; i++) ids.push(list[i])
  }
  if (Array.isArray(extraIds)) {
    for (var e = 0; e < extraIds.length; e++) {
      if (ids.indexOf(extraIds[e]) === -1) ids.push(extraIds[e])
    }
  }
  return ids
}
