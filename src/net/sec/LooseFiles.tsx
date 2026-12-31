import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPE } from 'react'
import { Heat } from '../../components/Heat'
import { createPortal } from 'react-dom'
import { useInView } from 'framer-motion'
import { WORK } from '../../data/work'
import { useT, type L } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { icon } from '../Window'
import { useTall } from './shared'
import { Viewer, type Item } from './Viewer'

/**
 * A computer screen covered in loose files. They can be dragged around, a folder
 * gathers its own files in rows, and the bar below shuffles or tidies everything.
 */
type FolderId = 'giro' | 'hockey' | 'nexos' | 'ilus'
const FOLDERS: { id: FolderId; label: L; slugs: string[] }[] = [
  { id: 'giro', label: { en: 'Giro', es: 'Giro' }, slugs: ['cycling'] },
  { id: 'hockey', label: { en: 'Hockey', es: 'Hockey' }, slugs: ['uwh'] },
  { id: 'nexos', label: { en: 'Nexos', es: 'Nexos' }, slugs: ['nexos-design', 'nexos-illustration', 'nexi'] },
  { id: 'ilus', label: { en: 'Illustration', es: 'Ilustración' }, slugs: ['characters', 'tarot', 'trip-burger', 'leo-rutas'] },
]

/** Taken off the site: at the user's request (paro-civico) or below the level of the rest. The pictures stay in public/work. */
const OUT = new Set([
  'nexos-illustration/paro-civico', 'nexos-illustration/ritos-de-un-amor', 'nexos-illustration/ali-layout', 'nexos-illustration/valle-de-hojala', 'nexos-illustration/ciudad-reflejos-1', 'nexos-illustration/ciudad-reflejos-2', 'nexos-illustration/chontaduro',
  'characters/manuelito', 'characters/lardi', 'nexi/valentine', 'nexi/footballer', 'nexi/nexi-hearts',
  'nexos-design/feria-libro', 'nexos-design/frutos-destierro', 'nexos-design/fanzine-241', 'nexos-design/carreras-geologia',
  'leo-rutas/banner', 'leo-rutas/ruta-ciclismo', 'leo-rutas/ruta-running', 'leo-rutas/kit', 'leo-rutas/post-5', 'leo-rutas/bike-sticker', 'leo-rutas/runner-sticker', 'cycling/stickers-2', 'uwh/logo',
])

const base = (src: string) => src.split('/').pop()!.replace('.webp', '')

type File = Item & { folder: FolderId; key: string }
const ALL: File[] = FOLDERS.flatMap((f) =>
  f.slugs.flatMap((slug) => {
    const w = WORK.find((x) => x.slug === slug)
    if (!w) return []
    return w.images.filter((img) => !OUT.has(`${slug}/${base(img.src)}`)).map((img) => ({ id: `${slug}/${base(img.src)}`, key: base(img.src), folder: f.id, w, img, file: `${f.id}-${base(img.src)}.jpg`, status: 'EMIACHE' }))
  }),
)

/** Files on the desktop, in the order they are dealt (left to right, top to bottom). */
const PICK = [
  'cycling/azzurra', 'characters/detective', 'nexos-design/muralismo', 'uwh/team', 'tarot/front', 'cycling/maglia-bianca', 'nexi/newspaper', 'nexos-illustration/villancico',
  'nexos-illustration/retro-chimba-ed242', 'uwh/sara', 'characters/dreamer', 'cycling/stage-7', 'nexos-illustration/el-futuro-poster', 'characters/ice-hero', 'cycling/rossa-maglia', 'tarot/zainua',
  'uwh/jaguar-5', 'nexos-design/peliculas', 'characters/parte-frontal', 'trip-burger/flash-tattoo', 'characters/rap', 'uwh/daza', 'nexos-design/gravedad', 'cycling/stage-3',
  'tarot/marco-zainua', 'characters/peluquero', 'nexos-design/sumak-kawsay', 'characters/scientist', 'cycling/maglia-rossa', 'uwh/jaguar-1', 'trip-burger/zodiac', 'nexos-illustration/colombia-1986-a',
]
const FILES = PICK.map((id) => ALL.find((f) => f.id === id)).filter((f): f is File => !!f)

