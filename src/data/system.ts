export type Service = {
  id: string
  label: string
  path: string
  method: 'GET' | 'POST'
  store: { label: string; sub: string }
}

/** Main services on the landing map, top to bottom. Add a node by adding one object here. */
export const services: Service[] = [
  { id: 'projects', label: 'Projects', path: '/projects', method: 'GET', store: { label: 'GitHub API', sub: 'repos · activity' } },
  { id: 'experience', label: 'Experience', path: '/experience', method: 'GET', store: { label: 'work-history', sub: 'roles · timeline' } },
  { id: 'about', label: 'About', path: '/about', method: 'GET', store: { label: 'profile.json', sub: 'medium rss' } },
  { id: 'contact', label: 'Contact', path: '/contact', method: 'POST', store: { label: 'Web3Forms', sub: '→ Gmail' } },
]
