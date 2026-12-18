import { TOUCH } from '../../lib/gpu'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { lazyPage } from '../../lib/lazyPage'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useT, type L } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { DISCIPLINES, WORK, type Img, type WorkProject } from '../../data/work'
import { Glyph } from '../Glyph'
import { icon, Window } from '../Window'
import { useNear } from './shared'

const DomeGallery = lazyPage(() => import('../../vendor/DomeGallery'))
import '../../vendor/DomeGallery.css'

/** Cut-outs (stickers, characters) live in the Sticker Playground now, not in the gallery. */
export const CUTOUTS: Record<string, string[]> = {
  characters: ['detective', 'dreamer', 'empanada', 'ice-hero', 'lardi', 'rap', 'scientist'],
  nexi: ['desk', 'footballer', 'leaning', 'newspaper', 'nexi-hearts', 'profile', 'valentine'],
  uwh: ['jaguar-1', 'jaguar-2', 'jaguar-3', 'jaguar-4', 'jaguar-5'],
  'leo-rutas': ['character', 'bike-sticker', 'runner-sticker'],
  cycling: ['stickers-1', 'stickers-2'],
}
const isCutout = (w: WorkProject, img: Img) => {
  const name = img.src.split('/').pop()!.replace('.webp', '')
  return (CUTOUTS[w.folder ?? w.slug] ?? []).includes(name)
}

const STATUS = ['Recently uploaded.', 'From my creative archive.', 'Random things I made.', 'New creative file.', 'Made by EMIACHE.', 'Creative dump.']

export type Item = { id: string; w: WorkProject; img: Img; file: string; status: string; video?: string }

const ITEMS: Item[] = WORK.flatMap((w) => [
  ...(w.video
    ? [{ id: `${w.slug}/video`, w, img: { src: w.video.poster, thumb: w.video.poster, w: 1080, h: Math.round(1080 / w.video.ratio) }, file: `${w.slug}.mp4`, status: 'New creative file.', video: w.video.full ?? w.video.preview }]
    : []),
  ...w.images
    .filter((img) => !isCutout(w, img))
    .map((img, i) => {
      const file = img.src.split('/').pop()!.replace('.webp', '')
      return { id: `${w.slug}/${file}`, w, img, file: `${file}.${img.w === img.h ? 'png' : 'jpg'}`, status: STATUS[(w.slug.length + i) % STATUS.length] }
    }),
])

/** Interleave projects so the feed never shows ten pages of the same thing in a row. */
function mix(list: Item[]) {
  const by = new Map<string, Item[]>()
  list.forEach((x) => by.set(x.w.slug, [...(by.get(x.w.slug) ?? []), x]))
  const queues = [...by.values()]
  const out: Item[] = []
  while (queues.some((q) => q.length)) queues.forEach((q) => q.length && out.push(q.shift()!))
  return out
}