/** Two posters keep their place: one big in the middle, one small in the corner. */
const BIG = 'nexos-illustration/retro-chimba-ed242'
const SMALL = 'nexos-illustration/el-futuro-poster'

/** Pictures without a background: they lie on the desktop as cut-outs, not as cards. */
const CUT = /^(characters\/(detective|dreamer|ice-hero|rap|peluquero|scientist)|nexi\/|uwh\/jaguar)/

const COLS = 8
type Spot = { x: number; y: number; h: number; r: number }
const noise = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return s - Math.floor(s)
}
/** Centres and heights, in % of the screen. */
const scatter = (seed: number): Spot[] => {
  const order = FILES.map((_, i) => i).filter((i) => FILES[i].id !== BIG && FILES[i].id !== SMALL)
  if (seed) order.sort((a, b) => noise(a, seed) - noise(b, seed))
  const out: Spot[] = []
  order.forEach((f, i) => {
    // three columns on each side of the big poster
    const [c, r] = [i % 6, Math.floor(i / 6)]
    out[f] = { x: (c < 3 ? 14.5 + c * 9.6 : 49.6 + c * 8.9) + (noise(i, seed + 1) - 0.5) * 3.4, y: 12.5 + r * 18.6 + (noise(i, seed + 2) - 0.5) * 7, h: 18 + noise(i, seed + 3) * 6, r: (noise(i, seed + 4) - 0.5) * 11 }
  })
  out[FILES.findIndex((f) => f.id === BIG)] = { x: 55, y: 50, h: 76, r: -1.4 }
  out[FILES.findIndex((f) => f.id === SMALL)] = { x: 94.5, y: 91.5, h: 11, r: 3 }
  return out
}
/** Phones: fewer files on an upright screen, the big poster in the middle and the rest around it. */
const FEW = 19
const onPhone = (i: number) => i < FEW
const scatterTall = (seed: number): Spot[] => {
  const order = FILES.map((_, i) => i).filter((i) => FILES[i].id !== BIG && FILES[i].id !== SMALL && onPhone(i))
  if (seed) order.sort((a, b) => noise(a, seed) - noise(b, seed))
  const out: Spot[] = FILES.map(() => ({ x: 50, y: 50, h: 12, r: 0 }))
  order.forEach((f, i) => {
    // three rows above the poster, three below, three files in each
    const row = Math.floor(i / 3)
    out[f] = { x: 19 + (i % 3) * 31 + (noise(i, seed + 1) - 0.5) * 7, y: (row < 3 ? 9.5 + row * 11.5 : 67 + (row - 3) * 11.5) + (noise(i, seed + 2) - 0.5) * 3.5, h: 17 + noise(i, seed + 3) * 4.5, r: (noise(i, seed + 4) - 0.5) * 12 }
  })
  out[FILES.findIndex((f) => f.id === BIG)] = { x: 50, y: 48, h: 46, r: -2 }
  out[FILES.findIndex((f) => f.id === SMALL)] = { x: 86, y: 40, h: 11, r: 5 }
  return out
}
const rowsTall = (n: number): Spot[] => {
  const cols = n > 12 ? 4 : n > 6 ? 3 : 2
  const rows = Math.ceil(n / cols)
  const step = Math.min(92 / rows, cols === 2 ? 30 : 22)
  return Array.from({ length: n }, (_, i) => ({ x: ((i % cols) + 0.5) * (100 / cols), y: 50 + (Math.floor(i / cols) - (rows - 1) / 2) * step, h: step * 0.86, r: 0 }))
}
const inRows = (n: number, cols: number, h: number): Spot[] => {
  const rows = Math.ceil(n / cols)
  return Array.from({ length: n }, (_, i) => ({ x: 55 + ((i % cols) - (cols - 1) / 2) * (82 / cols), y: 50 + (Math.floor(i / cols) - (rows - 1) / 2) * (96 / Math.max(rows, 2)), h, r: 0 }))
}

