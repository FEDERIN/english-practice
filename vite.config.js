import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { handleTts } from './api/_ttsHandler.js'

// Vite does not run serverless functions, so /api/tts would be served as the
// source of api/tts.js. This middleware runs the shared handler locally.
function ttsDevPlugin(key) {
  function middleware(req, res, next) {
    const pathname = (req.url || '').split('?')[0]
    if (pathname !== '/api/tts') return next()
    Promise.resolve(handleTts(req, res, { key: key })).catch(function () {
      if (!res.headersSent) {
        res.statusCode = 502
        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      }
      if (!res.writableEnded) res.end('Upstream error')
    })
  }
  return {
    name: 'tts-dev-middleware',
    configureServer: function (server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer: function (server) {
      server.middlewares.use(middleware)
    },
  }
}

export default defineConfig(function ({ mode }) {
  var env = loadEnv(mode, process.cwd(), '')
  return {
    base: './',
    plugins: [react(), ttsDevPlugin(env.VOICERSS_KEY)],
    build: {
      target: 'safari12',
      cssTarget: 'safari12',
      outDir: 'dist',
    },
  }
})
