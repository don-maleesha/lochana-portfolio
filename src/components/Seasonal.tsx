import { lazy, Suspense } from 'react'
import { greetings } from '../data/seasons'
import { season } from '../seasonal/season'

// Loaded only while a season is on, so the rest of the year ships no drawing code
const SeasonalCanvas = lazy(() => import('../seasonal/SeasonalCanvas'))

/** The background effect. Rendered once in App, so it keeps running across page changes. */
export function SeasonalBackground() {
  if (!season) return null
  return (
    <Suspense fallback={null}>
      <SeasonalCanvas season={season} />
    </Suspense>
  )
}

/** Footer greeting; nothing outside a season. */
export function SeasonalGreeting() {
  return season && <p>{greetings[season]}</p>
}
