import { lazy, useCallback, useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useT } from '../lib/i18n'
import { usePrefs, useReducedMotion } from '../lib/prefs'
import { SceneSlot } from '../components/SceneSlot'
import { EMOTES, type Emote, type RenderMode } from '../three/PlayerScene'
import { AsciiField } from './AsciiField'
import { PROFILE } from './copy'
import { Glyph } from './Glyph'
import { icon, Window } from './Window'

const PlayerScene = lazy(() => import('../three/PlayerScene'))
const MacSessionScene = lazy(() => import('../three/MacSessionScene'))

/** Status line for each clip — lines from the copy bank, one at a time. */
const CLIP_STATUS: Record<Emote, string> = {
  Idle: 'Online & creating',
  Saludo: 'Welcome to my side of the internet.',
  'Player Select': 'Player 01: EMIACHE.',
  Floss: 'Creative mode: always on.',
  Dab: 'GOOD DESIGN. WEIRD BRAIN.',
  'Spin 360': 'CTRL + ALT + CREATE.',
  'Take the L': 'NOT A BUG. A CREATIVE FEATURE.',
}
const POSE_THUMB: Record<string, string> = {
  Saludo: 'hola',
  'Player Select': 'select',
  Floss: 'floss',
  Dab: 'dab',
  'Spin 360': 'spin',
  'Take the L': 'take-the-l',
}
const MODES: { id: RenderMode; label: string }[] = [
  { id: '3d', label: '3D' },
  { id: 'ascii', label: 'ASCII' },
  { id: 'wire', label: 'WIRE' },
]

