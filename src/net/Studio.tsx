import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { Frames } from '../components/Frames'
import { Heat } from '../components/Heat'
import { SceneSlot } from '../components/SceneSlot'
import { BEAR, HEAD, LAYERS } from '../data/studio'
import { TOUCH } from '../lib/gpu'
import { useLang, useT } from '../lib/i18n'
import { lazyPage } from '../lib/lazyPage'
import { onPoint } from '../lib/point'
import { usePrefs, useReducedMotion } from '../lib/prefs'
import { BIO, HERO, MOMENTS } from './copy'
import { Glyph } from './Glyph'
import { useNear, useTall } from './sec/shared'
import './studio.css'

const ChairScene = lazyPage(() => import('../three/ChairScene'))

const place = (b: { x: number; y: number; w: number; h: number }): CSSProperties => ({
  left: `${b.x * 100}%`,
  top: `${b.y * 100}%`,
  width: `${b.w * 100}%`,
  height: `${b.h * 100}%`,
})

/** The studio: sofa, then giant type, then the two of them, then more type. */
function Hero({ reduced, children }: { reduced: boolean; children?: ReactNode }) {
  const t = useT()
  const lang = useLang()
  const { sfx } = usePrefs()
  const root = useRef<HTMLDivElement>(null)
  const me = useRef<HTMLDivElement>(null)
  const [dark, setDark] = useState(false)
  const [lit, setLit] = useState(false) // the glow is only fetched the first time somebody goes near the lamp
  // where the visitor is looking: 0 = far left, 1 = over by the bear
  const aim = useRef(1)
  const head = useRef(1)
  const watched = useRef(-1e9) // when they last pointed somewhere
  const wave = useRef({ t: 0, last: 0, fast: 0 })

  useEffect(() => {
    if (reduced) return
    let raf = 0
    const to = { x: 0, y: 0 }
    const now = { x: 0, y: 0 }
    const step = () => {
      now.x += (to.x - now.x) * 0.07
      now.y += (to.y - now.y) * 0.07
      root.current?.style.setProperty('--mx', now.x.toFixed(4))
      root.current?.style.setProperty('--my', now.y.toFixed(4))
      raf = Math.abs(to.x - now.x) + Math.abs(to.y - now.y) > 0.002 ? requestAnimationFrame(step) : 0
    }
    const move = (x: number, y: number) => {
      if (scrollY > innerHeight) return
      const r = me.current?.getBoundingClientRect()
      if (r) aim.current = Math.min(1, Math.max(0, 0.45 + (x - (r.left + r.width / 2)) / (innerWidth * 0.5)))
      watched.current = performance.now()
      if (TOUCH) return // phones keep the room still while it scrolls
      to.x = (x / innerWidth) * 2 - 1
      to.y = (y / innerHeight) * 2 - 1
      if (!raf) raf = requestAnimationFrame(step)
    }
    const off = onPoint(window, move)
    return () => {
      off()
      cancelAnimationFrame(raf)
    }
  }, [reduced])

  const headAt = (ms: number) => {
    if (reduced) return HEAD.length - 1
    if (TOUCH && ms - watched.current > 2600) aim.current = 0.5 + 0.5 * Math.cos(ms / 1900)
    head.current += (aim.current - head.current) * 0.09
    return head.current * (HEAD.length - 1)
  }
  const bearAt = (ms: number) => {
    if (reduced) return 0
    const w = wave.current
    const dt = Math.min(60, ms - w.last)
    w.last = ms
    w.fast = Math.max(0, w.fast - dt / 1600)
    w.t += (dt / 1000) * (8 + w.fast * 14)
    return w.t
  }

  return (
    <div ref={root} className={'stu' + (dark ? ' dark' : '')}>
      {children}
      <div className="stu-room" aria-hidden="true" />
      {/* a group of its own: the headline stays white on the wall and only inverts over the things in the room */}
      <div className="stu-set">
      <div className="stu-frame stu-back" aria-hidden="true">
        <img
          src="/studio/sofa.webp"
          srcSet={`/studio/sofa-sm.webp ${Math.round(LAYERS.base.pw / 2)}w, /studio/sofa.webp ${LAYERS.base.pw}w`}
          sizes="(max-width: 1100px) 130vw, 75vw"
          alt=""
          style={place(LAYERS.base)}
          draggable={false}
        />
        {/* the paint on the sofa glows once the red light is on */}
        {lit && <img className="stu-glow" src="/studio/glow.webp" alt="" style={place(LAYERS.base)} draggable={false} />}
      </div>
      <div className="stu-type stu-behind" aria-hidden="true">
        <Heat lines={['EMIACHE']} melt={0.09} from={0.5} />
      </div>
      <div className="stu-frame stu-front">
        <div ref={me} className="stu-me" style={place(LAYERS.human)}>
          <Frames urls={HEAD} still={HEAD.length - 1} index={headAt} under="/studio/human.webp" at={LAYERS.human.at} width={LAYERS.human.pw} height={LAYERS.human.ph} />
        </div>
        <button
          type="button"
          className="stu-bear"
          style={place(LAYERS.bear)}
          aria-label={t({ en: 'Wave back at the bear', es: 'Devolverle el saludo al oso' })}
          onClick={() => {
            wave.current.fast = 1
            sfx('plush')
          }}
        >
          <Frames urls={BEAR} still={0} index={bearAt} width={LAYERS.bear.pw} height={LAYERS.bear.ph} />
        </button>
        <button
          type="button"
          className="stu-lamp"
          style={place(LAYERS.lamp)}
          aria-pressed={dark}
          aria-label={t({ en: 'Switch the red light on', es: 'Encender la luz roja' })}
          onPointerEnter={() => setLit(true)}
          onFocus={() => setLit(true)}
          onClick={() => {
            setLit(true)
            setDark((d) => !d)
            sfx(dark ? 'lampOff' : 'lampOn')
          }}
        >
          <i className="stu-cone" />
          <span className="stu-tip" aria-hidden="true">
            {dark ? t({ en: 'Tap to switch off', es: 'Toca para apagar' }) : t({ en: 'Tap to switch on', es: 'Toca para encender' })}
          </span>
          <img src="/studio/lamp.webp" alt="" draggable={false} />
        </button>
      </div>
      <h1 className="stu-type stu-over">
        <span className="sr-only">EMIACHE, Marco Emilio Higuita. </span>
        {HERO.front[lang].map(([w, slant], k) => (
          <span key={k} className="ln">
            {w} <i className="slant">{slant}</i>
          </span>
        ))}
      </h1>
      {/* a faint plain copy keeps the headline readable where the inversion lands on greys */}
      <div className="stu-type stu-over stu-veil" aria-hidden="true">
        {HERO.front[lang].map(([w, last], k) => (
          <span key={k} className="ln">
            {w} <i className="slant">{last}</i>
          </span>
        ))}
      </div>
      </div>
      {HERO.caps.map((c, k) => (
        <p key={k} className={`stu-cap c${k + 1}`}>
          {t(c)}
        </p>
      ))}
    </div>
  )
}

