// Vercel serverless proxy for VoiceRSS TTS. Keeps VOICERSS_KEY server-side.
import { handleTts } from './_ttsHandler.js'

export default async function handler(req, res) {
  await handleTts(req, res, { key: process.env.VOICERSS_KEY })
}