/* ───────────────────────── Player 01 ───────────────────────── */
function PlayerOne({ active }: { active: boolean }) {
  const t = useT()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const [mode, setMode] = useState<RenderMode>('3d')
  const [yaw, setYaw] = useState(0)
  const [clip, setClip] = useState<Emote>('Saludo')
  const [req, setReq] = useState<{ clip: Emote; n: number } | null>(null)
  const n = useRef(0)
  const deg = Math.round((((yaw * 180) / Math.PI) % 360 + 360) % 360)
  const turn = (d: number) => {
    setYaw((y) => y + (d * Math.PI) / 6)
    sfx('select')
  }
  const pick = (c: Emote) => {
    setReq({ clip: c, n: ++n.current })
    sfx('select')
  }
  const toggleAscii = useCallback(() => {
    setMode((m) => (m === 'ascii' ? '3d' : 'ascii'))
    sfx('whoosh')
  }, [sfx])

  return (
    <div className="p01" onKeyDown={(e) => {
      if (e.target instanceof HTMLElement && e.target.closest('.p01-stage-3d')) {
        if (e.key === 'ArrowLeft') turn(-1)
        if (e.key === 'ArrowRight') turn(1)
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          toggleAscii()
        }
      }
    }}>
      <div className="p01-bg" aria-hidden="true">
        <div className="p01-grid" />
        <div className="dither p01-dither" />
      </div>

      <header className="p01-head">
        <p className="px">Select your player</p>
        <h1 className="game">
          Player 01: <span>EMIACHE.</span>
        </h1>
        <p className="p01-tag">100% human. Mostly digital.</p>
      </header>

      <Window className="p01-card" title={`${PROFILE.handle} — profile.exe`} icon={icon('perfil')} as="aside" labelledBy="p01-card-t">
        <div className="card-top">
          <div className="card-avatar">
            <img src="/os/poses/pixel/head.png" alt="Marco Higuita en píxeles" />
            <span className="game">P1</span>
          </div>
          <div>
            <p className="card-name">{PROFILE.name}</p>
            <p className="card-handle mono">{PROFILE.handle}</p>
            <span className="net-chip">
              <span className="led" aria-hidden="true" />
              {PROFILE.status}
            </span>
            <p className="card-place mono">{PROFILE.place}</p>
          </div>
        </div>
        <dl className="card-rows">
          {PROFILE.rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}:</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </Window>

      <div className="p01-stage-3d" tabIndex={0} aria-label="Player 01 · flechas para girar, Enter para cambiar a ASCII">
        <div className={'p01-canvas mode-' + mode}>
          <SceneSlot fallback={<img className="p01-poster" src="/os/poses/pixel/idle.png" alt="EMIACHE" />}>
            <PlayerScene
              mode={mode}
              yaw={yaw}
              onYaw={setYaw}
              request={req}
              onClip={setClip}
              onToggleAscii={toggleAscii}
              active={active}
              reduced={reduced}
            />
          </SceneSlot>
        </div>
        <div className="p01-bubble" aria-live="polite">
          <Glyph name="fish" size={12} /> {CLIP_STATUS[clip]}
        </div>
        <div className="p01-turn" role="group" aria-label="Turntable">
          <button className="key" onClick={() => turn(-1)} aria-label="Girar a la izquierda">
            <Glyph name="left" size={12} />
          </button>
          <output className="mono">{String(deg).padStart(3, '0')}°</output>
          <button className="key" onClick={() => setYaw(0)} aria-label="Volver al frente">
            <Glyph name="rotate" size={12} />
          </button>
          <button className="key" onClick={() => turn(1)} aria-label="Girar a la derecha">
            <Glyph name="right" size={12} />
          </button>
        </div>
      </div>

      <div className="p01-side">
        <Window title="render_mode.cfg" icon={icon('cubo-3d')} tone="lime">
          <div className="modes" role="radiogroup" aria-label="Render mode">
            {MODES.map((m) => (
              <button key={m.id} role="radio" className="key" aria-checked={mode === m.id} aria-pressed={mode === m.id} onClick={() => { setMode(m.id); sfx('whoosh') }}>
                {m.label}
              </button>
            ))}
          </div>
          <p className="hint mono">
            <Glyph name="play" size={9} /> Click the player: Human.exe / ASCII
          </p>
        </Window>
        <Window title="emotes" icon={icon('control')} sunken>
          <ul className="emotes">
            {EMOTES.map((e) => (
              <li key={e}>
                <button aria-pressed={clip === e} onClick={() => pick(e)}>
                  <img src={`/os/poses/pixel/${POSE_THUMB[e]}.png`} alt="" />
                  <span className="px">{e}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="emote-foot px">
            <Glyph name="left" size={9} /> Elige una pose <Glyph name="right" size={9} />
          </p>
        </Window>
      </div>
      <a className="p01-next px" href="#about-me">
        {t({ en: 'Scroll · about me', es: 'Baja · sobre mí' })} <Glyph name="down" size={10} />
      </a>
    </div>
  )
}

/* ───────────────────────── About me (editorial overlay) ───────────────────────── */
const MOMENTS = [
  {
    id: 'height',
    pre: '¡Hey! Soy Marco Emilio Higuita, también conocido en internet como EMIACHE.',
    head: ['5 ft de altura,', '10 ft de creatividad.'],
  },
  {
    id: 'intro',
    body: [
      ['Soy '],
      ['diseñador interactivo', 1],
      [', '],
      ['artista digital', 1],
      [' y un '],
      ['curioso por naturaleza', 1],
      [' que disfruta mezclando arte, diseño y tecnología.'],
    ] as [string, number?][],
  },
  {
    id: 'disciplines',
    body: [
      ['Mi trabajo va desde la creación de '],
      ['identidades visuales', 1],
      [', '],
      ['ilustraciones', 1],
      [' y '],
      ['piezas gráficas', 1],
      [' hasta la '],
      ['dirección de arte', 1],
      [', la '],
      ['animación', 1],
      [', la '],
      ['programación creativa', 1],
      [' y el desarrollo de '],
      ['experiencias interactivas e inmersivas', 1],
      ['. Incluso puedo ser '],
      ['estilista', 1],
      [' de vez en cuando, porque la moda también es una de mis grandes pasiones.'],
    ] as [string, number?][],
  },
  {
    id: 'close',
    body: [['Me gusta experimentar, descubrir nuevas formas de crear y hacer cosas que no solo se vean bien, sino que también provoquen algo.']] as [string, number?][],
    head: ['Mi creatividad tiene muchos formatos y, por suerte, ninguno es definitivo.'],
  },
]

function Moment({ m, i, p, reduced }: { m: (typeof MOMENTS)[number]; i: number; p: MotionValue<number>; reduced: boolean }) {
  const span = 1 / MOMENTS.length
  const a = i * span
  const last = i === MOMENTS.length - 1
  const inA = a + 0.012, inB = a + 0.06
  const outA = a + span - 0.06, outB = a + span - 0.012
  const opacity = useTransform(p, [inA, inB, outA, outB], [i === 0 ? 1 : 0, 1, 1, last ? 1 : 0])
  const y = useTransform(p, [inA, inB, outA, outB], [i === 0 ? '0vh' : '6vh', '0vh', '0vh', last ? '0vh' : '-6vh'])
  const vis = useTransform(opacity, (o) => (o < 0.01 ? 'hidden' : 'visible'))
  const [on, setOn] = useState(false)
  useMotionValueEvent(p, 'change', (v) => setOn(v >= a - 0.02 && v < a + span + 0.01))
  return (
    <motion.article className={`moment m-${m.id}` + (on ? ' on' : '')} style={reduced ? undefined : { opacity, y, visibility: vis }}>
      {'pre' in m && m.pre && <p className="m-pre">{m.pre}</p>}
      {m.id === 'height' && m.head && (
        <h2 className="m-height">
          <span className="ft5">{m.head[0]}</span>
          <span className="ft10">{m.head[1]}</span>
          <span className="ruler" aria-hidden="true">
            {Array.from({ length: 11 }, (_, k) => (
              <i key={k} data-ft={k} />
            ))}
          </span>
        </h2>
      )}
      {'body' in m && m.body && (
        <p className="m-body">
          {m.body.map(([w, hot], k) =>
            hot ? (
              <mark key={k} style={{ transitionDelay: `${k * 45}ms` }}>
                {w}
              </mark>
            ) : (
              <span key={k}>{w}</span>
            ),
          )}
        </p>
      )}
      {m.id === 'close' && m.head && <h2 className="m-close">{m.head[0]}</h2>}
    </motion.article>
  )
}

function AboutLayer({ p, active }: { p: MotionValue<number>; active: boolean }) {
  const reduced = useReducedMotion()
  const bar = useTransform(p, [0, 1], ['0%', '100%'])
  return (
    <div className="about-win" id="about-me">
      <div className="win-title about-title">
        <img className="ico" src={icon('lapiz')} alt="" />
        <span className="t">My Profile — about_me.txt</span>
        <span className="mono about-meter" aria-hidden="true">
          <motion.i style={{ width: bar }} />
        </span>
      </div>
      <div className="about-body">
        <AsciiField className="about-ascii" color="#7f8cff" opacity={0.28} reduced={reduced} />
        <div className="about-text">
          {MOMENTS.map((m, i) => (
            <Moment key={m.id} m={m} i={i} p={p} reduced={reduced} />
          ))}
        </div>
        <div className="about-scene">
          <SceneSlot fallback={<img className="about-poster" src="/os/poses/pixel/yeah.png" alt="" />}>
            <MacSessionScene active={active} reduced={reduced} />
          </SceneSlot>
          <span className="px about-cap">Mac Session · Rimax Rock</span>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── Section: hero → about ───────────────────────── */
export function ProfileSection() {
  const track = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  // 0 → .16: hero · .16 → .32: the about window opens over it · .32 → 1: editorial moments
  const open = useTransform(scrollYProgress, [0.12, 0.3], [0, 1], { clamp: true })
  const clip = useTransform(open, (o) => {
    const e = 1 - Math.pow(1 - o, 3)
    const top = 56 * (1 - e)
    const side = 30 * (1 - e)
    return `inset(${top}% ${side}% ${Math.max(0, 6 * (1 - e))}% ${side}% round ${10 * (1 - e)}px)`
  })
  const aboutOpacity = useTransform(open, [0, 0.04], [0, 1])
  const heroScale = useTransform(open, [0, 1], [1, 0.9])
  const heroDim = useTransform(open, [0, 1], [1, 0.35])
  const heroBlur = useTransform(open, [0, 1], ['blur(0px)', 'blur(3px)'])
  const story = useTransform(scrollYProgress, [0.3, 0.98], [0, 1], { clamp: true })
  const [phase, setPhase] = useState<'hero' | 'about'>('hero')
  useMotionValueEvent(open, 'change', (o) => setPhase(o > 0.92 ? 'about' : 'hero'))
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting))
    if (track.current) io.observe(track.current)
    return () => io.disconnect()
  }, [])

  if (reduced) {
    return (
      <section id="profile" className="profile-static">
        <div className="p01-pin static">
          <PlayerOne active={inView} />
        </div>
        <div className="about-static">
          <AboutLayer p={story} active={inView} />
        </div>
      </section>
    )
  }
  return (
    <section id="profile" ref={track} className="profile-track">
      <div className="p01-pin">
        <motion.div className="p01-layer" style={{ scale: heroScale, opacity: heroDim, filter: heroBlur }}>
          <PlayerOne active={inView && phase === 'hero'} />
        </motion.div>
        <motion.div className="about-layer" style={{ clipPath: clip, opacity: aboutOpacity }}>
          <AboutLayer p={story} active={inView && phase === 'about'} />
        </motion.div>
      </div>
    </section>
  )
}
