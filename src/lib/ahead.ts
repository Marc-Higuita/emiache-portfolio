import { calm } from './ticker'

/**
 * Brings the 3D models of the home page one after the other while the visitor is still on the first
 * screens, so none of them is waited for. On a metered or very slow line each one waits for its section.
 */
const QUEUE: [string[], () => Promise<unknown>][] = [
  [['/models/slim/MacSession.glb'], () => import('../three/ChairScene')],
  [['/models/slim/Perchero.glb', '/models/slim/Pasarela.glb'], () => import('../three/WardrobeScene')],
  [['/models/slim/emiache.glb'], () => import('../three/DanceScene')],
]

/** The pictures further down, in the order they will be met, three at a time. */
async function pictures() {
  const list = [...document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')]
  const next = async () => {
    for (let img = list.shift(); img; img = list.shift()) {
      const it = img
      if (it.complete && it.naturalWidth) continue
      const done = new Promise((r) => {
        it.addEventListener('load', r, { once: true })
        it.addEventListener('error', r, { once: true })
        setTimeout(r, 12000)
      })
      it.loading = 'eager'
      await done
    }
  }
  await Promise.all([next(), next(), next()])
}

let on = false
export async function ahead() {
  if (on) return
  on = true
  const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (net?.saveData || /2g/.test(net?.effectiveType ?? '')) return
  void pictures()
  for (const [files, scene] of QUEUE) {
    try {
      for (const f of files) await (await fetch(f, { priority: 'low' } as RequestInit)).arrayBuffer()
      await scene()
    } catch {
      return // the section asks for it again when it comes
    }
  }
  // everything is here: build the scenes one by one, never under a moving finger
  for (const slot of document.querySelectorAll('.scene-slot')) {
    do await new Promise((r) => setTimeout(r, 900))
    while (!calm())
    slot.dispatchEvent(new Event('build'))
  }
}
