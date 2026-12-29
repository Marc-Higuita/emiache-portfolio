import { useCallback, useEffect, useRef, useState, type PointerEvent as RPE } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { FRAMES, GROUPS, PROJECTS, type Project } from '../../data/projects'
import { TOUCH } from '../../lib/gpu'
import { useHref, useT, type L } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { Glyph } from '../Glyph'
import { LooseFiles } from './LooseFiles'

const CTA: Record<Project['cta'], L> = {
  behance: { en: 'View on Behance', es: 'Ver en Behance' },
  site: { en: 'Visit site', es: 'Visitar sitio' },
}

const EASE = [0.2, 0.9, 0.1, 1] as const

/** One checkerboard row: picture on one side, words on the other, swapping sides every row. */
function ProjectRow({ p, i }: { p: Project; i: number }) {
  const t = useT()
  const href = useHref()
  const reduced = useReducedMotion()
  const ref = useRef<HTMLLIElement>(null)
  const seen = useInView(ref, { once: true, margin: '200px 0px' })
  const centred = useInView(ref, { margin: '-35% 0px -35% 0px' })
  const [frame, setFrame] = useState(0)
  const flip = i % 2 === 1

  // No mouse to scrub with: the frames turn by themselves while the row is in the middle of the screen.
  useEffect(() => {
    if (!TOUCH || reduced) return
    if (!centred) return setFrame(0)
    const id = setInterval(() => setFrame((f) => (f + 1) % FRAMES.length), 1500)
    return () => clearInterval(id)
  }, [centred, reduced])

  const scrub = (e: RPE<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    setFrame(Math.min(FRAMES.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * FRAMES.length))))
  }
  const slide = (from: number) =>
    reduced ? {} : { initial: { x: from, opacity: 0 }, whileInView: { x: 0, opacity: 1 }, viewport: { once: true, margin: '0px 0px -12% 0px' }, transition: { duration: 0.8, ease: EASE } }

  return (
    <motion.li ref={ref} layout={reduced ? false : 'position'} className={'proj' + (flip ? ' flip' : '')} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>
      {/* Same destination as the button, so the picture stays out of the tab order. */}
      <motion.a {...slide(flip ? 90 : -90)} className="proj-img" href={p.href} target="_blank" rel="noreferrer" tabIndex={-1} data-tag={t(CTA[p.cta])} onPointerMove={scrub} onPointerLeave={() => setFrame(0)}>
        {FRAMES.map((n, k) =>
          k === 0 || seen ? (
            <img
              key={n}
              className={k === frame ? 'on' : ''}
              src={`/covers/${p.id}-${n}.webp`}
              srcSet={`/covers/${p.id}-${n}-sm.webp 800w, /covers/${p.id}-${n}.webp 1600w`}
              sizes="(max-width: 760px) 84vw, 50vw"
              width={1600}
              height={1000}
              alt={k === 0 ? t(p.alt) : ''}
              loading="lazy"
              draggable={false}
            />
          ) : null,
        )}
        <span className="proj-ticks" aria-hidden="true">
          {FRAMES.map((n, k) => (
            <i key={n} className={k === frame ? 'on' : ''} />
          ))}
        </span>
      </motion.a>
      <motion.div {...slide(flip ? -50 : 50)} className="proj-txt">
        <div>
          <h3 className="proj-title">{p.title}</h3>
          <p className="proj-kind">{t(p.kind)}</p>
        </div>
        <div className="proj-foot">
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
      </motion.div>
    </motion.li>
  )
}

export function World() {
  const t = useT()
  const { sfx } = usePrefs()
  const [group, setGroup] = useState<(typeof GROUPS)[number]['id']>('all')
  const tag = useRef<HTMLDivElement>(null)
  const shown = PROJECTS.filter((p) => group === 'all' || p.group === group)

  /** A label that rides with the mouse while it is over a picture. */
  const follow = useCallback((e: RPE<HTMLElement>) => {
    const el = tag.current
    if (!el || e.pointerType !== 'mouse') return
    const over = (e.target as HTMLElement).closest<HTMLElement>('[data-tag]')
    el.classList.toggle('on', !!over)
    if (!over) return
    el.firstChild!.textContent = over.dataset.tag!
    el.classList.toggle('back', e.clientX > innerWidth - 200)
    el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
  }, [])

  return (
    <section id="world" className="net-sec world4">
      <header className="world4-head">
        <h2 className="world4-title" style={{ ['--fs' as string]: t({ en: '10.4vw', es: '7.7vw' }) }}>
          <span>{t({ en: 'Selected', es: 'Proyectos' })}</span> <span>{t({ en: 'projects', es: 'seleccionados' })}</span>
        </h2>
        <div className="world4-bar">
          <p>{t({ en: 'My Creative World', es: 'Mi mundo creativo' })}</p>
          <div className="world4-filter" role="group" aria-label={t({ en: 'Filter projects', es: 'Filtrar proyectos' })}>
            {GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={group === g.id}
                onClick={() => {
                  sfx('select')
                  setGroup(g.id)
                }}
              >
                {t(g.label)}
              </button>
            ))}
          </div>
        </div>
      </header>
      <ol className="proj-list" onPointerMove={follow} onPointerLeave={() => tag.current?.classList.remove('on')}>
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((p, i) => (
            <ProjectRow key={p.id} p={p} i={i} />
          ))}
        </AnimatePresence>
      </ol>
      <div ref={tag} className="proj-tag" aria-hidden="true">
        <span />
      </div>
      <LooseFiles />
    </section>
  )
}
