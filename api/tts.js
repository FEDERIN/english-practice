// Vercel serverless proxy for VoiceRSS TTS. Keeps VOICERSS_KEY server-side.
import { URL } from 'node:url'

const MAX_CHARS = 500
const RATE_WINDOW_MS = 60_000
const RATE_MAX = 30
const buckets = new Map()

function rateLimit(ip) {
  const now = Date.now()
  const b = buckets.get(ip) || { count: 0, reset: now + RATE_WINDOW_MS }
  if (now > b.reset) { b.count = 0; b.reset = now + RATE_WINDOW_MS }
  b.count++
  buckets.set(ip, b)
  return b.count <= RATE_MAX
}

export default async function handler(req, res) {
  const key = process.env.VOICERSS_KEY
  if (!key) { res.status(500).send('TTS not configured'); return }
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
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
    res.setHeader('Content-Type', r.headers.get('content-type') || 'audio/mpeg')
    res.status(r.status).send(buf)
  } catch (e) {
    res.status(502).send('Upstream error')
  }
}
