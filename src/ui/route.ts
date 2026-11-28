// Hash routes: they work on GitHub Pages without server rewrites and keep the
// browser's back button meaningful.

import { useSyncExternalStore } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'levels' }
  | { name: 'level'; id: string }
  /** `example`: start from a command reference example. */
  | { name: 'sandbox'; example?: string }
  | { name: 'reference' }
  | { name: 'project' }

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '')
  if (path === 'nivoi') return { name: 'levels' }
  if (path === 'komande') return { name: 'reference' }
  if (path === 'projekat') return { name: 'project' }
  // #/dev was the Phase 3 playground; it is the sandbox now.
  if (path === 'peskovnik' || path === 'dev') return { name: 'sandbox' }
  const example = /^peskovnik\/([\w-]+)$/.exec(path)
  if (example) return { name: 'sandbox', example: example[1] }
  const level = /^nivo\/([\w-]+)$/.exec(path)
  if (level) return { name: 'level', id: level[1] }
  return { name: 'home' }
}

export function href(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/'
    case 'levels':
      return '#/nivoi'
    case 'level':
      return `#/nivo/${route.id}`
    case 'sandbox':
      return route.example ? `#/peskovnik/${route.example}` : '#/peskovnik'
    case 'reference':
      return '#/komande'
    case 'project':
      return '#/projekat'
  }
}

export function navigate(route: Route): void {
  window.location.hash = href(route)
}

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return parseRoute(hash)
}
