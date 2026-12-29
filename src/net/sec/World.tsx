import { useCallback, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PROJECTS, type Project } from '../../data/projects'
import { WORK } from '../../data/work'
import { TOUCH } from '../../lib/gpu'
import { useHref, useT, type L } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { Glyph } from '../Glyph'
import { icon } from '../Window'
import { pop, SectionHead } from './shared'
import { Viewer, type Item } from './Viewer'

const CTA: Record<Project['cta'], L> = {
  behance: { en: 'View on Behance', es: 'Ver en Behance' },
  site: { en: 'Visit site', es: 'Visitar sitio' },
}

function ProjectRow({ p, first }: { p: Project; first: boolean }) {
  const t = useT()
  const href = useHref()
  const reduced = useReducedMotion()
  return (
    <motion.li className="proj" {...pop(reduced)}>
      {/* Same destination as the button, so the picture stays out of the tab order. */}
      <a className="proj-img" href={p.href} target="_blank" rel="noreferrer" tabIndex={-1}>
        <img
          src={`/covers/${p.id}.webp`}
          srcSet={`/covers/${p.id}-sm.webp 800w, /covers/${p.id}.webp 1600w`}
          sizes="(max-width: 900px) 100vw, 58vw"
          width={1600}
          height={1200}
          alt={t(p.alt)}
          loading={first ? 'eager' : 'lazy'}
        />
      </a>
      <div className="proj-txt">
        <p className="proj-kind">{t(p.kind)}</p>
        <h3 className="proj-title">{p.title}</h3>
        <p className="proj-body">{t(p.body)}</p>
        <div className="proj-cta">
          <a className="gel" href={p.href} target="_blank" rel="noreferrer">
            {t(CTA[p.cta])} <Glyph name="ext" size={12} />
            <span className="sr-only">: {p.title}</span>
          </a>
          {p.play && (
            <Link className="proj-more" to={href(`/play/${p.play}`)}>
              {t({ en: 'Read the case', es: 'Ver el caso' })}
              <span className="sr-only">: {p.title}</span>
            </Link>
          )}
        </div>
      </div>
    </motion.li>
  )
}

/* ───────── recap: loose files on a computer screen ───────── */

/** Die-cut stickers belong to the Sticker Playground, not here. */
const CUTOUT = /\/(jaguar-\d|stickers-\d)\.webp$/

const FOLDERS: { id: string; prefix: string; label: L; slugs: string[] }[] = [
  { id: 'giro', prefix: 'giro', label: { en: 'Giro', es: 'Giro' }, slugs: ['cycling'] },
  { id: 'hockey', prefix: 'hockey', label: { en: 'Underwater hockey', es: 'Hockey subacuático' }, slugs: ['uwh'] },
  { id: 'nexos', prefix: 'nexos', label: { en: 'Nexos', es: 'Nexos' }, slugs: ['nexos-design', 'nexos-illustration'] },
]

const base = (src: string) => src.split('/').pop()!.replace('.webp', '')

const ITEMS: Item[] = FOLDERS.flatMap((f) =>
  WORK.filter((w) => f.slugs.includes(w.slug)).flatMap((w) =>
    w.images
      .filter((img) => !CUTOUT.test(img.src))
      .map((img) => ({ id: `${f.id}/${base(img.src)}`, w, img, file: `${f.prefix}-${base(img.src)}.jpg`, status: 'EMIACHE' })),
  ),
)

/** What lies on the desktop: id, left %, top %, height (% of the screen). */
const LOOSE: [string, number, number, number][] = [
  ['giro/azzurra', 14, 7, 33],
  ['hockey/team', 32, 5, 25],
  ['nexos/muralismo', 52, 8, 31],
  ['giro/maglia-bianca', 69, 5, 28],
  ['hockey/daza', 84, 9, 31],
  ['nexos/retro-chimba-ed242', 25, 36, 30],
  ['giro/stage-7', 41, 39, 26],
  ['hockey/sara', 57, 45, 28],
  ['nexos/moda-70s', 74, 40, 27],
  ['giro/rossa-maglia', 88, 46, 27],
  ['nexos/peliculas', 13, 62, 26],
  ['hockey/isa', 33, 69, 22],
  ['giro/stage-3', 48, 72, 20],
  ['nexos/sumak-kawsay', 67, 71, 21],
  ['hockey/roster', 81, 73, 19],
]

function Desktop() {
  const t = useT()
  const { sfx } = usePrefs()
  const reduced = useReducedMotion()
  const screen = useRef<HTMLUListElement>(null)
  const moved = useRef(false)
  const [at, setAt] = useState<number | null>(null)
  const [top, setTop] = useState<string[]>([])
  const close = useCallback(() => setAt(null), [])
  const open = (i: number) => {
    if (i < 0) return
    sfx('open')
    setAt(i)
  }
  return (
    <div className="recap">
      <header className="recap-head">
        <h3 className="recap-title">{t({ en: 'Loose files', es: 'Archivos sueltos' })}</h3>
        <p className="recap-body">
          {t({
            en: "A quick recap of the Giro d'Italia Women, the U24 women's underwater hockey team and Nexos. Open any file to see it in full.",
            es: "Un recap rápido del Giro d'Italia Women, la selección femenina sub-24 de hockey subacuático y Nexos. Abre cualquier archivo para verlo completo.",
          })}
        </p>
      </header>
      <motion.div className="mon" {...pop(reduced)}>
        <div className="mon-screen">
          <ul className="mon-folders">
            {FOLDERS.map((f) => (
              <li key={f.id}>
                <button type="button" onClick={() => open(ITEMS.findIndex((x) => x.id.startsWith(f.id + '/')))}>
                  <img src={icon('carpeta')} alt="" />
                  <span>{t(f.label)}</span>
                </button>
              </li>
            ))}
          </ul>
          <ul className="mon-files" ref={screen}>
            {LOOSE.map(([id, x, y, h]) => {
              const i = ITEMS.findIndex((it) => it.id === id)
              const it = ITEMS[i]
              if (!it) return null
              return (
                <motion.li
                  key={id}
                  className="mon-file"
                  style={{ left: `${x}%`, top: `${y}%`, height: `${h}%`, zIndex: top.indexOf(id) + 1 }}
                  drag={!TOUCH}
                  dragConstraints={screen}
                  dragMomentum={false}
                  dragElastic={0}
                  onPointerDown={() => {
                    moved.current = false
                    setTop((o) => [...o.filter((k) => k !== id), id])
                  }}
                  onDragStart={() => (moved.current = true)}
                >
                  <button type="button" onClick={() => !moved.current && open(i)}>
                    <img src={it.img.thumb} width={it.img.w} height={it.img.h} alt="" draggable={false} loading="lazy" />
                    <span>{it.file}</span>
                  </button>
                </motion.li>
              )
            })}
          </ul>
        </div>
        <div className="mon-bar" aria-hidden="true">
          <img src="/brand/symbol.svg" alt="" />
        </div>
      </motion.div>
      {createPortal(<Viewer list={ITEMS} at={at} onClose={close} onMove={setAt} />, document.body)}
    </div>
  )
}

export function World() {
  return (
    <section id="world" className="net-sec world4">
      <SectionHead n="02" kicker={{ en: 'My Creative World', es: 'Mi mundo creativo' }} title={{ en: 'Selected projects', es: 'Proyectos seleccionados' }} />
      <ol className="proj-list">
        {PROJECTS.map((p, i) => (
          <ProjectRow key={p.id} p={p} first={i === 0} />
        ))}
      </ol>
      <Desktop />
    </section>
  )
}
