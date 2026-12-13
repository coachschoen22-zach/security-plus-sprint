export const ROUTES = ['dashboard', 'plan', 'diagnostic', 'guides', 'reference', 'flashcards', 'quiz', 'mock', 'pbq'] as const

export type RouteId = (typeof ROUTES)[number]

export interface LocationState {
  route: RouteId
  params: URLSearchParams
}

export function parseHash(hash: string): LocationState {
  const raw = hash.replace(/^#/, '')
  const [pathPart, query] = raw.split('?')
  const path = (pathPart ?? '').replace(/^\/+/, '')
  const route = (ROUTES as readonly string[]).includes(path) ? (path as RouteId) : 'dashboard'
  return { route, params: new URLSearchParams(query ?? '') }
}

export function go(hash: string): void {
  const next = hash.startsWith('#') ? hash : `#/${hash}`
  if (window.location.hash === next) {
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    return
  }
  window.location.hash = next
}
