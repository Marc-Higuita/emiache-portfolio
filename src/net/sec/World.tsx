import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useT, type L } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { DISCIPLINES, WORK, type Img, type WorkProject } from '../../data/work'
import { Glyph } from '../Glyph'
import { icon, Window } from '../Window'
import { SectionHead } from './shared'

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
    ? [{ id: `${w.slug}/video`, w, img: { src: w.video.poster, thumb: w.video.poster, w: 1080, h: Math.round(1080 / w.video.ratio) }, file: `${w.slug}.mp4`, status: 'New creative file.', video: w.video.preview }]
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
                  <video key={it.id} src={it.video} poster={it.img.src} controls autoPlay muted loop playsInline style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)` }} />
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

export function World() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const [dir, setDir] = useState('all')
  const [view, setView] = useState<'feed' | 'icons'>('feed')
  const [shown, setShown] = useState(12)
  const [at, setAt] = useState<number | null>(null)
  const list = useMemo(() => mix(ITEMS.filter((x) => dir === 'all' || x.w.discipline === dir)), [dir])
  const visible = list.slice(0, view === 'icons' ? shown * 2 : shown)
  const count = (id: string) => (id === 'all' ? ITEMS.length : ITEMS.filter((x) => x.w.discipline === id).length)
  const open = (i: number) => {
    setAt(i)
    sfx('open')
  }
  return (
    <section id="world" className="net-sec world2">
      <SectionHead n="03" kicker="CREATIVE WORLD" title="My Creative World">
        <p className="sec-body">
          {t({
            en: 'Graphic design, illustration, brands, 3D and motion. Scroll the feed or browse the folders; click any image to open it in the viewer.',
            es: 'Diseño gráfico, ilustración, marcas, 3D y motion. Recorre el feed o explora las carpetas; haz clic en cualquier imagen para abrirla en el visor.',
          })}
        </p>
      </SectionHead>
      <Window title={`C:\\EMIACHE\\World\\${dir === 'all' ? '' : dir}`} icon={icon('carpeta')} bodyClass="ex-body" status={[`${list.length} ${t({ en: 'files', es: 'archivos' })}`, 'Made by EMIACHE.']}>
        <nav className="ex-side" aria-label={t({ en: 'Folders', es: 'Carpetas' })}>
          {FOLDERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={'ex-dir' + (dir === f.id ? ' on' : '')}
              aria-pressed={dir === f.id}
              onClick={() => {
                setDir(f.id)
                setShown(12)
                sfx('select')
              }}
            >
              <img src={icon('carpeta')} alt="" />
              <span>{t(f.name)}</span>
              <i className="px">{count(f.id)}</i>
            </button>
          ))}
          <div className="ex-view" role="group" aria-label={t({ en: 'View', es: 'Vista' })}>
            <button type="button" className={'key' + (view === 'feed' ? ' on' : '')} aria-pressed={view === 'feed'} onClick={() => setView('feed')}>
              Feed
            </button>
            <button type="button" className={'key' + (view === 'icons' ? ' on' : '')} aria-pressed={view === 'icons'} onClick={() => setView('icons')}>
              {t({ en: 'Files', es: 'Archivos' })}
            </button>
          </div>
        </nav>
        <div className={'ex-main ' + view}>
          {view === 'feed' ? (
            <ol className="wfeed">
              {visible.map((x, i) => (
                <motion.li
                  key={x.id}
                  className="wpost"
                  initial={reduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '0px 0px -5% 0px' }}
                  transition={{ duration: 0.35 }}
                >
                  <p className="wpost-top">
                    <img src="/os/poses/pixel/head.png" alt="" />
                    <span>
                      <b>EMIACHE</b> <span className="px">{x.status}</span>
                    </span>
                    <span className="px dim">{x.w.year}</span>
                  </p>
                  <button type="button" className="wpost-img" onClick={() => open(i)} aria-label={`${t({ en: 'Open image', es: 'Abrir imagen' })}: ${x.w.title}, ${x.file}`}>
                    <img src={x.img.thumb} alt="" loading="lazy" width={x.img.w} height={x.img.h} />
                    {x.video && (
                      <span className="wpost-play" aria-hidden="true">
                        <Glyph name="play" size={22} />
                      </span>
                    )}
                    <span className="px wpost-open">Open image.</span>
                  </button>
                  <p className="wpost-cap">
                    <b>{x.w.title}</b> <span className="mono dim">{x.file}</span>
                  </p>
                </motion.li>
              ))}
            </ol>
          ) : (
            <ul className="wicons">
              {visible.map((x, i) => (
                <li key={x.id}>
                  <button type="button" className="wicon" onClick={() => open(i)} title={`${x.w.title} · ${x.w.year}`}>
                    <span className="wicon-img">
                      <img src={x.img.thumb} alt="" loading="lazy" />
                    </span>
                    <span className="mono">{x.file}</span>
                    <span className="px dim">{x.w.year}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {visible.length < list.length && (
            <button type="button" className="gel sm ex-more" onClick={() => setShown((s) => s + 12)}>
              {t({ en: 'Load more files', es: 'Cargar más archivos' })} ({list.length - visible.length})
            </button>
          )}
        </div>
      </Window>
      <Viewer
        list={list}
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
    </section>
  )
}
