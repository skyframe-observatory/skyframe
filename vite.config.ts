import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Vite rewrites its own env helper to /node_modules/vite/dist/client/env.mjs.
// That URL is then served as the raw file, so __DEFINES__ is never replaced and
// the app fails before React mounts. /@vite/env is the transformed entry.
function serveViteEnv(): Plugin {
  return {
    name: 'serve-vite-env',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const request = req as { url?: string }
        const url = request.url ?? ''
        if (url === '/node_modules/vite/dist/client/env.mjs' || url.startsWith('/node_modules/vite/dist/client/env.mjs?')) {
          const query = url.includes('?') ? url.slice(url.indexOf('?')) : ''
          request.url = `/@vite/env${query}`
        }
        next()
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [serveViteEnv(), react()],
})
