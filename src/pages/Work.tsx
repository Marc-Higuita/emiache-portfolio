import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { DISCIPLINES, WORK, cover, type Discipline } from '../data/work'
import { LLink, UI, useT } from '../lib/i18n'
import { PageHead } from '../components/PageHead'

/** One gallery system for every 2D discipline: filter chips + masonry of projects. */
export default function Work() {
  const t = useT()
  const [params, setParams] = useSearchParams()
  const d = params.get('d') as Discipline | null
  const list = d ? WORK.filter((w) => w.discipline === d) : WORK

  return (
    <div className="px-4 pt-28 pb-24 md:px-6">
      <PageHead kicker={d ? `Lv.${DISCIPLINES.find((x) => x.id === d)?.level}` : '★'} title={d ? t(DISCIPLINES.find((x) => x.id === d)!.name) : t(UI.allWork)} />

      <div className="sticky top-16 z-30 -mx-4 mb-8 no-scrollbar flex gap-1.5 overflow-x-auto px-4 py-2 md:-mx-6 md:px-6" role="tablist">
        {[{ id: null, label: t(UI.all) }, ...DISCIPLINES.map((x) => ({ id: x.id, label: t(x.name) }))].map((f) => (
          <button
            key={f.label}
            role="tab"
            aria-selected={d === f.id}
            onClick={() => setParams(f.id ? { d: f.id } : {}, { replace: true })}
            className={`chip backdrop-blur ${d === f.id ? 'bg-fg text-bg' : 'bg-bg/70 hover:bg-surface'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <motion.div layout className="columns-1 gap-4 sm:columns-2 lg:columns-3 2xl:columns-4">
        <AnimatePresence mode="popLayout">
          {list.map((w, i) => {
            const c = cover(w)
            const disc = DISCIPLINES.find((x) => x.id === w.discipline)!
            return (
              <motion.div
                key={w.slug}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: Math.min(i, 8) * 0.03 }}
                className="mb-4 break-inside-avoid"
              >
                <LLink to={`/work/${w.slug}`} className="group block">
                  <div className="relative overflow-hidden rounded-xl bg-surface">
                    {c && (
                      <img
                        src={c.thumb}
                        alt={w.title}
                        width={c.w}
                        height={c.h}
                        loading="lazy"
                        className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    )}
                    {w.video && (
                      <span className="label absolute top-3 right-3 rounded-full bg-black/50 px-2 py-1 text-white">▶ video</span>
                    )}
                    <span className="label absolute bottom-3 left-3 rounded-full bg-black/50 px-2 py-1 text-white opacity-0 transition-opacity group-hover:opacity-100">
                      {Math.max(1, w.images.length)} {t(UI.pieces)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-3">
                    <h3 className="font-medium tracking-tight">{w.title}</h3>
                    <span className="label shrink-0 text-muted">
                      {t(disc.name)} · {w.year}
                    </span>
                  </div>
                </LLink>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
