// Vercel serverless proxy for VoiceRSS TTS. Keeps VOICERSS_KEY server-side.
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

export default async function handler(req, res) {
  if (req.method !== 'GET') { res.status(405).setHeader('Allow', 'GET').send('Method not allowed'); return }
  res.setHeader('Cache-Control', 'no-store')
  const key = process.env.VOICERSS_KEY
  if (!key) { res.status(500).send('TTS not configured'); return }
  const ip = (req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  // Basic same-origin check to reduce abuse when an Origin/Referer is present.
  const origin = req.headers.origin || ''
  const referer = req.headers.referer || ''
  const host = req.headers.host || ''
  if (origin && host && !origin.includes(host)) {
    res.status(403).send('Forbidden')
    return
  }
  if (referer && host) {
    try {
      if (new URL(referer).host !== host) { res.status(403).send('Forbidden'); return }
    } catch (e) { /* ignore malformed referer */ }
  }
  if (!rateLimit(ip)) { res.status(429).send('Too many requests'); return }

  const url = new URL(req.url, 'http://localhost')
  const src = String(url.searchParams.get('src') || '').slice(0, MAX_CHARS)
  const hl = url.searchParams.get('hl') || 'en-gb'
  if (!src) { res.status(400).send('Missing src'); return }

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
      res.status(502).send(text.trim())
      return
    }
    res.setHeader('Content-Type', ct)
    res.status(r.status).send(buf)
  } catch (e) {
    res.status(502).send('Upstream error')
  }
}
