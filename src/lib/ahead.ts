/**
 * Brings the 3D models of the home page one after the other while the visitor is still on the first
 * screens, so none of them is waited for. On a metered or very slow line each one waits for its section.
 */
const QUEUE: [string[], () => Promise<unknown>][] = [
  [['/models/slim/MacSession.glb'], () => import('../three/ChairScene')],
  [['/models/slim/Perchero.glb', '/models/slim/Pasarela.glb'], () => import('../three/WardrobeScene')],
  [['/models/slim/emiache.glb'], () => import('../three/DanceScene')],
]
let on = false
export async function ahead() {
  if (on) return
  on = true
  const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (net?.saveData || /2g/.test(net?.effectiveType ?? '')) return
  for (const [files, scene] of QUEUE) {
    try {
      for (const f of files) await (await fetch(f, { priority: 'low' } as RequestInit)).arrayBuffer()
      await scene()
    } catch {
      return // the section asks for it again when it comes
    }
  }
}
