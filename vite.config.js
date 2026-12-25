import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(function ({ mode }) {
  var env = loadEnv(mode, process.cwd(), '')
  return {
    base: './',
    plugins: [react()],
    build: {
      target: 'safari12',
      cssTarget: 'safari12',
      outDir: 'dist',
      rollupOptions: {
        output: {
          manualChunks: function (id) {
            if (id.indexOf('/src/data/complements/') !== -1) return 'complements'
          }
        }
      }
    },
  }
})
