import { Link } from 'react-router-dom'
import { flowAround } from '../data/pageFlow'
import type { FlowStop } from '../data/pageFlow'
import type { SitePath } from '../data/profile'

/**
 * Previous/next node cards at the bottom of a page, styled like the service nodes on the home
 * system map, at opposite ends of a footer row. Order comes from data/pageFlow.ts; at either end
 * of the order only the card that exists is shown, on its own side.
 */
export default function PageFlowNav({ current }: { current: SitePath }) {
  const { prev, next } = flowAround(current)
  return (
    <nav className="flow-nav" aria-label="Page navigation">
      {prev && <FlowCard stop={prev} dir="prev" />}
      {next && <FlowCard stop={next} dir="next" />}
    </nav>
  )
}

function FlowCard({ stop, dir }: { stop: FlowStop; dir: 'prev' | 'next' }) {
  const isNext = dir === 'next'
  return (
    <Link className={`flow-card ${dir}`} to={stop.to} aria-label={`${isNext ? 'Next' : 'Previous'}: ${stop.label}`}>
      <span className="flow-card-label">
        {!isNext && (
          <span className="flow-arrow" aria-hidden="true">
            ←
          </span>
        )}
        {stop.label}
        {isNext && (
          <span className="flow-arrow" aria-hidden="true">
            →
          </span>
        )}
      </span>
      <span className="flow-card-caption" aria-hidden="true">
        {stop.caption}
      </span>
    </Link>
  )
}
