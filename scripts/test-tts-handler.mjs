import assert from 'node:assert/strict'
import { handleTts } from '../api/_ttsHandler.js'

function createRes() {
  return {
    statusCode: 0,
    headers: {},
    body: '',
    headersSent: false,
    writableEnded: false,
    setHeader: function (name, value) { this.headers[name.toLowerCase()] = value },
    end: function (body) {
      this.body = body === undefined ? '' : body
      this.headersSent = true
      this.writableEnded = true
    },
  }
}

function createReq(overrides) {
  return Object.assign({
    method: 'GET',
    url: '/api/tts?src=mother&hl=en-gb',
    headers: { host: 'localhost:5173' },
  }, overrides || {})
}

{
  const res = createRes()
  await handleTts(createReq({ method: 'POST' }), res, { key: 'test-key' })
  assert.equal(res.statusCode, 405)
  assert.equal(res.headers.allow, 'GET')
}

{
  const res = createRes()
  await handleTts(createReq(), res, { key: '' })
  assert.equal(res.statusCode, 500)
  assert.equal(res.body, 'TTS not configured')
}

{
  const res = createRes()
  await handleTts(createReq({ url: '/api/tts?hl=en-gb' }), res, { key: 'test-key' })
  assert.equal(res.statusCode, 400)
  assert.equal(res.body, 'Missing src')
}

{
  const res = createRes()
  await handleTts(createReq({ headers: { host: 'localhost:5173', origin: 'https://evil.example' } }), res, { key: 'test-key' })
  assert.equal(res.statusCode, 403)
}

{
  const res = createRes()
  await handleTts(createReq({ headers: { host: 'localhost:5173', referer: 'https://evil.example/page' } }), res, { key: 'test-key' })
  assert.equal(res.statusCode, 403)
}

console.log('tts handler validation: OK')
