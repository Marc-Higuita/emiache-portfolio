import { lazy, Suspense, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { FishGlyph } from '../components/Fish'
import { LevelSelect } from '../components/LevelSelect'
import { BonusStages } from '../components/BonusStages'
import { About } from '../components/About'
import { IMPACT_AT } from '../three/Character'
import { FULL_NAME, ROLES } from '../data/profile'
import { UI, useT } from '../lib/i18n'
import { usePrefs, useReducedMotion } from '../lib/prefs'

const HeroScene = lazy(() => import('../three/HeroScene'))

export default function Home() {
  const t = useT()
  const reduced = useReducedMotion()
  const { blip } = usePrefs()
  const stage = useRef<HTMLDivElement>(null)
  const progress = useRef(reduced ? 1 : 0)
  const [landed, setLanded] = useState(reduced)

  const { scrollYProgress } = useScroll({ target: stage, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    progress.current = reduced ? 1 : v
    const isLanded = reduced || v >= IMPACT_AT + 0.03
    if (isLanded !== landed) setLanded(isLanded)
  })
  const cornersOpacity = useTransform(scrollYProgress, [0, 0.12], [1, reduced ? 1 : 0])
  const cornersY = useTransform(scrollYProgress, [0, 0.12], [0, -30])
  const nameX = useTransform(scrollYProgress, [0, 0.5], ['0%', '-30%'])

  return (
    <>
      <section ref={stage} className="tone-brand relative" style={{ height: reduced ? '100dvh' : '260dvh' }} aria-label="Intro">
        <div className="sticky top-0 h-dvh overflow-hidden">
          {/* giant name behind the character */}
          <motion.p
            aria-hidden
            style={{ x: nameX }}
            className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-[34vw] leading-none font-semibold tracking-tighter whitespace-nowrap text-white/[0.07]"
          >
            EMIACHE EMIACHE
          </motion.p>

          <div className="absolute inset-0">
            <Suspense fallback={null}>
              <HeroScene progress={progress} onImpact={() => blip(0.5)} />
            </Suspense>
          </div>

          <motion.div style={{ opacity: cornersOpacity, y: cornersY }} className="pointer-events-none absolute inset-0 z-10 px-4 pt-24 pb-6 md:px-6">
            <div className="flex h-full flex-col justify-between">
              <div className="flex flex-col justify-between gap-6 md:flex-row">
                <h1 className="leading-[0.85] font-semibold tracking-tighter">
                  <span className="block text-[17vw] md:text-[9vw]">EMIACHE</span>
                  <span className="mt-3 block text-xl font-normal tracking-tight md:text-3xl">{FULL_NAME}</span>
                </h1>
                <ul className="hidden flex-col items-end gap-0.5 text-right md:flex" aria-label="Disciplines">
                  {ROLES.map((r, i) => (
                    <motion.li
                      key={r.en}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.06 }}
                      className="flex items-baseline gap-3 text-xl font-medium tracking-tight lg:text-2xl"
                    >
                      <span className="label text-white/60">{String(i + 1).padStart(2, '0')}</span>
                      {t(r)}
                    </motion.li>
                  ))}
                </ul>
                <ul className="flex flex-wrap gap-1.5 md:hidden">
                  {ROLES.slice(0, 6).map((r) => (
                    <li key={r.en} className="chip bg-white/10">
                      {t(r)}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-end justify-between gap-4">
                <p className="label max-w-[16rem] text-white/70">{t(UI.heroLine)}</p>
                <p className="label absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-center md:block">
                  <span className="blink">▶</span> {t(UI.pressStart)} ↓
                </p>
                <p className="max-w-[10ch] text-right text-3xl leading-none font-semibold tracking-tight md:text-5xl">{t(UI.role)}</p>
              </div>
            </div>
          </motion.div>

          {/* after the crash: a game HUD, then the bio takes over below */}
          <AnimatePresence>
            {landed && (
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 30 }}
                transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-3 text-center"
              >
                <p className="label inline-flex items-center gap-2 rounded-full bg-pop px-3 py-1.5 text-ink">
                  <FishGlyph className="w-4" /> {t(UI.newCharacter)}
                </p>
                <p className="text-3xl font-semibold tracking-tight md:text-5xl">{FULL_NAME}</p>
                <p className="label text-white/70">↓ {t(UI.scrollToRead)}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <About />
      <LevelSelect />
      <BonusStages />
    </>
  )
}
