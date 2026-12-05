import { lazy, Suspense, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { FallingTags } from '../components/FallingTags'
import { FishGlyph } from '../components/Fish'
import { LevelSelect } from '../components/LevelSelect'
import { BonusStages } from '../components/BonusStages'
import { IMPACT_AT } from '../three/Character'
import { SOCIALS } from '../data/play'
import { UI, useT } from '../lib/i18n'
import { usePrefs, useReducedMotion } from '../lib/prefs'

const HeroScene = lazy(() => import('../three/HeroScene'))

const ROLES = ['Illustrator', '3D Artist', 'Interactive Designer', 'Motion', 'Art Direction']
const TAGS = ['Illustration', '3D', 'Motion', 'Branding', 'VR', 'UI/UX', 'Web', 'Characters', 'Posters']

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

  return (
    <>
      <section ref={stage} className="relative" style={{ height: reduced ? '100dvh' : '320dvh' }} aria-label="Intro">
        <div className="sticky top-0 h-dvh overflow-hidden">
          <div className="absolute inset-0">
            <Suspense fallback={null}>
              <HeroScene progress={progress} onImpact={() => blip(0.5)} />
            </Suspense>
          </div>

          {/* four corners, nic0martins-style */}
          <motion.div style={{ opacity: cornersOpacity, y: cornersY }} className="pointer-events-none absolute inset-0 z-10 px-4 pt-20 pb-6 md:px-6">
            <div className="flex h-full flex-col justify-between">
              <div className="flex flex-col justify-between gap-4 md:flex-row">
                <h1 className="leading-[0.85] font-semibold tracking-tighter">
                  <span className="block text-[17vw] md:text-[9vw]">EMIACHE</span>
                  <span className="mt-2 block text-lg font-normal tracking-tight text-muted md:text-2xl">Marco Higuita</span>
                </h1>
                <ul className="flex max-w-md flex-wrap content-start items-start gap-1.5 md:justify-end">
                  {ROLES.map((r) => (
                    <li key={r} className="chip bg-bg/40 backdrop-blur-sm">
                      {r}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="hidden items-center justify-between md:flex">
                <p className="label max-w-[14rem] text-muted">{t(UI.lead)}</p>
                <p className="label max-w-[14rem] text-right text-muted">{t(UI.based)}</p>
              </div>

              <div className="flex items-end justify-between gap-4">
                <ul className="pointer-events-auto flex flex-col gap-1">
                  {SOCIALS.filter((s) => s.url).map((s) => (
                    <li key={s.name}>
                      <a className="label hover:text-accent" href={s.url} target="_blank" rel="noreferrer">
                        {s.name} ↗
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="label absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-center md:block">
                  <span className="blink">▶</span> {t(UI.pressStart)} ↓
                </p>
                <p className="max-w-[10ch] text-right text-3xl leading-none font-semibold tracking-tight md:text-5xl">{t(UI.role)}</p>
              </div>
            </div>
          </motion.div>

          {/* the crash: tags fall, bio appears */}
          <div className="absolute inset-0 z-10">
            <FallingTags tags={TAGS} active={landed} reduced={reduced} />
          </div>
          <AnimatePresence>
            {landed && (
              <motion.div
                id="about"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                className="absolute top-20 left-4 z-20 w-[min(92vw,30rem)] rounded-2xl border border-line bg-bg/85 p-5 shadow-2xl backdrop-blur-md md:top-24 md:left-6 md:p-6"
              >
                <p className="label inline-flex items-center gap-2 rounded-full bg-accent px-2.5 py-1 text-on-accent">
                  <FishGlyph className="w-4" /> {t(UI.newCharacter)}
                </p>
                <div className="mt-4 flex gap-4">
                  <img
                    src="/work/about/marco-portrait-sm.webp"
                    alt="Marco Higuita, self-portrait illustration"
                    className="size-24 shrink-0 rounded-xl object-cover md:size-28"
                  />
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight">Marco “Emiache” Higuita</h2>
                    <p className="label mt-1 text-muted">Player 01 · {t(UI.role)}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted md:text-base">{t(UI.aboutShort)}</p>
                <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-line pt-4">
                  {[
                    ['2023→', 'Nexos lead'],
                    ['2025', "Giro d'Italia W."],
                    ['VR', 'Barro Ancestral'],
                  ].map(([k, v]) => (
                    <div key={v}>
                      <dt className="text-xl font-semibold">{k}</dt>
                      <dd className="label text-muted">{v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="label mt-4 hidden text-muted md:block">↘ {t(UI.dragTags)}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <LevelSelect />
      <BonusStages />
    </>
  )
}