/* ───────── image viewer ───────── */
function Viewer({ list, at, onClose, onMove }: { list: Item[]; at: number | null; onClose: () => void; onMove: (i: number) => void }) {
  const t = useT()
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const n = list.length
  const it = at === null ? null : list[((at % n) + n) % n]
  useEffect(() => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }, [at])
  useEffect(() => {
    if (at === null) return
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') onMove(at + 1)
      else if (e.key === 'ArrowLeft') onMove(at - 1)
      else if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(4, z * 1.5))
      else if (e.key === '-') setZoom((z) => Math.max(1, z / 1.5))
    }
    addEventListener('keydown', key)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      removeEventListener('keydown', key)
      document.documentElement.style.overflow = ''
      prev?.focus()
    }
  }, [at, onClose, onMove])
  const disc = it ? DISCIPLINES.find((d) => d.id === it.w.discipline) : null
  return (
    <AnimatePresence>
      {it && at !== null && (
        <motion.div className="iv-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={it.file}
            className="iv-wrap"
            initial={{ scale: 0.92, y: 24 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0.9, 0.2, 1.05] }}
            onClick={(e) => e.stopPropagation()}
          >
            <Window
              title={`${it.file} — EMIACHE Image Viewer`}
              icon={icon('foto')}
              onClose={onClose}
              bodyClass="iv-body"
              status={[`${((at % n) + n) % n + 1} / ${n}`, `${it.img.w} x ${it.img.h}px`, `${Math.round(zoom * 100)}%`, it.status]}
            >
              <div className="iv-tools" role="toolbar" aria-label={t({ en: 'Viewer tools', es: 'Herramientas del visor' })}>
                <button type="button" className="key" onClick={() => onMove(at - 1)} aria-label={t({ en: 'Previous image', es: 'Imagen anterior' })}>
                  <Glyph name="left" size={12} /> <span>{t({ en: 'Prev', es: 'Ant.' })}</span>
                </button>
                <button type="button" className="key" onClick={() => onMove(at + 1)} aria-label={t({ en: 'Next image', es: 'Imagen siguiente' })}>
                  <span>{t({ en: 'Next', es: 'Sig.' })}</span> <Glyph name="right" size={12} />
                </button>
                <span className="iv-sep" />
                <button type="button" className="key" onClick={() => setZoom((z) => Math.max(1, z / 1.5))} disabled={zoom <= 1} aria-label={t({ en: 'Zoom out', es: 'Alejar' })}>
                  <Glyph name="minus" size={12} />
                </button>
                <button type="button" className="key" onClick={() => setZoom((z) => Math.min(4, z * 1.5))} disabled={zoom >= 4} aria-label={t({ en: 'Zoom in', es: 'Acercar' })}>
                  <Glyph name="plus" size={12} />
                </button>
                <button type="button" className="key" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }) }} disabled={zoom === 1}>
                  {t({ en: 'Fit', es: 'Ajustar' })}
                </button>
                <span className="iv-meta px">
                  {it.w.title} · {disc ? t(disc.name) : ''} · {it.w.year}
                </span>
              </div>
              <div
                className={'iv-canvas' + (zoom > 1 ? ' zoomed' : '')}
                onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
                onPointerDown={(e) => {
                  if (zoom <= 1) return
                  ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
                  drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y }
                }}
                onPointerMove={(e) => {
                  const d = drag.current
                  if (d) setPan({ x: d.px + (e.clientX - d.x) / zoom, y: d.py + (e.clientY - d.y) / zoom })
                }}
                onPointerUp={() => (drag.current = null)}
                onWheel={(e) => {
                  if (!e.ctrlKey && zoom === 1) return
                  setZoom((z) => Math.min(4, Math.max(1, z * (e.deltaY < 0 ? 1.15 : 1 / 1.15))))
                }}
              >
                {it.video ? (
                  <video key={it.id} ref={playWithSound} src={it.video} poster={it.img.src} controls autoPlay loop playsInline style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)` }} />
                ) : (
                <img
                  key={it.id}
                  src={it.img.src}
                  alt={`${it.w.title}, ${it.file}`}
                  width={it.img.w}
                  height={it.img.h}
                  draggable={false}
                  style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)` }}
                />
                )}
              </div>
              <p className="iv-cap">
                <b>{it.w.title}</b>
                {it.w.client ? ` · ${it.w.client}` : ''} — {t(it.w.summary)}
              </p>
            </Window>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const FOLDERS: { id: string; name: L }[] = [{ id: 'all', name: { en: 'All files', es: 'Todos los archivos' } }, ...DISCIPLINES]
const ALL = mix(ITEMS)
const tiles = (list: Item[]) => list.map((x) => ({ src: x.img.thumb, alt: `${x.w.title}, ${x.file}`, id: x.id }))

type Mode = 'dome' | 'feed' | 'icons'

