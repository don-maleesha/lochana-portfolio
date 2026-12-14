/**
 * Leaves the site owner's own browser out of the page-view numbers.
 * Open the live site once with ?count=off and this browser is never counted again;
 * ?count=on undoes it. Stored per browser and per domain, so repeat it on each device.
 */
const STORAGE_KEY = 'count-views'

/** False when this browser has opted out. Read once per page load. */
export const countViews: boolean = (() => {
  try {
    const url = new URL(window.location.href)
    const choice = url.searchParams.get('count')
    if (choice === 'off' || choice === 'on') {
      if (choice === 'off') localStorage.setItem(STORAGE_KEY, 'off')
      else localStorage.removeItem(STORAGE_KEY)
      // Drop the flag from the address, so a copied link doesn't opt someone else out
      url.searchParams.delete('count')
      window.history.replaceState(window.history.state, '', url)
      window.alert(choice === 'off' ? 'Done: visits from this browser are no longer counted.' : 'Done: visits from this browser are counted again.')
    }
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true // storage blocked: count as a normal visitor
  }
})()
