// Shared VoiceRSS TTS handler.
// Used by the Vercel serverless function (api/tts.js) and the Vite dev/preview middleware.
import { URL } from 'node:url'

const MAX_CHARS = 500
const RATE_WINDOW_MS = 60_000
const RATE_MAX = 30
const buckets = new Map()

function rateLimit(ip) {
  const now = Date.now()
  // Drop expired buckets to avoid unbounded growth.
  for (const [k, v] of buckets) {
    if (now > v.reset) buckets.delete(k)
  }
  const b = buckets.get(ip) || { count: 0, reset: now + RATE_WINDOW_MS }
  if (now > b.reset) { b.count = 0; b.reset = now + RATE_WINDOW_MS }
  b.count++
  buckets.set(ip, b)
  return b.count <= RATE_MAX
}

function sendText(res, status, text, extraHeaders) {
  res.statusCode = status
  if (extraHeaders) {
    for (const name of Object.keys(extraHeaders)) {
      res.setHeader(name, extraHeaders[name])
    }
  }
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.end(text)
}

export async function handleTts(req, res, options) {
  const opts = options || {}
  const key = opts.key

  if (req.method !== 'GET') {
    sendText(res, 405, 'Method not allowed', { Allow: 'GET' })
    return
  }
  res.setHeader('Cache-Control', 'no-store')
  if (!key) {
    sendText(res, 500, 'TTS not configured')
    return
  }

  const ip = (req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  // Basic same-origin check to reduce abuse when an Origin/Referer is present.
  const origin = req.headers.origin || ''
  const referer = req.headers.referer || ''
  const host = req.headers.host || ''
  if (origin && host && !origin.includes(host)) {
    sendText(res, 403, 'Forbidden')
    return
  }
  if (referer && host) {
    try {
      if (new URL(referer).host !== host) { sendText(res, 403, 'Forbidden'); return }
    } catch (e) { /* ignore malformed referer */ }
  }
  if (!rateLimit(ip)) { sendText(res, 429, 'Too many requests'); return }

  const url = new URL(req.url, 'http://localhost')
  const src = String(url.searchParams.get('src') || '').slice(0, MAX_CHARS)
  const hl = url.searchParams.get('hl') || 'en-gb'
  if (!src) { sendText(res, 400, 'Missing src'); return }

  const upstream = 'https://api.voicerss.org/?key=' + encodeURIComponent(key) +
    '&hl=' + encodeURIComponent(hl) +
    '&v=Harry&r=0&c=MP3&src=' + encodeURIComponent(src)

  try {
    const r = await fetch(upstream)
    const buf = Buffer.from(await r.arrayBuffer())
    const ct = r.headers.get('content-type') || 'audio/mpeg'
    // VoiceRSS reports failures as HTTP 200 with a text body starting with "ERROR:".
    const text = ct.indexOf('text') !== -1 ? buf.toString('utf8') : ''
    if (text && /^ERROR:/i.test(text.trim())) {
      sendText(res, 502, text.trim())
      return
    }
    res.statusCode = r.status
    res.setHeader('Content-Type', ct)
    res.end(buf)
  } catch (e) {
    sendText(res, 502, 'Upstream error')
  }
}
