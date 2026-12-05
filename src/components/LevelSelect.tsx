import { useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { DISCIPLINES, WORK, cover } from '../data/work'
import { LLink, UI, useT } from '../lib/i18n'
import { usePrefs } from '../lib/prefs'

/** Game-menu style index of disciplines with a cursor-following preview. */
export function LevelSelect() {
  const t = useT()
  const { blip } = usePrefs()
  const [hover, setHover] = useState<string | null>(null)
  const x = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 })
  const y = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 })

  return (
    <section
      className="tone-deep relative px-4 py-24 md:px-6 md:py-32"
      onPointerMove={(e) => {
        x.set(e.clientX)
        y.set(e.clientY)
      }}
    >
      <div className="mb-10 flex items-end justify-between gap-4">
        <h2 className="text-4xl font-semibold tracking-tight md:text-6xl">{t(UI.selectLevel)}</h2>
        <LLink to="/work" className="label rounded-full border border-line px-4 py-2 hover:bg-fg hover:text-bg">
          {t(UI.allWork)} →
        </LLink>
      </div>
      <ul className="border-t border-line">
        {DISCIPLINES.map((d) => {
          const items = WORK.filter((w) => w.discipline === d.id)
          const count = items.reduce((n, w) => n + Math.max(1, w.images.length), 0)
          return (
            <li key={d.id} className="border-b border-line">
              <LLink
                to={`/work?d=${d.id}`}
                onMouseEnter={() => {
                  setHover(d.id)
                  blip(1 + Number(d.level) * 0.1)
                }}
                onMouseLeave={() => setHover(null)}
                className="group grid grid-cols-[3rem_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-fg hover:text-bg md:grid-cols-[6rem_1fr_auto] md:py-7"
              >
                <span className="label pl-1 md:pl-3">Lv.{d.level}</span>
                <span className="text-3xl font-semibold tracking-tight transition-transform group-hover:translate-x-3 md:text-6xl">
                  <span className="mr-2 inline-block opacity-0 transition-opacity group-hover:opacity-100">▶</span>
                  {t(d.name)}
                </span>
                <span className="label pr-1 text-right md:pr-3">
                  {count} {t(UI.pieces)}
                </span>
              </LLink>
            </li>
          )
        })}
      </ul>

      <AnimatePresence>
        {hover && (
          <motion.div
            key={hover}
            className="pointer-events-none fixed top-0 left-0 z-30 hidden w-56 md:block"
            style={{ x, y }}
            initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 3 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <div className="relative -translate-x-1/2 -translate-y-1/2">
              {WORK.filter((w) => w.discipline === hover)
                .slice(0, 3)
                .map((w, i) => {
                  const c = cover(w)
                  return c ? (
                    <img
                      key={w.slug}
                      src={c.thumb}
                      alt=""
                      className="absolute top-0 left-0 w-56 rounded-lg shadow-2xl"
                      style={{ transform: `translate(${i * 26}px, ${i * 18}px) rotate(${i * 5}deg)`, zIndex: 3 - i }}
                    />
                  ) : null
                })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
