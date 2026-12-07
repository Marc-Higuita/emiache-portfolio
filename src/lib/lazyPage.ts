import { lazy, type ComponentType } from 'react'

/**
 * lazy() that survives a new deploy: if an old tab asks for a page chunk that no longer exists,
 * reload once (to get the new build) instead of leaving a blank page.
 */
export function lazyPage<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(() =>
    load().catch((err) => {
      const key = 'emiache-chunk-reload'
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1')
        location.reload()
        return new Promise<{ default: T }>(() => {})
      }
      throw err
    }),
  )
}

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (e) => {
    e.preventDefault()
    if (!sessionStorage.getItem('emiache-chunk-reload')) {
      sessionStorage.setItem('emiache-chunk-reload', '1')
      location.reload()
    }
  })
  // a page that loaded fine clears the guard, so the next deploy can recover again
  window.addEventListener('load', () => setTimeout(() => sessionStorage.removeItem('emiache-chunk-reload'), 8000))
}
