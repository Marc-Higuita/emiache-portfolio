import { useEffect, useRef, useState } from 'react'
import { twice } from '../../lib/point'
import { AnimatePresence, motion } from 'framer-motion'
import { useT } from '../../lib/i18n'
import { DISCIPLINES, type Img, type WorkProject } from '../../data/work'
import { Glyph } from '../Glyph'
import { icon, Window } from '../Window'

export type Item = { id: string; w: WorkProject; img: Img; file: string; status: string; video?: string }

/* ───────── image viewer ───────── */
export function Viewer({ list, at, onClose, onMove }: { list: Item[]; at: number | null; onClose: () => void; onMove: (i: number) => void }) {
  const t = useT()
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const pair = useRef(twice())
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
    document.documentElement.dataset.hold = '1' // the moving colour behind waits, so the picture opens at once
    return () => {
      removeEventListener('keydown', key)
      document.documentElement.style.overflow = ''
      delete document.documentElement.dataset.hold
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
                onClick={(e) => pair.current(e) && setZoom((z) => (z > 1 ? 1 : 2))}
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
                onPointerCancel={() => (drag.current = null)}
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
