import { greetings, seasonAt } from '../data/seasons'
import type { SeasonId } from '../data/seasons'

/** Today's season, or the ?season= preview. Read once per page load, so it survives in-site navigation. */
export const season: SeasonId | null = (() => {
  const preview = new URLSearchParams(window.location.search).get('season')
  if (preview === 'none') return null
  if (preview && Object.hasOwn(greetings, preview)) return preview as SeasonId
  return seasonAt(new Date())
})()
