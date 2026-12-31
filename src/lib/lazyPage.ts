import { lazy, type ComponentType } from 'react'
import { again } from './again'

const KEY = 'emiache-chunk-reload'

/** Whether the site was published again since this tab was opened, so its old files are gone. */
async function replaced() {
  const mine = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.getAttribute('src')
  const html = await (await fetch('/index.html', { cache: 'no-store' })).text()
  return !!mine && !html.includes(mine)
}

/**
 * lazy() that survives a bad connection and a new deploy: a request that failed is made again, and a tab
 * whose files no longer exist reloads once to get the new build instead of leaving a hole.
 */
export function lazyPage<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(() =>
    load().catch(async (err) => {
      if (!(await replaced().catch(() => false))) {
        const late = await again(load).catch(() => null)
        if (late) return late
      }
      if (!sessionStorage.getItem(KEY)) {
        sessionStorage.setItem(KEY, '1')
        location.reload()
        return new Promise<{ default: T }>(() => {})
      }
      throw err
    }),
  )
}

// a page that loaded fine clears the guard, so the next deploy can recover again
if (typeof window !== 'undefined') window.addEventListener('load', () => setTimeout(() => sessionStorage.removeItem(KEY), 8000))
