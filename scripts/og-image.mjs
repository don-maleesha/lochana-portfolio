// Renders scripts/og-image.html to public/og-image.png (1200×630).
// Run: node scripts/og-image.mjs   (uses playwright-core with an installed Chromium-based browser;
// set BROWSER to its path, e.g. BROWSER=/usr/bin/google-chrome)
import { chromium } from 'playwright-core'
import { fileURLToPath, pathToFileURL } from 'node:url'
const here = (p) => fileURLToPath(new URL(p, import.meta.url))
const browser = await chromium.launch({ executablePath: process.env.BROWSER })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.goto(pathToFileURL(here('./og-image.html')).href)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: here('../public/og-image.png') })
await browser.close()
console.log('wrote public/og-image.png')
