import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { DISCIPLINES, WORK, type Discipline } from '../data/work'
import { UI, useT } from '../lib/i18n'
import { Chapter, type ChapterTone } from '../components/exhibit/Chapter'

const TONES: ChapterTone[] = ['paper', 'paper2', 'deep', 'paper', 'brand', 'paper2']

/** Giant level card between disciplines; the name scales up as it passes. */
function LevelDivider({ id }: { id: Discipline }) {
  const t = useT()
  const ref = useRef<HTMLDivElement>(null)
  const d = DISCIPLINES.find((x) => x.id === id)!
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.7, 1, 1.15])
  const x = useTransform(scrollYProgress, [0, 1], ['8%', '-8%'])
  const count = WORK.filter((w) => w.discipline === id).reduce((n, w) => n + Math.max(1, w.images.length), 0)
  return (
    <div ref={ref} id={`lv-${id}`} className="tone-brand relative flex h-[80vh] scroll-mt-0 flex-col justify-between overflow-hidden px-4 pt-28 pb-8 md:px-6">
      <p className="label flex justify-between">
        <span>Level {d.level}</span>
        <span>
          {count} {t(UI.pieces)}
        </span>
      </p>
      <motion.h2 style={{ scale, x }} className="origin-left text-[clamp(4rem,15vw,16rem)] leading-[0.8] font-semibold tracking-tighter whitespace-nowrap">
        {t(d.name)}
      </motion.h2>
      <p className="label">
        <span className="blink">▶</span> {t(UI.continue)}
      </p>
    </div>
  )
}

/** Every 2D/3D/motion project as one continuous exhibition, each with its own composition. */
export default function Work() {
  const t = useT()
  const [params, setParams] = useSearchParams()
  const d = params.get('d') as Discipline | null

  useEffect(() => {
    if (!d) return
    const go = () => document.getElementById(`lv-${d}`)?.scrollIntoView()
    const ids = [setTimeout(go, 60), setTimeout(go, 700)]
    return () => ids.forEach(clearTimeout)
  }, [d])

  let k = 0
  return (
    <div>
      <header className="tone-paper px-4 pt-32 pb-16 md:px-6">
        <p className="label text-accent">★ {t(UI.allWork)}</p>
        <h1 className="mt-3 max-w-6xl text-[clamp(3rem,9vw,9rem)] leading-[0.85] font-semibold tracking-tighter">{t(UI.workIntro)}</h1>
        <nav className="mt-10 flex flex-wrap gap-2" aria-label="Levels">
          {DISCIPLINES.map((x) => (
            <button
              key={x.id}
              onClick={() => {
                setParams({ d: x.id }, { replace: true })
                document.getElementById(`lv-${x.id}`)?.scrollIntoView({ behavior: 'smooth' })
              }}
              className="group flex items-baseline gap-2 rounded-full border border-line px-4 py-2 hover:bg-fg hover:text-bg"
            >
              <span className="label text-muted group-hover:text-bg/70">Lv.{x.level}</span>
              <span className="font-medium">{t(x.name)}</span>
            </button>
          ))}
        </nav>
      </header>

      {DISCIPLINES.map((disc) => (
        <div key={disc.id}>
          <LevelDivider id={disc.id} />
          {WORK.filter((w) => w.discipline === disc.id).map((w) => (
            <Chapter key={w.slug} w={w} tone={TONES[k++ % TONES.length]} />
          ))}
        </div>
      ))}
    </div>
  )
}
