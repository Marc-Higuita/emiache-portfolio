import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { WORK } from '../data/work'
import { useT, type L } from '../lib/i18n'
import { usePrefs } from '../lib/prefs'
import { FILES } from './copy'
import { icon } from './Window'

/**
 * The hero's "head full of files": every project floats around the character like
 * icons on a desktop, with a dock of pixel apps underneath. Replaces the ambient windows.
 */
type CloudItem = { id: string; label: string; thumb: string; href: string; open?: string; tile?: string }

/** Project files: a real capture where there is one, otherwise a pixel icon on the project's colour. */
const FILE_ART: Record<string, { thumb: string; tile?: string }> = {
  comuni: { thumb: '/comuni/cards/actuar-01.webp' },
  'barro-ancestral': { thumb: '/barro/unity-media.webp' },
  abraxas: { thumb: icon('foto'), tile: '#efe7d8' },
  pelotonsync: { thumb: icon('zapatilla'), tile: '#ccff00' },
}

const ITEMS: CloudItem[] = [
  ...FILES.map((f) => ({ id: f.slug, label: f.file, href: `/play/${f.slug}`, ...(FILE_ART[f.slug] ?? { thumb: icon('carpeta') }) })),
  ...WORK.map((w) => ({
    id: w.slug,
    label: w.title,
    thumb: w.video?.poster ?? w.images[0]?.thumb ?? '',
    href: '#world',
    open: w.slug,
  })),
].filter((x) => x.thumb)

/**
 * Deterministic spots around the character: a clear column in the middle (the body),
 * a narrow lane between the profile card and the body, and the open right side.
 * Every other file sits behind the character for depth.
 */
function spots(n: number) {
  const out: { x: number; y: number; d: number; back: boolean }[] = []
  const h = (i: number, k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1
  for (let i = 0; i < n; i++) {
    const lane = i % 5
    let x: number, y: number
    if (lane === 0) { x = 28 + h(i, 1) * 9; y = 10 + h(i, 2) * 74 } // left lane
    else if (lane === 1) { x = h(i, 4) < 0.5 ? 38 + h(i, 1) * 6 : 57 + h(i, 1) * 6; y = 8 + h(i, 2) * 16 } // beside the head
    else { x = 64 + h(i, 1) * 28; y = 8 + h(i, 2) * 76 } // right side
    out.push({ x, y, d: h(i, 3) * 5, back: i % 2 === 1 })
  }
  // relax: push apart files that would overlap (in % of the hero)
  for (let k = 0; k < 40; k++)
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const a = out[i], b = out[j]
        const dx = (b.x - a.x) / 7, dy = (b.y - a.y) / 11
        const d = Math.hypot(dx, dy)
        if (d < 1 && d > 0) {
          const push = (1 - d) / 2
          a.x -= (dx / d) * push * 7; a.y -= (dy / d) * push * 11
          b.x += (dx / d) * push * 7; b.y += (dy / d) * push * 11
        }
      }
  for (const o of out) { o.x = Math.min(95, Math.max(27, o.x)); o.y = Math.min(86, Math.max(11, o.y)) }
  return out
}

export function FileCloud({ host, reduced, scatter, layer }: { host: RefObject<HTMLElement | null>; reduced: boolean; scatter: number; layer: 'back' | 'front' }) {
  const t = useT()
  const { sfx } = usePrefs()
  const ref = useRef<HTMLDivElement>(null)
  const pos = useMemo(() => spots(ITEMS.length), [])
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
  return (
    <div ref={ref} className={'cloud' + (layer === 'back' ? ' behind' : '') + (scatter % 2 ? ' fallen' : '')} aria-label={layer === 'front' ? t({ en: 'My files', es: 'Mis archivos' }) : undefined}>
      {ITEMS.map((it, i) => (pos[i].back !== (layer === 'back') ? null : (
        <a
          key={it.id}
          href={it.href}
          className={'cloud-item' + (pos[i].back ? ' back' : '')}
          style={{ left: `${pos[i].x}%`, top: `${pos[i].y}%`, ['--d' as string]: `${pos[i].d}s`, ['--z' as string]: String(0.5 + ((i * 7) % 5) / 5), ['--fall' as string]: `${(i % 5) * 0.05}s` }}
          onMouseEnter={() => sfx('hover')}
          onClick={() => {
            sfx('open')
            if (it.open) window.dispatchEvent(new CustomEvent('emi:open-project', { detail: it.open }))
          }}
        >
          <img src={it.thumb} alt="" loading="lazy" draggable={false} className={it.tile ? 'tile' : ''} style={it.tile ? { background: it.tile } : undefined} />
          <span>{it.label}</span>
        </a>
      )))}
    </div>
  )
}

type DockItem = { id: string; icon: string; label: L; href?: string; on?: boolean; act?: () => void }

