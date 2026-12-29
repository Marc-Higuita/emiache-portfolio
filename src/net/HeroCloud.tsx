import { useEffect, useRef, type RefObject } from 'react'
import { useT, type L } from '../lib/i18n'
import { icon } from './Window'

/* ───────── the computer behind the character: a desktop window full of apps ───────── */
type App = { id: string; icon: string; label: string }
const APPS: (App & { name?: L })[] = [
  { id: 'world', icon: 'foto', label: 'World.exe', name: { en: 'World.exe', es: 'Mundo.exe' } },
  { id: 'stick', icon: 'botella', label: 'Stickers' },
  { id: 'ward', icon: 'camiseta', label: 'Wardrobe', name: { en: 'Wardrobe', es: 'Clóset' } },
  { id: 'msg', icon: 'chat', label: 'Messenger' },
  { id: 'mail', icon: 'mail', label: 'Mail', name: { en: 'Mail', es: 'Correo' } },
  { id: 'music', icon: 'musica', label: 'Music', name: { en: 'Music', es: 'Música' } },
  { id: 'game', icon: 'control', label: 'Games', name: { en: 'Games', es: 'Juegos' } },
  { id: 'mem', icon: 'memory-card', label: 'Memory card', name: { en: 'Memory card', es: 'Memory card' } },
  { id: 'bin', icon: 'papelera', label: 'Papelera', name: { en: 'Recycle Bin', es: 'Papelera' } },
]

/** Kit icons scattered over the desktop behind the character: decoration only, nothing to press. */
const SPOTS: [number, number][] = [
  [29, 12], [34, 26], [29, 40], [34, 54], [29, 68], [34, 82], [67, 14], [77, 10], [87, 14], [96, 10], [67, 31], [75, 30], [83, 30], [92, 30], [66, 46], [77, 50], [87, 46], [96, 50], [68, 64], [75, 67], [83, 65], [92, 67], [66, 85], [76, 83],
]
const EXTRA: (App & { name?: L })[] = [
  { id: 'cam', icon: 'camara', label: 'Camera', name: { en: 'Camera', es: 'Cámara' } },
  { id: 'heart', icon: 'corazon', label: 'Likes' },
]
export function DesktopApps({ host, reduced, dim }: { host: RefObject<HTMLElement | null>; reduced: boolean; dim?: boolean }) {
  const t = useT()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current
    if (!el || reduced) return
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      ref.current?.style.setProperty('--px', String((e.clientX - r.left) / r.width - 0.5))
      ref.current?.style.setProperty('--py', String((e.clientY - r.top) / r.height - 0.5))
    }
    el.addEventListener('pointermove', move)
    return () => el.removeEventListener('pointermove', move)
  }, [host, reduced])
  const all: (App & { name?: L })[] = [...APPS, ...EXTRA]
  return (
    <div ref={ref} className={'desk2' + (dim ? ' dim' : '')} aria-hidden="true">
      {all.slice(0, SPOTS.length).map((a, i) => (
        <span
          key={a.id}
          className="deskicon"
          style={{ left: SPOTS[i][0] + '%', top: SPOTS[i][1] + '%', ['--i' as string]: i, ['--d' as string]: (i % 3) + 1 }}
        >
          <img src={icon(a.icon)} alt="" draggable={false} />
          <span>{a.name ? t(a.name) : a.label}</span>
        </span>
      ))}
    </div>
  )
}
