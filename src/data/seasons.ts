/**
 * Seasonal background effects: which one shows, when, and the greeting in the footer.
 * Dates are calendar days in Sri Lanka (Asia/Colombo), both ends included, as 'MM-DD'.
 *
 * Christmas and the two New Years are the same every year. Vesak and the Kandy Esala Perahera follow
 * the moon, so they need a line per year in POYA below. A year with no line simply shows neither.
 *
 * Preview any season on any day by adding ?season=<id> to the URL, e.g. /?season=vesak
 * (?season=none hides them). The preview lasts until the page is reloaded without it.
 */

export type SeasonId = 'christmas' | 'new-year' | 'avurudu' | 'vesak' | 'perahera'

export const greetings: Record<SeasonId, string> = {
  christmas: 'Merry Christmas',
  'new-year': 'Happy New Year',
  avurudu: 'Happy Sinhala and Tamil New Year',
  vesak: 'Happy Vesak',
  perahera: 'Kandy Esala Perahera season',
}

/** Same dates every year */
const FIXED: { id: SeasonId; from: string; to: string }[] = [
  { id: 'new-year', from: '01-01', to: '01-04' },
  { id: 'avurudu', from: '04-10', to: '04-16' },
  { id: 'christmas', from: '12-10', to: '12-27' },
  { id: 'new-year', from: '12-31', to: '12-31' },
]

/**
 * Poya days per year. Add a line when the next year's holidays are gazetted.
 * vesak   Vesak Full Moon Poya
 * nikini  Nikini Full Moon Poya: the night of the final Randoli Perahera
 */
const POYA: Record<number, { vesak: string; nikini: string }> = {
  2027: { vesak: '05-20', nikini: '08-16' },
  2028: { vesak: '05-08', nikini: '08-05' }, // Estimated from the full moon; check against the gazette
}

/** Days before and after the Poya. The Perahera runs from the first Kumbal to the Day Perahera. */
const VESAK_DAYS = { before: 3, after: 3 }
const PERAHERA_DAYS = { before: 9, after: 1 }

const DAY_MS = 86_400_000

/** The season on a given moment, or null */
export function seasonAt(now: Date): SeasonId | null {
  // en-CA formats as YYYY-MM-DD
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
  const monthDay = today.slice(5)
  const fixed = FIXED.find((s) => monthDay >= s.from && monthDay <= s.to)
  if (fixed) return fixed.id

  const year = today.slice(0, 4)
  const poya = POYA[Number(year)]
  if (!poya) return null
  const daysFrom = (md: string) => Math.round((Date.parse(today) - Date.parse(`${year}-${md}`)) / DAY_MS)
  const within = (md: string, w: { before: number; after: number }) => daysFrom(md) >= -w.before && daysFrom(md) <= w.after
  if (within(poya.vesak, VESAK_DAYS)) return 'vesak'
  if (within(poya.nikini, PERAHERA_DAYS)) return 'perahera'
  return null
}