/** One thought of the introduction. Each leaves while the next is already arriving. */
function Moment({ i, p, tall = false }: { i: number; p?: MotionValue<number>; tall?: boolean }) {
  const lang = useLang()
  const m = MOMENTS[i]
  const from = START + i * STEP
  const last = i === MOMENTS.length - 1
  const fall = useScroll().scrollYProgress // only a stand-in when there is no pinned progress
  const src = p ?? fall
  // upright screens have one place for all of them: there each one is gone before the next arrives
  const beats = tall ? [from, from + 0.025, from + STEP - 0.028, from + STEP - 0.003] : [from - 0.035, from + 0.02, from + STEP - 0.05, from + STEP - 0.005]
  const o = useTransform(src, beats, [0, 1, 1, last ? 1 : 0])
  const y = useTransform(src, beats, [40, 0, 0, last ? 0 : -40])
  const v = useTransform(o, (x) => (x < 0.01 ? 'hidden' : 'visible'))
  return (
    <motion.div className={'say' + (m.head && m.head[lang].length > 40 ? ' say-long' : '') + (m.head ? '' : m.body[lang].length > 8 ? ' say-list' : ' say-big')} style={p ? { opacity: o, y, visibility: v } : undefined}>
      {m.head && (
        <p className="say-head">
          {m.head[lang].split('|')[0]} <i className="slant">{m.head[lang].split('|')[1]}</i>
        </p>
      )}
      <p className="say-body">
        {m.body[lang].map(([w, strong], k) => (strong ? <strong key={k} className="slant">{w}</strong> : <span key={k}>{w}</span>))}
      </p>
    </motion.div>
  )
}

