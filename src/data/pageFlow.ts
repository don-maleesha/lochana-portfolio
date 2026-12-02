/**
 * Reading order for the previous/next node cards at the bottom of About, Projects and
 * Experience (see PageFlowNav.tsx). Each page links to its neighbours in this list.
 *
 * label    Card title and the accessible name: "Previous: <label>" / "Next: <label>".
 * caption  Muted endpoint under the label (decorative, hidden from screen readers).
 */
import type { SitePath } from './profile'

export type FlowStop = { label: string; caption: string; to: SitePath }

export const pageFlow: FlowStop[] = [
  { label: 'Home', caption: 'GET /', to: '/' },
  { label: 'About', caption: 'GET /about', to: '/about' },
  { label: 'Projects', caption: 'GET /projects', to: '/projects' },
  { label: 'Experience', caption: 'GET /experience', to: '/experience' },
  { label: 'Contact', caption: 'POST /contact', to: '/contact' },
]

/** The stops before and after `current` (either may be missing at the ends of the list). */
export function flowAround(current: SitePath) {
  const i = pageFlow.findIndex((s) => s.to === current)
  return { prev: pageFlow[i - 1], next: pageFlow[i + 1] }
}