/** The explorer (feed or file icons) that lives inside the overlay. */
function Explorer({ list, view, onOpen }: { list: Item[]; view: 'feed' | 'icons'; onOpen: (i: number) => void }) {
  const t = useT()
  const [shown, setShown] = useState(18)
  useEffect(() => setShown(18), [list])
  const visible = list.slice(0, view === 'icons' ? shown * 2 : shown)
  return (
    <div className={'wx-list ' + view}>
      {view === 'feed' ? (
        <ol className="wfeed">
          {visible.map((x, i) => (
            <li key={x.id} className="wpost">
              <p className="wpost-top">
                <img src="/os/poses/pixel/head.png" alt="" />
                <span>
                  <b>EMIACHE</b> <span className="dim">{x.status}</span>
                </span>
                <span className="mono dim">{x.w.year}</span>
              </p>
              <button type="button" className="wpost-img" onClick={() => onOpen(i)} aria-label={`${t({ en: 'Open image', es: 'Abrir imagen' })}: ${x.w.title}, ${x.file}`}>
                <img src={x.img.thumb} alt="" loading="lazy" width={x.img.w} height={x.img.h} />
                {x.video && (
                  <span className="wpost-play" aria-hidden="true">
                    <Glyph name="play" size={22} />
                  </span>
                )}
              </button>
              <p className="wpost-cap">
                <b>{x.w.title}</b> <span className="mono dim">{x.file}</span>
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="wicons">
          {visible.map((x, i) => (
            <li key={x.id}>
              <button type="button" className="wicon" onClick={() => onOpen(i)} title={`${x.w.title} · ${x.w.year}`}>
                <span className="wicon-img">
                  <img src={x.img.thumb} alt="" loading="lazy" />
                </span>
                <span className="mono">{x.file}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {visible.length < list.length && (
        <button type="button" className="gel sm ex-more" onClick={() => setShown((s) => s + 18)}>
          {t({ en: 'Load more files', es: 'Cargar más archivos' })} ({list.length - visible.length})
        </button>
      )}
    </div>
  )
}

/** Full-screen "inside the computer" layer: dome, feed or file view over the page. */
/** Tall screens: a bigger dome so the tiles fill the whole view with no empty edges. */
function usePortrait() {
  const q = '(max-aspect-ratio: 1/1)'
  const [v, set] = useState(() => typeof window !== 'undefined' && matchMedia(q).matches)
  useEffect(() => {
    const m = matchMedia(q)
    const h = () => set(m.matches)
    m.addEventListener('change', h)
    return () => m.removeEventListener('change', h)
  }, [])
  return v
}

function WorldOverlay({ mode, dir, setDir, list, onOpen, onClose, origin, reduced }: {
  mode: Mode | null
  setMode?: (m: Mode) => void
  dir: string
  setDir: (d: string) => void
  list: Item[]
  onOpen: (i: number) => void
  onClose: () => void
  origin: DOMRect | null
  reduced: boolean
}) {
  const t = useT()
  const { sfx } = usePrefs()
  const portrait = usePortrait()
  const ref = useRef<HTMLDivElement>(null)
  const count = (id: string) => (id === 'all' ? ITEMS.length : ITEMS.filter((x) => x.w.discipline === id).length)
  useEffect(() => {
    if (!mode) return
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
      prev?.focus()
    }
  }, [mode])
  const vw = typeof window === 'undefined' ? 1 : innerWidth
  const vh = typeof window === 'undefined' ? 1 : innerHeight
  const from = origin
    ? `inset(${Math.max(0, origin.top)}px ${Math.max(0, vw - origin.right)}px ${Math.max(0, vh - origin.bottom)}px ${Math.max(0, origin.left)}px round 28px)`
    : 'inset(40% 30% 40% 30% round 28px)'
  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          ref={ref}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={t({ en: 'My Creative World', es: 'Mi mundo creativo' })}
          className={'wx wx--' + mode}
          initial={reduced ? { opacity: 0 } : { clipPath: from, opacity: 1 }}
          animate={reduced ? { opacity: 1 } : { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { clipPath: from, opacity: 0.4 }}
          transition={{ duration: reduced ? 0.15 : 0.7, ease: [0.7, 0, 0.2, 1] }}
        >
          {!reduced && <div className="wx-boot mono" aria-hidden="true">C:\EMIACHE\WORLD&gt; open --all<i /></div>}
          <header className="wx-bar">
            <p className="wx-title">
              <img src={icon('carpeta')} alt="" />
              <b>My Creative World</b>
              <span className="mono dim">C:\EMIACHE\World\{dir === 'all' ? '' : dir}</span>
            </p>
            <nav className="wx-dirs" aria-label={t({ en: 'Folders', es: 'Carpetas' })}>
              {FOLDERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={'chip' + (dir === f.id ? ' on' : '')}
                  aria-pressed={dir === f.id}
                  onClick={() => {
                    setDir(f.id)
                    sfx('select')
                  }}
                >
                  {t(f.name)} <i>{count(f.id)}</i>
                </button>
              ))}
            </nav>
            <div className="wx-modes" role="group" aria-label={t({ en: 'View', es: 'Vista' })}>
              <button type="button" className="key wx-close" onClick={onClose} aria-label={t({ en: 'Close the creative world', es: 'Cerrar el mundo creativo' })}>
                <Glyph name="close" size={12} />
              </button>
            </div>
          </header>
          <div className="wx-stage">
            {mode === 'dome' ? (
              <Suspense fallback={null}>
                <DomeGallery
                  key={dir}
                  images={tiles(list)}
                  grayscale={false}
                  overlayBlurColor="#05072a"
                  imageBorderRadius="14px"
                  fit={portrait ? 2.1 : 1.05}
                  fitBasis={portrait ? 'max' : 'auto'}
                  minRadius={520}
                  segments={TOUCH ? 26 : 34}
                  dragDampening={1.4}
                  maxVerticalRotationDeg={8}
                  drift={reduced ? 0 : 2.5}
                  onOpen={(id) => onOpen(list.findIndex((x) => x.id === id))}
                />
              </Suspense>
            ) : (
              <Explorer list={list} view={mode} onOpen={onOpen} />
            )}
          </div>
          <p className="wx-hint mono" aria-hidden="true">
            {mode === 'dome' ? t({ en: 'Drag to spin. Click a file to open it. Esc to leave.', es: 'Arrastra para girar. Clic en un archivo para abrirlo. Esc para salir.' }) : `${list.length} ${t({ en: 'files', es: 'archivos' })}. Made by EMIACHE.`}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function World() {
  const t = useT()
  const portrait = usePortrait()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const sec = useRef<HTMLElement>(null)
  const near = useNear(sec, '30% 0px')
  const [mode, setMode] = useState<Mode | null>(null)
  const [origin, setOrigin] = useState<DOMRect | null>(null)
  const [dir, setDir] = useState('all')
  const [at, setAt] = useState<number | null>(null)
  const [viewList, setViewList] = useState<Item[]>(ALL)
  const list = useMemo(() => (dir === 'all' ? ALL : ALL.filter((x) => x.w.discipline === dir)), [dir])
  const enter = useCallback(
    (m: Mode) => {
      setOrigin(sec.current?.querySelector('.world3-dome')?.getBoundingClientRect() ?? null)
      setMode(m)
      sfx('open')
    },
    [sfx],
  )
  const openIn = (l: Item[]) => (i: number) => {
    if (i < 0) return
    setViewList(l)
    setAt(i)
    sfx('open')
  }
  const close = useCallback(() => {
    setMode(null)
    sfx('close')
  }, [sfx])
  // Esc leaves the world (the viewer handles its own Esc first)
  useEffect(() => {
    if (!mode || at !== null) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close()
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [mode, at, close])
  // files floating around the hero open straight into the world
  useEffect(() => {
    const h = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail
      setDir('all')
      setOrigin(null)
      setMode('dome')
      const i = ALL.findIndex((x) => x.w.slug === slug)
      if (i >= 0) {
        setViewList(ALL)
        setAt(i)
      }
    }
    addEventListener('emi:open-project', h)
    return () => removeEventListener('emi:open-project', h)
  }, [])
  return (
    <section id="world" ref={sec} className="net-sec world3">
      <div className="world3-dome">
        {near && !mode && !reduced ? (
          <Suspense fallback={null}>
            <DomeGallery
              images={tiles(ALL)}
              grayscale={false}
              overlayBlurColor="#05072a"
              imageBorderRadius="12px"
              fit={portrait ? 2.1 : 1.0}
              fitBasis={portrait ? 'max' : 'auto'}
              minRadius={560}
              segments={TOUCH ? 26 : 34}
              dragDampening={1.4}
              maxVerticalRotationDeg={6}
              drift={4}
              onOpen={(id) => openIn(ALL)(ALL.findIndex((x) => x.id === id))}
            />
          </Suspense>
        ) : (
          <div className="world3-still" aria-hidden="true">
            {ALL.slice(0, 18).map((x) => (
              <img key={x.id} src={x.img.thumb} alt="" loading="lazy" />
            ))}
          </div>
        )}
      </div>
      <div className="world3-copy">
        <p className="sec-kicker mono">
          <span className="sec-n">03</span> {t({ en: 'CREATIVE WORLD', es: 'MUNDO CREATIVO' })}
        </p>
        <h2 className="world3-title">
          {t({ en: 'My Creative', es: 'Mi mundo' })} <em>{t({ en: 'World', es: 'creativo' })}</em>
        </h2>
        <p className="world3-body">
          {t({
            en: 'Graphic design, illustration, brands, 3D and motion. Spin the dome, click any file, or step inside the computer.',
            es: 'Diseño gráfico, ilustración, marcas, 3D y motion. Gira el domo, abre cualquier archivo o entra al computador.',
          })}
        </p>
        <div className="world3-cta">
          <button type="button" className="gel" onClick={() => enter('dome')}>
            <img src={icon('web')} alt="" /> {t({ en: 'Enter the world', es: 'Entrar al mundo' })}
          </button>
        </div>
        <p className="world3-hint mono" aria-hidden="true">
          {ITEMS.length} {t({ en: 'files · drag to spin', es: 'archivos · arrastra para girar' })}
        </p>
      </div>
      {createPortal(<>
      <WorldOverlay
        mode={mode}
        setMode={setMode}
        dir={dir}
        setDir={setDir}
        list={list}
        onOpen={openIn(list)}
        onClose={close}
        origin={origin}
        reduced={reduced}
      />
      <Viewer
        list={viewList}
        at={at}
        onClose={() => {
          setAt(null)
          sfx('close')
        }}
        onMove={(i) => {
          setAt(i)
          sfx('hover')
        }}
      />
      </>, document.body)}
    </section>
  )
}

/** Opening a file is a click, so the browser lets it start with sound; if it still refuses, fall back to muted. */
function playWithSound(v: HTMLVideoElement | null) {
  if (!v) return
  v.muted = false
  v.volume = 0.9
  v.play().catch(() => {
    v.muted = true
    v.play().catch(() => {})
  })
}