export function Dock({ items }: { items: (DockItem | 'sep')[] }) {
  const t = useT()
  const { sfx } = usePrefs()
  const [hover, setHover] = useState<number | null>(null)
  return (
    <nav className="dock" aria-label="Dock" onMouseLeave={() => setHover(null)}>
      {items.map((it, i) => {
        if (it === 'sep') return <span key={'s' + i} className="dock-sep" aria-hidden="true" />
        const dist = hover === null ? 9 : Math.abs(hover - i)
        const scale = dist === 0 ? 1.55 : dist === 1 ? 1.25 : dist === 2 ? 1.08 : 1
        const body = (
          <>
            <img src={icon(it.icon)} alt="" draggable={false} />
            <span className="dock-tip">{t(it.label)}</span>
            {it.on && <i className="dock-dot" aria-hidden="true" />}
          </>
        )
        const common = {
          className: 'dock-item' + (it.on ? ' on' : ''),
          style: { ['--s' as string]: String(scale) },
          onMouseEnter: () => {
            setHover(i)
            sfx('hover')
          },
          'aria-label': t(it.label),
        }
        return it.href ? (
          <a key={it.id} href={it.href} {...common} onClick={() => sfx('open')}>
            {body}
          </a>
        ) : (
          <button key={it.id} type="button" aria-pressed={it.on} {...common} onClick={() => it.act?.()}>
            {body}
          </button>
        )
      })}
    </nav>
  )
}

/* ───────── the computer behind the character: a desktop window full of apps ───────── */
type App = { id: string; icon: string; label: string; href: string }
const APPS_L: App[] = [
  { id: 'ps', icon: 'app-retro-photoshop', label: 'Photoshop', href: '#inventory' },
  { id: 'ai', icon: 'app-retro-illustrator', label: 'Illustrator', href: '#inventory' },
  { id: 'ae', icon: 'app-retro-after-effects', label: 'After Effects', href: '#inventory' },
  { id: 'pr', icon: 'app-retro-premiere', label: 'Premiere', href: '#inventory' },
  { id: 'fg', icon: 'app-retro-figma', label: 'Figma', href: '#inventory' },
  { id: 'bl', icon: 'app-retro-blender', label: 'Blender', href: '#inventory' },
  { id: 'ma', icon: 'app-retro-maya', label: 'Maya', href: '#inventory' },
  { id: 'un', icon: 'app-retro-unity', label: 'Unity', href: '#inventory' },
  { id: 'td', icon: 'app-retro-touchdesigner', label: 'TouchDesigner', href: '#inventory' },
  { id: 'co', icon: 'app-retro-code', label: 'VS Code', href: '#inventory' },
]
const APPS_R: (App & { name?: L })[] = [
  { id: 'world', icon: 'foto', label: 'World.exe', name: { en: 'World.exe', es: 'Mundo.exe' }, href: '#world' },
  { id: 'stick', icon: 'botella', label: 'Stickers', href: '#stickers' },
  { id: 'files', icon: 'carpeta', label: 'Creative Files', name: { en: 'Creative Files', es: 'Archivos creativos' }, href: '#files' },
  { id: 'ward', icon: 'camiseta', label: 'Wardrobe', name: { en: 'Wardrobe', es: 'Clóset' }, href: '#wardrobe' },
  { id: 'msg', icon: 'chat', label: 'Messenger', href: '#message' },
  { id: 'mail', icon: 'mail', label: 'Mail', name: { en: 'Mail', es: 'Correo' }, href: '#message' },
  { id: 'music', icon: 'musica', label: 'Winamp', href: '#about-me' },
  { id: 'game', icon: 'control', label: 'Games', name: { en: 'Games', es: 'Juegos' }, href: '/play/comuni' },
  { id: 'mem', icon: 'memory-card', label: 'Memory card', name: { en: 'Memory card', es: 'Memory card' }, href: '#about-me' },
  { id: 'bin', icon: 'papelera', label: 'Papelera', name: { en: 'Recycle Bin', es: 'Papelera' }, href: '#files' },
]

export function DesktopApps({ host, reduced, dim }: { host: RefObject<HTMLElement | null>; reduced: boolean; dim?: boolean }) {
  const t = useT()
  const { sfx } = usePrefs()
  const ref = useRef<HTMLDivElement>(null)
  const [sel, setSel] = useState<string | null>(null)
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
  const tile = (a: App & { name?: L }, i: number) => (
    <a
      key={a.id}
      href={a.href}
      className={'deskapp' + (sel === a.id ? ' sel' : '')}
      style={{ ['--i' as string]: i }}
      onMouseEnter={() => sfx('hover')}
      onFocus={() => setSel(a.id)}
      onClick={() => {
        setSel(a.id)
        sfx('open')
      }}
    >
      <img src={icon(a.icon)} alt="" draggable={false} />
      <span>{a.name ? t(a.name) : a.label}</span>
    </a>
  )
  return (
    <div ref={ref} className={'desk' + (dim ? ' dim' : '')}>
      <div className="desk-win">
        <p className="desk-title" aria-hidden="true">
          <img src={icon('pez')} alt="" /> <b>EMIACHE OS</b> <span className="mono">{t({ en: 'C:\\EMIACHE\\Desktop', es: 'C:\\EMIACHE\\Escritorio' })}</span>
          <i className="desk-btns"><u /><u /><u /></i>
        </p>
        <nav className="desk-body" aria-label={t({ en: 'Desktop', es: 'Escritorio' })}>
          <div className="desk-col">{APPS_L.map(tile)}</div>
          <div className="desk-col right">{APPS_R.map((a, i) => tile(a, i + APPS_L.length))}</div>
        </nav>
        <p className="desk-task mono" aria-hidden="true">
          <span className="desk-start">&gt;&lt;(((°&gt; {t({ en: 'start', es: 'inicio' })}</span>
          <span>{APPS_L.length + APPS_R.length} {t({ en: 'apps', es: 'apps' })}</span>
        </p>
      </div>
    </div>
  )
}
