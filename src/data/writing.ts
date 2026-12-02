/**
 * "Recent writing" at the bottom of the About page (see RecentWriting.tsx): my latest Medium posts.
 * They come from /api/articles (api/articles.ts reads the Medium RSS feed on the server).
 * The old /writing route redirects to /about#writing.
 */

/** Same shape as the API response; keep in sync with api/articles.ts */
export type Article = {
  title: string
  /** Medium URL without tracking params */
  link: string
  /** ISO 8601, e.g. '2025-06-21T09:14:00.000Z' */
  pubDate: string
  tags: string[]
  /** Plain text, about 160 characters */
  excerpt: string
  /** https image URL, or null */
  thumbnail: string | null
  readingMinutes: number
}

export const recentWriting = {
  /** Also the anchor: /about#writing */
  id: 'writing',
  heading: 'Recent writing',
  endpoint: '/api/articles',
  /** How many of the latest posts to show */
  count: 3,
  all: { label: 'All articles', href: 'https://medium.com/@LochanaThilakarathne' as `https://${string}` },
}
