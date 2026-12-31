import { useCallback, useRef, useState, type PointerEvent as RPE } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { GROUPS, PROJECTS, type Project } from '../../data/projects'
import { useHref, useT, type L } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { Glyph } from '../Glyph'
import { Heat } from '../../components/Heat'
import { Flow } from '../../components/Flow'
import { LooseFiles } from './LooseFiles'

const CTA: Record<Project['cta'], L> = {
  behance: { en: 'View on Behance', es: 'Ver en Behance' },
  site: { en: 'Visit site', es: 'Visitar sitio' },
}

const EASE = [0.2, 0.9, 0.1, 1] as const

/** One checkerboard row: cover on one side, words on the other, swapping sides every row. */
function ProjectRow({ p, i }: { p: Project; i: number }) {
  const t = useT()
  const href = useHref()
  const reduced = useReducedMotion()
  const flip = i % 2 === 1
  const slide = (from: number, o = 0) =>
    reduced ? {} : { initial: { x: from, opacity: o }, whileInView: { x: 0, opacity: 1 }, viewport: { once: true, margin: '0px 0px -12% 0px' }, transition: { duration: 0.8, ease: EASE } }

  return (
    <motion.li
      layout={reduced ? false : 'position'}
      className={'proj' + (flip ? ' flip' : '')}
      style={{ ['--tone' as string]: p.tone[0], ['--on' as string]: p.tone[1] }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      {/* the colours of the cover run under the whole row, the picture fades into them */}
      <Flow className="proj-haze" src={`/covers/${p.id}-blur.webp`} seed={i + 1} />
      {/* the first cover spills its colours upwards, into the blue of the title */}
      {i === 0 && (
        <span className="proj-melt" aria-hidden="true" style={{ ['--pic' as string]: `url(/covers/${p.id}-sm.webp)` }}>
          <b>
            <i />
            <i />
          </b>
        </span>
      )}
      {/* Same destination as the button, so the picture stays out of the tab order. */}
      <motion.a {...slide(flip ? 60 : -60, 1)} className="proj-img" href={p.href} target="_blank" rel="noreferrer" tabIndex={-1} data-tag={t(CTA[p.cta])} style={{ backgroundImage: `url(/covers/${p.id}-blur.webp)` }}>
        <img
          src={`/covers/${p.id}.webp`}
          srcSet={`/covers/${p.id}-sm.webp 960w, /covers/${p.id}-md.webp 1366w, /covers/${p.id}.webp 1920w`}
          sizes="(max-width: 1100px) and (orientation: portrait) 100vw, (max-width: 760px) 100vw, 60vw"
          width={1920}
          height={1080}
          alt={t(p.alt)}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </motion.a>
      <motion.div {...slide(flip ? -50 : 50)} className="proj-txt">
        <h3 className="proj-title">
          {p.title} <span className="slant">{t(p.kind)}</span>
        </h3>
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
        <div className="grain" aria-hidden="true" />
        <h2 className="sr-only">{t({ en: 'Selected projects', es: 'Proyectos selectos' })}</h2>
        <div className="world4-melt">
          <Heat lines={[t({ en: 'SELECTED PROJECTS', es: 'PROYECTOS SELECTOS' })]} light={0.16} melt={0.03} from={0.6} wave={0.3} />
        </div>
        <div className="world4-bar">
          <div className="world4-filter" role="group" aria-label={t({ en: 'Filter projects', es: 'Filtrar proyectos' })}>
            {GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={group === g.id}
                onClick={() => {
                  sfx('shuffle')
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
