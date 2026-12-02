/**
 * GET /api/articles: my latest Medium posts as small, plain-text JSON.
 *
 * Runs as a Vercel Node function using the Web-standard handler signature (Request → Response),
 * so it needs no @vercel/node package. The browser only ever talks to this same-origin endpoint,
 * which keeps the CSP at connect-src 'self'. No feed HTML is sent to the client: excerpts are
 * converted to plain text here.
 *
 * Local dev: vite.config.ts serves this same module at /api/articles for `npm run dev` and
 * `npm run preview`, so `vercel dev` isn't needed.
 *
 * Keep the Article shape in sync with src/data/writing.ts.
 */
import { XMLParser } from 'fast-xml-parser'

export type Article = {
  title: string
  link: string
  /** ISO 8601 */
  pubDate: string
  tags: string[]
  excerpt: string
  /** https image URL from the post, or null */
  thumbnail: string | null
  readingMinutes: number
}

const FEED_URL = 'https://medium.com/feed/@LochanaThilakarathne'
const TIMEOUT_MS = 8000
const EXCERPT_CHARS = 160
const WORDS_PER_MINUTE = 200
const CACHE = 'public, s-maxage=21600, stale-while-revalidate=86400'

type FeedItem = {
  title?: unknown
  link?: unknown
  pubDate?: unknown
  category?: unknown[]
  'content:encoded'?: unknown
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', bull: '•', middot: '·', copy: '©', reg: '®', trade: '™',
}

/** Decodes HTML entities (named, decimal and hex) into plain characters. */
function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10)
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? m
  })
}

/** Marks the end of a heading while converting (a private-use character that never appears in posts) */
const HEADING_END = '\uE000'

/** Tags that separate words; any other tag (strong, em, a, code…) is removed without adding a space. */
const BLOCK_TAG = /<\/?(p|div|h[1-6]|li|ul|ol|br|hr|figure|blockquote|pre|tr|td|th|table|section)\b[^>]*>/gi

/** HTML → plain text: drops scripts, styles and figure captions, strips every tag, decodes entities. */
function toPlainText(html: string): string {
  const text = html
    .replace(/<(script|style|figcaption)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/h[1-6]>/gi, HEADING_END)
    .replace(BLOCK_TAG, ' ')
    .replace(/<[^>]*>/g, '')
  return decodeEntities(text)
    .replace(/\s+/g, ' ')
    // A heading followed by body text reads as one sentence; end unpunctuated headings with a full stop
    .replace(new RegExp(`([^\\s.!?:…])\\s*${HEADING_END}`, 'g'), '$1.')
    .replaceAll(HEADING_END, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** About `max` characters, cut at a word boundary, with an ellipsis when shortened. */
function excerptOf(text: string, max = EXCERPT_CHARS): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max + 1)
  const atWord = cut.slice(0, Math.max(cut.lastIndexOf(' '), Math.floor(max * 0.6)))
  return atWord.replace(/[\s,;:.!?—–-]+$/, '') + '…'
}

/** The first <img> src, only if it's https. */
function firstHttpsImage(html: string): string | null {
  const src = /<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']/i.exec(html)?.[1]
  if (!src) return null
  try {
    const url = new URL(decodeEntities(src))
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

/** Removes Medium's tracking query (?source=…) and any fragment. */
function cleanLink(link: string): string | null {
  try {
    const url = new URL(link)
    if (url.protocol !== 'https:') return null
    return `${url.origin}${url.pathname}`
  } catch {
    return null
  }
}

const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '')

/** Parses the RSS XML into articles, newest first. Items without a valid link or date are skipped. */
export function parseFeed(xml: string): Article[] {
  const parser = new XMLParser({
    ignoreAttributes: true,
    // Decodes XML entities in plain fields; CDATA bodies arrive raw and are decoded after tags are stripped
    processEntities: true,
    isArray: (name) => name === 'item' || name === 'category',
  })
  const doc = parser.parse(xml) as { rss?: { channel?: { item?: FeedItem[] } } }
  const items = doc.rss?.channel?.item ?? []

  const articles: Article[] = []
  for (const item of items) {
    const link = cleanLink(str(item.link))
    const date = new Date(str(item.pubDate))
    if (!link || Number.isNaN(date.getTime())) continue
    const title = decodeEntities(str(item.title)).trim()
    const html = str(item['content:encoded'])
    let text = toPlainText(html)
    // Medium often repeats the title as the first heading of the body
    if (title && text.startsWith(title)) text = text.slice(title.length).replace(/^[\s.:!?—–-]+/, '')
    const words = text ? text.split(' ').length : 0
    articles.push({
      title,
      link,
      pubDate: date.toISOString(),
      tags: (item.category ?? []).map((c) => decodeEntities(str(c)).trim()).filter(Boolean),
      excerpt: excerptOf(text),
      thumbnail: firstHttpsImage(html),
      readingMinutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
    })
  }
  return articles.sort((a, b) => b.pubDate.localeCompare(a.pubDate))
}

/** Fetches and parses the feed. Throws on timeout, non-2xx responses or unparseable XML. */
export async function getArticles(): Promise<Article[]> {
  const res = await fetch(FEED_URL, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { Accept: 'application/rss+xml, application/xml;q=0.9', 'User-Agent': 'portfolio-feed-reader/1.0' },
  })
  if (!res.ok) throw new Error(`Feed responded ${res.status}`)
  return parseFeed(await res.text())
}

const json = (body: unknown, status: number, cache: string) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' },
  })

export async function GET(): Promise<Response> {
  try {
    return json(await getArticles(), 200, CACHE)
  } catch (err) {
    console.error('articles: feed unavailable', err)
    // Don't cache failures, so the next request retries
    return json({ error: 'The Medium feed is unavailable right now.' }, 502, 'no-store')
  }
}