export function LooseFiles() {
  const t = useT()
  const { sfx } = usePrefs()
  const reduced = useReducedMotion()
  const phone = useTall('(max-width: 760px) and (orientation: portrait)')
  const box = useRef<HTMLUListElement>(null)
  const dealt = useInView(box, { once: true, margin: '0px 0px -30% 0px' }) || reduced
  const [seed, setSeed] = useState(0)
  const [tidy, setTidy] = useState(false)
  const [folder, setFolder] = useState<FolderId | null>(null)
  const [moved, setMoved] = useState<Record<string, { x: number; y: number }>>({})
  const [top, setTop] = useState<string[]>([])
  const [view, setView] = useState<{ list: Item[]; at: number } | null>(null)
  const drag = useRef<{ id: string; px: number; py: number; x: number; y: number; far: boolean } | null>(null)
  const wasDrag = useRef(false)
  const rest = useRef({ x: 0, y: 0, timer: 0 })
  const [picked, setPicked] = useState<string | null>(null) // under a finger

  const spots = useMemo(() => {
    if (phone) {
      const list = folder ? FILES.filter((f) => f.folder === folder) : FILES.filter((_, i) => onPhone(i) || FILES[i].id === SMALL)
      if (!folder && !tidy) return scatterTall(seed)
      const rows = rowsTall(list.length)
      return FILES.map((f) => rows[list.indexOf(f)] ?? { x: 50, y: 50, h: 10, r: 0 })
    }
    const free = tidy ? inRows(FILES.length, COLS, 19) : scatter(seed)
    if (!folder) return free
    const mine = FILES.filter((f) => f.folder === folder)
    const cols = Math.min(5, Math.ceil(mine.length / 2))
    const rows = inRows(mine.length, cols, Math.min(36, 84 / Math.ceil(mine.length / cols)))
    let k = 0
    return FILES.map((f, i) => (f.folder === folder ? rows[k++] : free[i]))
  }, [seed, tidy, folder, phone])

  const reset = () => setMoved({})
  const open = (f: File) => {
    const list = ALL.filter((x) => x.folder === f.folder)
    sfx('paper')
    setView({ list, at: list.findIndex((x) => x.id === f.id) })
  }
  const close = useCallback(() => {
    sfx('paperDown')
    setView(null)
  }, [sfx])
  const move = useCallback((at: number) => {
    sfx('paper')
    setView((v) => v && { ...v, at })
  }, [sfx])

  const down = (f: File, s: Spot) => (e: RPE<HTMLButtonElement>) => {
    wasDrag.current = false
    if (e.button !== 0) return
    const el = e.currentTarget
    const { pointerId, clientX, clientY } = e
    const take = () => {
      el.setPointerCapture(pointerId)
      const at = moved[f.id] ?? s
      drag.current = { id: f.id, px: clientX, py: clientY, x: at.x, y: at.y, far: false }
      setTop((o) => [...o.filter((k) => k !== f.id), f.id])
    }
    if (e.pointerType === 'mouse') return take()
    // a finger that keeps moving is scrolling the page; one that rests on a file is picking it up
    clearTimeout(rest.current.timer)
    rest.current = { x: clientX, y: clientY, timer: window.setTimeout(() => { take(); setPicked(f.id) }, 230) }
  }
  const go = (e: RPE<HTMLButtonElement>) => {
    const d = drag.current
    if (!d && Math.hypot(e.clientX - rest.current.x, e.clientY - rest.current.y) > 9) clearTimeout(rest.current.timer)
    if (!d || !box.current) return
    const [dx, dy] = [e.clientX - d.px, e.clientY - d.py]
    if (!d.far && Math.hypot(dx, dy) < 5) return
    d.far = wasDrag.current = true
    const r = box.current.getBoundingClientRect()
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
    setMoved((m) => ({ ...m, [d.id]: { x: clamp(d.x + (dx / r.width) * 100, 3, 97), y: clamp(d.y + (dy / r.height) * 100, 5, 95) } }))
  }
  const up = () => {
    clearTimeout(rest.current.timer)
    drag.current = null
    setPicked(null)
  }
  // the page must hold still under a file that is being carried
  useEffect(() => {
    const el = box.current!
    const hold = (e: TouchEvent) => drag.current && e.cancelable && e.preventDefault()
    const menu = (e: Event) => (e as PointerEvent).pointerType !== 'mouse' && e.preventDefault()
    el.addEventListener('touchmove', hold, { passive: false })
    el.addEventListener('contextmenu', menu)
    return () => {
      clearTimeout(rest.current.timer)
      el.removeEventListener('touchmove', hold)
      el.removeEventListener('contextmenu', menu)
    }
  }, [])

  return (
    <div id="loose" className="recap">
      <header className="recap-head">
        <h3 className="sr-only">{t({ en: 'Loose files', es: 'Archivos sueltos' })}</h3>
        <Heat className="recap-title" lines={[t({ en: 'LOOSE FILES', es: 'ARCHIVOS SUELTOS' })]} ink={[0.95, 0.09, 0.05]} melt={0.05} from={0} />
      </header>
      <div className="mon">
        <div className={'mon-screen' + (folder ? ' focus' : '')}>
          <Heat light={-0.3} className="mon-heat" />
          <ul className="mon-folders">
            {FOLDERS.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  aria-pressed={folder === f.id}
                  onClick={() => {
                    sfx('folder')
                    reset()
                    setFolder(folder === f.id ? null : f.id)
                  }}
                >
                  <img src={icon('carpeta')} alt="" />
                  <span>{t(f.label)}</span>
                </button>
              </li>
            ))}
          </ul>
          <ul className={'mon-files' + (dealt ? ' dealt' : '')} ref={box}>
            {FILES.map((f, i) => {
              const s = { ...spots[i], ...moved[f.id] }
              const off = folder ? f.folder !== folder : phone && !onPhone(i) && f.id !== SMALL
              const style = { '--x': dealt ? s.x : 50, '--y': dealt ? s.y : 50, '--h': s.h, '--r': `${dealt ? s.r : 0}deg`, '--i': i, zIndex: folder && !off ? 60 : top.indexOf(f.id) + 1 } as CSSProperties
              return (
                <li key={f.id} className={'mon-file' + (CUT.test(f.id) ? ' cut' : '') + (f.id === BIG ? ' big' : '') + (off ? ' off' : '') + (moved[f.id] ? ' held' : '') + (picked === f.id ? ' picked' : '')} style={style}>
                  <button
                    type="button"
                    disabled={off}
                    aria-label={`${t({ en: 'Open', es: 'Abrir' })} ${f.file}`}
                    onPointerDown={down(f, spots[i])}
                    onPointerMove={go}
                    onPointerUp={up}
                    onPointerCancel={up}
                    onClick={() => !wasDrag.current && open(f)}
                  >
                    <img src={f.img.thumb} width={f.img.w} height={f.img.h} alt="" draggable={false} loading="lazy" />
                    <span>{f.file}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="mon-bar">
          <button
            type="button"
            onClick={() => {
              sfx('shuffle')
              reset()
              setFolder(null)
              setTidy(false)
              setSeed((v) => v + 1)
            }}
          >
            {t({ en: 'Shuffle', es: 'Desordenar' })}
          </button>
          <img src="/brand/symbol.svg" alt="" />
          <button
            type="button"
            aria-pressed={tidy}
            onClick={() => {
              sfx('tidy')
              reset()
              setFolder(null)
              setTidy(true)
            }}
          >
            {t({ en: 'Tidy up', es: 'Ordenar' })}
          </button>
        </div>
      </div>
      {createPortal(<Viewer list={view?.list ?? ALL} at={view ? view.at : null} onClose={close} onMove={move} />, document.body)}
    </div>
  )
}
