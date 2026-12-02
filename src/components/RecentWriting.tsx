import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { recentWriting as copy } from '../data/writing'
import type { Article } from '../data/writing'

/** Latest articles from /api/articles (same origin, so the CSP stays at connect-src 'self'). null = nothing to show. */
function useLatestArticles(count: number): Article[] | null {
  const [articles, setArticles] = useState<Article[] | null>(null)
  useEffect(() => {
    const ctrl = new AbortController()
    fetch(copy.endpoint, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: unknown) => {
        if (Array.isArray(data) && data.length > 0) setArticles((data as Article[]).slice(0, count))
      })
      // Failures just leave the section hidden; it's a footnote, not a feature
      .catch(() => {})
    return () => ctrl.abort()
  }, [count])
  return articles
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

/**
 * A light "Recent writing" footnote for the About page: title, date and a one-line excerpt per post,
 * each linking to Medium in a new tab, plus a link to the profile. Renders nothing while loading,
 * if the feed fails, or if there are no posts.
 */
export default function RecentWriting() {
  const articles = useLatestArticles(copy.count)
  const { hash } = useLocation()

  // /about#writing (including the old /writing redirect): scroll here once the section exists
  useEffect(() => {
    if (articles && hash === `#${copy.id}`) document.getElementById(copy.id)?.scrollIntoView()
  }, [articles, hash])

  if (!articles) return null
  return (
    <section id={copy.id} className="recent-writing" aria-labelledby="recent-writing-title">
      <h2 id="recent-writing-title" className="eyebrow">
        {copy.heading}
      </h2>
      <ul className="recent-writing-list">
        {articles.map((a) => (
          <li key={a.link}>
            <a href={a.link} target="_blank" rel="noopener noreferrer">
              {a.title}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <time dateTime={a.pubDate}>{dateFormat.format(new Date(a.pubDate))}</time>
            {a.excerpt && <p className="recent-writing-excerpt">{a.excerpt}</p>}
          </li>
        ))}
      </ul>
      <a className="recent-writing-all" href={copy.all.href} target="_blank" rel="noopener noreferrer">
        {copy.all.label}
        <span aria-hidden="true">→</span>
        <span className="sr-only"> on Medium (opens in a new tab)</span>
      </a>
    </section>
  )
}
