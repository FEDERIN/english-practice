import { VERB_CAP, TIME_CAP, COMPLEMENT_CAP, DURATION_CAP } from '../data/pickerCaps.js'
import { thirdPersonForm, ingForm } from '../data/sentenceBuilder.js'

export function keepSelectedVisible(arr, selectedId, cap) {
  if (!selectedId || selectedId === 'none') return
  var limit = Math.min(arr.length, cap)
  for (var i = 0; i < limit; i++) {
    if (arr[i] && arr[i].id === selectedId) return
  }
  if (arr.length < cap) return
  for (var u = 0; u < arr.length; u++) {
    if (arr[u].id === selectedId) {
      arr[cap - 1] = arr[u]
      return
    }
  }
}

export function shuffleVerbs(list, selectedId) {
  var seen = {}
  var unique = []
  for (var u = 0; u < list.length; u++) {
    if (!seen[list[u].id]) { seen[list[u].id] = true; unique.push(list[u]) }
  }
  var arr = unique.slice()
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1))
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t
  }
  keepSelectedVisible(arr, selectedId, VERB_CAP)
  var finalSeen = {}
  var final = []
  for (var f = 0; f < arr.length && final.length < VERB_CAP; f++) {
    if (!finalSeen[arr[f].id]) {
      finalSeen[arr[f].id] = true
      var item = arr[f]
      final.push(Object.assign({}, item, { third: thirdPersonForm(item), ing: ingForm(item) }))
    }
  }
  return final
}

export function shuffleTimes(list, selectedId, selectedText) {
  var seen = {}
  var unique = []
  for (var u = 0; u < list.length; u++) {
    var key = list[u].id + '|' + (Array.isArray(list[u].text) ? list[u].text.join(',') : list[u].text)
    if (!seen[key]) { seen[key] = true; unique.push(list[u]) }
  }
  var arr = unique.slice()
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1))
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t
  }
  if (selectedId) {
    var selInArr = arr.slice(0, TIME_CAP).some(function (x) { return x.id === selectedId })
    if (!selInArr) {
      var sel = unique.filter(function (x) { return x.id === selectedId })[0]
      if (sel) arr[TIME_CAP - 1] = sel
    }
  }
  var final = []
  var finalSeen = {}
  for (var f = 0; f < arr.length && final.length < TIME_CAP; f++) {
    var k = arr[f].id + '|' + (Array.isArray(arr[f].text) ? arr[f].text.join(',') : arr[f].text)
    if (!finalSeen[k]) { finalSeen[k] = true; final.push(arr[f]) }
  }
  return final
}

export function shuffleComplements(list, selectedId) {
  var noneItem = null
  var rest = []
  for (var u = 0; u < list.length; u++) {
    if (list[u].id === 'none') { if (!noneItem) noneItem = list[u] }
    else rest.push(list[u])
  }
  var seen = {}
  var unique = []
  for (var v = 0; v < rest.length; v++) {
    if (!seen[rest[v].id]) { seen[rest[v].id] = true; unique.push(rest[v]) }
  }
  var arr = unique.slice()
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1))
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t
  }
  keepSelectedVisible(arr, selectedId, COMPLEMENT_CAP - 1)
  var final = []
  if (noneItem) final.push(noneItem)
  var finalSeen = {}
  for (var f = 0; f < arr.length && final.length < COMPLEMENT_CAP; f++) {
    if (arr[f] && !finalSeen[arr[f].id]) { finalSeen[arr[f].id] = true; final.push(arr[f]) }
  }
  return final
}

export function shuffleDurations(list, selectedId) {
  var noneItem = null
  var rest = []
  for (var u = 0; u < list.length; u++) {
    if (list[u].id === 'none') { if (!noneItem) noneItem = list[u] }
    else rest.push(list[u])
  }
  var seen = {}
  var unique = []
  for (var v = 0; v < rest.length; v++) {
    if (!seen[rest[v].id]) { seen[rest[v].id] = true; unique.push(rest[v]) }
  }
  var arr = unique.slice()
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1))
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t
  }
  keepSelectedVisible(arr, selectedId, DURATION_CAP - 1)
  var final = []
  if (noneItem) final.push(noneItem)
  var finalSeen = {}
  for (var f = 0; f < arr.length && final.length < DURATION_CAP; f++) {
    if (!finalSeen[arr[f].id]) { finalSeen[arr[f].id] = true; final.push(arr[f]) }
  }
  return final
}
