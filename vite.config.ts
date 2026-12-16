import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const roadsterGeometry = 'three/addons/geometries/RoundedBoxGeometry.js'
const roadsterGeometryUrl = '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'

function transformDevDependencies(): Plugin {
  return {
    name: 'transform-dev-dependencies',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const request = req as { url?: string }
        const [path, query = ''] = (request.url ?? '').split('?', 2)
        if (path === '/node_modules/vite/dist/client/env.mjs') {
          // The raw helper contains an unresolved __DEFINES__ placeholder.
          request.url = query ? `/@vite/env?${query}` : '/@vite/env'
        } else if (path === roadsterGeometryUrl) {
          // Force Vite to resolve the addon's bare Three.js import instead of serving it raw.
          const params = new URLSearchParams(query)
          if (!params.has('import')) request.url = `${path}?import${query ? '&' + query : ''}`
        }
        next()
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [transformDevDependencies(), react()],
  resolve: {
    // Keep a single Three.js runtime so addons + R3F share the same module instance.
    dedupe: ['three'],
  },
  optimizeDeps: {
    // This addon can otherwise load the shared optimized Three.js chunk under a second URL.
    exclude: [roadsterGeometry],
  },
})
