// Text-to-speech using VoiceRSS (free tier, personal use).
// The key is injected at build time from VOICERSS_KEY in .env.local or Vercel.

var TTS_ENDPOINT = '/api/tts'
var MAX_CHARS = 500
// en-gb = British English, en-us = American English.
var VOICE_LANG = 'en-gb'
// Speech rate from -10 (slowest) to 10 (fastest). 0 is normal.
var VOICE_RATE = 0
// Voice name for VoiceRSS. Harry = British male.
var VOICE_NAME = 'Harry'

// VoiceRSS needs full codes such as en-us; a bare "en" is rejected.
function voiceLang(lang) {
  if (!lang) return VOICE_LANG
  if (lang.indexOf('-') !== -1) return lang
  if (lang.toLowerCase() === 'en') return VOICE_LANG
  return lang + '-us'
}

export function ttsUrl(text, lang) {
  var q = String(text || '').slice(0, MAX_CHARS)
  return TTS_ENDPOINT +
    '?src=' + encodeURIComponent(q) +
    '&hl=' + encodeURIComponent(voiceLang(lang))
}

var currentAudio = null
var currentTimer = null

export function speak(text, options) {
  var opts = options || {}
  var clean = String(text || '').trim()
  var done = false

  function finish() {
    if (done) return
    done = true
    if (currentTimer) { clearTimeout(currentTimer); currentTimer = null }
    if (currentAudio === audio) currentAudio = null
    if (opts.onEnd) opts.onEnd()
  }

  // Cancel any in-flight playback.
  if (currentAudio) {
    try { currentAudio.pause() } catch (e) {}
    currentAudio.onended = null
    currentAudio.onerror = null
    currentAudio = null
  }
  if (currentTimer) { clearTimeout(currentTimer); currentTimer = null }

  if (!clean) {
    finish()
    return
  }

  var audio = new Audio(ttsUrl(clean, opts.lang))
  currentAudio = audio
  audio.onended = finish
  audio.onerror = finish

  var playing = audio.play()
  if (playing && typeof playing.catch === 'function') {
    playing.catch(function () { finish() })
  }

  var words = clean.split(/\s+/).length
  currentTimer = setTimeout(finish, Math.max(3000, words * 800))
}
