import { existsSync } from 'node:fs'
import type { ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import { defineConfig, runnerImport } from 'vite'
import type { Connect, Plugin } from 'vite'

/**
 * Serves the Vercel function api/articles.ts at /api/articles for `npm run dev` and
 * `npm run preview`, so the About page's Recent writing works locally without `vercel dev`.
 */
function articlesApi(): Plugin {
  const handle: Connect.NextHandleFunction = async (req, res: ServerResponse, next) => {
    if (req.method !== 'GET') return next()
    const { module } = await runnerImport<typeof import('./api/articles.ts')>('./api/articles.ts')
    const response = await module.GET()
    res.statusCode = response.status
    response.headers.forEach((value, key) => res.setHeader(key, value))
    res.end(await response.text())
  }
  return {
    name: 'articles-api',
    configureServer: (server) => void server.middlewares.use('/api/articles', handle),
    configurePreviewServer: (server) => void server.middlewares.use('/api/articles', handle),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), articlesApi()],
  build: {
    // No source maps in production: the public bundle shouldn't ship readable source
    sourcemap: false,
  },
  define: {
    // Read by StatusBar for "last deploy …"
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    // Read by AtAGlance: show "Download CV" only when public/cv.pdf exists (restart dev after adding it)
    __HAS_CV__: JSON.stringify(existsSync(new URL('./public/cv.pdf', import.meta.url))),
  },
})
