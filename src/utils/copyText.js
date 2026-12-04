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
    try { document.execCommand('copy') } catch (error) {}
    document.body.removeChild(area)
    done()
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(fallback)
  } else {
    fallback()
  }
}
