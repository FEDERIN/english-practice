export function copyText(text, onDone) {
  function done() {
    if (typeof onDone === 'function') onDone()
  }

  function fallback() {
    var area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', 'readonly')
    area.style.position = 'fixed'
    area.style.top = '-1000px'
    document.body.appendChild(area)
    area.select()
    var ok = false
    try { ok = document.execCommand('copy') } catch (error) { ok = false }
    document.body.removeChild(area)
    if (ok) done()
    // If copy failed, do not report success.
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(fallback)
  } else {
    fallback()
  }
}