const START = 0.27
const STEP = (1 - START) / MOMENTS.length

/** Hero and introduction share one pinned room, so nothing cuts: the sofa sinks, the chair rises. */
export function StudioSection() {
  const t = useT()
  const reduced = useReducedMotion()
  const track = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const [chair, setChair] = useState(false)
  const tall = useTall()
  const here = useNear(track, '10% 0px')
  const [ready, setReady] = useState(false) // built in the background a moment after the first screen
  useEffect(() => {
    const id = setTimeout(() => setReady(true), 3500)
    return () => clearTimeout(id)
  }, [])
  const [heroOn, setHeroOn] = useState(true)
  useMotionValueEvent(p, 'change', (v) => {
    setChair(v > 0.06)
    if (v > 0.01) setReady(true)
    setHeroOn(v < 0.24)
  })

  const heroO = useTransform(p, [0.11, 0.18], [1, 0])
  const wordsO = useTransform(p, [0.03, 0.1], [1, 0])
  const heroV = useTransform(heroO, (o) => (o < 0.01 ? 'hidden' : 'visible'))
  const backY = useTransform(p, [0, 0.22], ['0svh', '-26svh'])
  const overY = useTransform(p, [0, 0.22], ['0svh', '-9svh'])
  const figS = useTransform(p, [0, 0.22], [1, 1.1])
  const figY = useTransform(p, [0, 0.22], ['0svh', '12svh'])
  const nameO = useTransform(p, [0.18, 0.27], [0, 1])
  const nameY = useTransform(p, [0.16, 1], ['12svh', '-4svh'])
  const chairO = useTransform(p, [0.155, 0.235], [0, 1])
  const chairY = useTransform(p, [0.14, 0.27], ['16svh', '0svh'])
  // the heat climbs the wall from the floor, slowly, while he talks
  const warm = useTransform(p, [0.12, 0.36], ['130%', '-45%'])
  const warmY = useTransform(p, [0.12, 0.36], ['130svh', '-45svh']) // the same climb without repainting its edge

  if (reduced)
    return (
      <section id="profile" className="intro still">
        <Hero reduced />
        <div id="about-me" className="intro-about">
          <Name />
          <div className="intro-chair">
            <SceneSlot>
              <ChairScene progress={p} active reduced />
            </SceneSlot>
          </div>
          <div className="intro-says">
            {MOMENTS.map((_, i) => (
              <Moment key={i} i={i} />
            ))}
          </div>
        </div>
      </section>
    )

  return (
    <section id="profile" ref={track} className="intro">
      <span id="about-me" className="intro-anchor" />
      <div className="intro-pin">
        <motion.div className={'intro-warm' + (TOUCH ? ' lift' : '')} style={TOUCH ? { y: warmY } : { ['--rise' as string]: warm }} aria-hidden="true">
          {chair && <Heat light={0.3} />}
        </motion.div>
        <motion.div
          className="intro-hero"
          style={{ opacity: heroO, visibility: heroV, ['--by' as string]: backY, ['--oy' as string]: overY, ['--fs' as string]: figS, ['--fy' as string]: figY, ['--wo' as string]: wordsO }}
        >
          {heroOn && <Hero reduced={false} />}
        </motion.div>
        <motion.div className="intro-name" style={{ opacity: nameO, y: nameY }} aria-hidden="true">
          <Name />
        </motion.div>
        <motion.div className="intro-chair" style={{ opacity: chairO, y: chairY }}>
          <SceneSlot enabled={ready} poster={<img src="/studio/poster-chair.webp" alt="" />}>
            <ChairScene progress={p} active={chair && here} reduced={false} />
          </SceneSlot>
        </motion.div>
        <div className="grain" aria-hidden="true" />
        <div className="intro-says" aria-hidden="true">
          {MOMENTS.map((_, i) => (
            <Moment key={i} i={i} p={p} tall={tall} />
          ))}
        </div>
        <motion.p className="intro-scroll" style={{ opacity: heroO }} aria-hidden="true">
          <Glyph name="down" size={12} />
        </motion.p>
        <p className="sr-only">{t(BIO)}</p>
      </div>
    </section>
  )
}

function Name() {
  return (
    <div className="stu-type name-type">
      <Heat lines={['MARCO EMILIO', 'HIGUITA']} ink={[1, 1, 1]} melt={0.03} from={0.6} />
    </div>
  )
}
