import { existsSync } from 'node:fs'
import type { ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import { defineConfig, runnerImport } from 'vite'
import type { Connect, Plugin } from 'vite'
import { projects } from './src/data/projects.ts'
import { profile } from './src/data/profile.ts'
import { contactPage } from './src/data/contact.ts'

/** Public address of the site; used in sitemap.xml and llms.txt (robots.txt in public/ points to it too) */
const SITE_URL = 'https://lochana-portfolio.vercel.app'
/** Indexable pages; each project's case study is added from src/data/projects.ts */
const PAGES = ['/', '/about', '/projects', '/experience', '/contact']

/** llms.txt (llmstxt.org): a short Markdown guide to the site for AI tools, built from the site's own data */
const NAMES: Record<string, string> = { 'GET /github': 'GitHub', 'GET /linkedin': 'LinkedIn' }

function llmsTxt(): string {
  const link = (label: string, path: string, note: string) => `- [${label}](${SITE_URL}${path}): ${note}`
  return [
    `# ${profile.name}`,
    '',
    `> Portfolio of ${profile.name}, a software engineer in Sri Lanka (Trainee – Software Engineer). ${profile.headline}`,
    '',
    '## Pages',
    '',
    link('About', '/about', 'background, education and skills'),
    link('Projects', '/projects', 'selected projects with case studies'),
    link('Experience', '/experience', 'work history and education'),
    link('Contact', '/contact', 'contact form, email, GitHub and LinkedIn'),
    '',
    '## Projects',
    '',
    ...projects.map((p) => link(p.title, `/projects/${p.slug}`, p.summary)),
    '',
    '## Elsewhere',
    '',
    ...contactPage.endpoints.filter((e) => e.href.startsWith('https://')).map((e) => `- [${NAMES[e.route] ?? e.route}](${e.href})`),
    '',
  ].join('\n')
}

/** Writes sitemap.xml and llms.txt into the build, so crawlers find every page, including new case studies */
function sitemap(): Plugin {
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      const urls = [...PAGES, ...projects.map((p) => `/projects/${p.slug}`)]
      const body = urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
      })
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llmsTxt() })
    },
  }
}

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
  plugins: [react(), articlesApi(), sitemap()],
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
