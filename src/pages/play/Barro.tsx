import { useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ScrollParagraph } from '../../components/About'
import { useLang, useT, type L } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/prefs'
import { Glyph } from '../../net/Glyph'
import { fileOf, NextFile, storyBeats } from './shared'

const YT = '26S9rTLD-eY'
const CANVA = 'https://canva.link/c0zc6uns98uemwv'
/** Set when the .apk is hosted (GitHub Releases or Drive). */
const APK_URL = ''

const PAPER = '#e7e1d8'
const CLAY = '#a35f36'
const EARTH = '#241712'

/* ---------- tiny synth: ocarina + drums, only on a click ---------- */
let ctx: AudioContext | null = null
const ac = () => (ctx ??= new AudioContext())
function ocarina(freq: number) {
  const c = ac()
  const t = c.currentTime
  const o = c.createOscillator()
  const g = c.createGain()
  const lfo = c.createOscillator()
  const lg = c.createGain()
  o.type = 'sine'
  o.frequency.value = freq
  lfo.frequency.value = 5.2
  lg.gain.value = freq * 0.012
  lfo.connect(lg).connect(o.frequency)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.22, t + 0.08)
  g.gain.exponentialRampToValueAtTime(0.001, t + 1.4)
  o.connect(g).connect(c.destination)
  o.start(t)
  lfo.start(t)
  o.stop(t + 1.5)
  lfo.stop(t + 1.5)
}
function drum(freq: number) {
  const c = ac()
  const t = c.currentTime
  const o = c.createOscillator()
  const g = c.createGain()
  o.frequency.setValueAtTime(freq * 2.2, t)
  o.frequency.exponentialRampToValueAtTime(freq, t + 0.12)
  g.gain.setValueAtTime(0.7, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.6)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + 0.65)
  // skin slap
  const buf = c.createBuffer(1, c.sampleRate * 0.08, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const n = c.createBufferSource()
  const bp = c.createBiquadFilter()
  const ng = c.createGain()
  n.buffer = buf
  bp.type = 'bandpass'
  bp.frequency.value = freq * 8
  ng.gain.value = 0.35
  n.connect(bp).connect(ng).connect(c.destination)
  n.start(t)
}

/* ---------- copy (from the Canva deck) ---------- */
const S = {
  kicker: { en: 'Immersive experience · Tairona culture', es: 'Experiencia inmersiva · Cultura tairona' },
  q1: {
    en: 'Did you know the Tairona built entire cities in the middle of the Sierra Nevada long before the Spanish arrived?',
    es: '¿Sabían que los taironas construyeron ciudades enteras en medio de la Sierra Nevada mucho antes de la llegada de los españoles?',
  },
  q2: {
    en: 'The Tairona saw nature as a sacred space, connected with their community and their spirituality.',
    es: 'Los taironas veían la naturaleza como un espacio sagrado, conectado con su comunidad y espiritualidad.',
  },
  q3: {
    en: 'Clay was essential to Tairona culture, used in daily life as much as in craft and ceremony.',
    es: 'El barro era esencial en la cultura tairona, usado tanto en la vida cotidiana como en procesos artesanales y ceremoniales.',
  },
  concept: { en: 'The concept', es: 'Concepto experiencia' },
  conceptBody: {
    en: 'The experience proposes an ascent through Tairona territory in the Sierra Nevada, divided into three levels. Climb with it.',
    es: 'La experiencia propone un ascenso por el territorio tairona en la Sierra Nevada, dividido en tres niveles. Sube con ella.',
  },
  making: { en: 'Making the experience', es: 'Creación de la experiencia' },
  makingBody: {
    en: 'Built in Unity, with each level as its own scene, then tested on Meta Quest in the lab.',
    es: 'Construida en Unity, con cada nivel como su propia escena, y probada en Meta Quest en el laboratorio.',
  },
  questCap: { en: 'Testing on Meta Quest', es: 'Probando en Meta Quest' },
  icons: { en: 'The iconography', es: 'La iconografía' },
  iconsBody: {
    en: 'Five figures drawn for the experience, in the language of Tairona goldwork and pottery: a sun crown, spirals and bands.',
    es: 'Cinco figuras dibujadas para la experiencia, en el lenguaje de la orfebrería y la cerámica tairona: corona solar, espirales y bandas.',
  },
  docs: { en: 'Full deck on Canva', es: 'Presentación completa en Canva' },
  apk: { en: 'Download for Meta Quest (.apk)', es: 'Descargar para Meta Quest (.apk)' },
  apkSoon: { en: 'APK download coming soon', es: 'Descarga del APK pronto' },
  credits: {
    en: 'Made with Medialab and Ossinissa, planned for exhibition at EAFIT University. My part: experience design in Unity, the interactions of each zone and the visual language.',
    es: 'Hecha con Medialab y Ossinissa, pensada para exhibirse en la Universidad EAFIT. Mi parte: diseño de la experiencia en Unity, las interacciones de cada zona y el lenguaje visual.',
  },
  tryOcarina: { en: 'Blow the ocarina: tap its holes', es: 'Sopla la ocarina: toca sus agujeros' },
  tryVessel: { en: 'Shape the vessel: drag across it', es: 'Moldea la vasija: arrástrala con el dedo' },
  tryDrums: { en: 'Play the drums', es: 'Toca los tambores' },
}

const ICONS: { src: string; name: L }[] = [
  { src: '/barro/icon-1.svg', name: { en: 'The painter · daily life', es: 'El pintor · vida cotidiana' } },
  { src: '/barro/icon-2.svg', name: { en: 'The potter · the vessel', es: 'El alfarero · la vasija' } },
  { src: '/barro/icon-3.svg', name: { en: 'The drummer · the festival', es: 'El tamborero · el festival' } },
  { src: '/barro/icon-4.svg', name: { en: 'The visitor · in VR', es: 'El visitante · en VR' } },
  { src: '/barro/icon-5.svg', name: { en: 'The figure · ceremony', es: 'La figura · ceremonia' } },
]

/* ---------- interactions ---------- */
function Ocarina() {
  const notes = [392, 440, 523.25, 587.33, 659.25]
  const [hit, setHit] = useState<number | null>(null)
  return (
    <div className="relative mx-auto aspect-[5/3] w-full max-w-sm">
      <svg viewBox="0 0 250 150" className="h-full w-full drop-shadow-xl">
        <ellipse cx="125" cy="85" rx="110" ry="55" fill="#b9774a" />
        <ellipse cx="125" cy="80" rx="104" ry="48" fill="#c98a5c" />
        <path d="M30,70 Q10,40 40,30" stroke="#b9774a" strokeWidth="18" fill="none" strokeLinecap="round" />
        <path d="M60,95 Q125,120 190,95" stroke="#8d4f2b" strokeWidth="4" fill="none" strokeDasharray="2 8" />
      </svg>
      {notes.map((f, i) => (
        <button
          key={f}
          aria-label={`Note ${i + 1}`}
          onPointerDown={() => {
            ocarina(f)
            setHit(i)
            setTimeout(() => setHit(null), 300)
          }}
          className="absolute h-[16%] w-[10%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4a2512] shadow-inner transition-transform"
          style={{ left: `${30 + i * 11}%`, top: `${48 + Math.sin(i) * 6}%`, transform: `translate(-50%,-50%) scale(${hit === i ? 0.8 : 1})` }}
        />
      ))}
    </div>
  )
}

function Vessel() {
  // radii at 6 heights, top to bottom
  const [r, setR] = useState([34, 26, 58, 74, 62, 38])
  const H = 300
  const W = 260
  const cx = W / 2
  const ys = r.map((_, i) => 30 + (i * (H - 60)) / (r.length - 1))
  const side = (sign: 1) => {
    const pts = r.map((v, i) => [cx + sign * v, ys[i]] as const)
    let d = `M${pts[0][0]},${pts[0][1]}`
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      const my = (y0 + y1) / 2
      d += ` C${x0},${my} ${x1},${my} ${x1},${y1}`
    }
    return d
  }
  const path = `${side(1)} L${cx - r[r.length - 1]},${ys[ys.length - 1]}`
  // build closed outline: right side down, bottom across, left side up
  const leftPts = r.map((v, i) => [cx - v, ys[i]] as const).reverse()
  let back = ''
  for (let i = 1; i < leftPts.length; i++) {
    const [x0, y0] = leftPts[i - 1]
    const [x1, y1] = leftPts[i]
    const my = (y0 + y1) / 2
    back += ` C${x0},${my} ${x1},${my} ${x1},${y1}`
  }
  const outline = `${path}${back} Z`
  const drag = (e: RPointerEvent<SVGSVGElement>) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * W
    const y = ((e.clientY - box.top) / box.height) * H
    let k = 0
    ys.forEach((yy, i) => {
      if (Math.abs(yy - y) < Math.abs(ys[k] - y)) k = i
    })
    const nr = Math.max(14, Math.min(110, Math.abs(x - cx)))
    setR((old) => old.map((v, i) => (i === k ? nr : i === k - 1 || i === k + 1 ? v + (nr - v) * 0.25 : v)))
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-xs cursor-ew-resize touch-none" onPointerMove={drag} onPointerDown={drag}>
      <defs>
        <clipPath id="vessel">
          <path d={outline} />
        </clipPath>
        <linearGradient id="clay" x1="0" x2="1">
          <stop offset="0" stopColor="#7d4123" />
          <stop offset=".45" stopColor="#c98a5c" />
          <stop offset="1" stopColor="#6d3820" />
        </linearGradient>
      </defs>
      <ellipse cx={cx} cy={H - 22} rx="110" ry="12" fill="#000" opacity=".18" />
      <path d={outline} fill="url(#clay)" />
      <g clipPath="url(#vessel)" stroke="#3b1d0e" strokeWidth="5" fill="none" opacity=".8">
        <path d={`M0,${ys[2]} q16,-14 32,0 t32,0 t32,0 t32,0 t32,0 t32,0 t32,0 t32,0 t32,0`} />
        <path d={`M0,${ys[3] + 14} H${W}`} strokeDasharray="1 14" strokeLinecap="round" strokeWidth="10" />
        <path d={`M0,${ys[4] + 4} H${W}`} />
      </g>
      <ellipse cx={cx} cy={ys[0]} rx={r[0]} ry={r[0] * 0.18} fill="#4a2512" />
    </svg>
  )
}

function Drums() {
  const [hit, setHit] = useState<number | null>(null)
  const sizes = [
    { f: 70, w: 'w-32 md:w-40', h: 'h-36 md:h-44' },
    { f: 110, w: 'w-24 md:w-32', h: 'h-28 md:h-36' },
    { f: 160, w: 'w-20 md:w-24', h: 'h-24 md:h-28' },
  ]
  return (
    <div className="flex items-end justify-center gap-3">
      {sizes.map((s, i) => (
        <button
          key={i}
          aria-label={`Drum ${i + 1}`}
          onPointerDown={() => {
            drum(s.f)
            setHit(i)
            setTimeout(() => setHit(null), 160)
          }}
          className={`${s.w} ${s.h} relative transition-transform ${hit === i ? 'scale-95' : 'hover:-translate-y-1'}`}
        >
          <span className="absolute inset-x-0 top-0 h-[22%] rounded-[50%] bg-[#e9d6b4] ring-4 ring-[#5a2e17]" />
          <span
            className="absolute inset-x-[6%] top-[11%] bottom-0 rounded-b-[40%] bg-[#8d4f2b]"
            style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 14px, #5a2e17 14px 18px)' }}
          />
        </button>
      ))}
    </div>
  )
}

const ZONES = [
  {
    n: '01',
    id: 'baja',
    name: { en: 'Lower zone', es: 'Zona baja' },
    theme: { en: 'Daily life', es: 'Vida cotidiana' },
    body: {
      en: 'The lower zone recreates Tairona daily life: the user explores homes in the Sierra Nevada and interacts with objects such as vessels and ocarinas to understand how they lived the territory.',
      es: 'La zona baja recrea la vida cotidiana tairona, donde el usuario explora viviendas en la Sierra Nevada e interactúa con objetos como vasijas y ocarinas para entender su forma de habitar el territorio.',
    },
    icon: '/barro/icon-1.svg',
    bg: PAPER,
    fg: EARTH,
    try: S.tryOcarina,
    Widget: Ocarina,
  },
  {
    n: '02',
    id: 'media',
    name: { en: 'Middle zone', es: 'Zona media' },
    theme: { en: 'Craft & ceremony', es: 'Artesanía y ceremonia' },
    body: {
      en: 'The middle zone goes deeper into craft and ceremony: the user discovers masks and the use of gold, and takes part in a mini interaction to understand how a vessel is made.',
      es: 'La zona media profundiza en la dimensión artesanal y ceremonial, donde el usuario descubre máscaras, el uso del oro y participa en una mini interacción para comprender la creación de una vasija.',
    },
    icon: '/barro/icon-2.svg',
    bg: CLAY,
    fg: '#fbf3ea',
    try: S.tryVessel,
    Widget: Vessel,
  },
  {
    n: '03',
    id: 'alta',
    name: { en: 'Upper zone', es: 'Zona alta' },
    theme: { en: 'Community & celebration', es: 'Comunidad y fiesta' },
    body: {
      en: 'The upper zone is a communal, festive space in the central plaza, where the user witnesses the Maize Festival and the celebratory side of Tairona culture, and can play the drums and their sounds.',
      es: 'La zona alta presenta un espacio comunitario y festivo en la plaza central, donde el usuario presencia el Festival del Maíz y la dimensión celebrativa de la cultura tairona. Podrá interactuar con tambores y sus sonidos.',
    },
    icon: '/barro/icon-3.svg',
    bg: EARTH,
    fg: '#efe6da',
    try: S.tryDrums,
    Widget: Drums,
  },
]

/** Mountain with a dot that climbs as you scroll the three zones. */
function Ascent({ progress }: { progress: ReturnType<typeof useSpring> }) {
  const cy = useTransform(progress, [0, 1], [180, 26])
  const cx = useTransform(progress, [0, 0.33, 0.66, 1], [20, 52, 70, 80])
  return (
    <svg viewBox="0 0 100 200" className="h-[42vh] w-auto">
      <path d="M0,200 L20,180 L35,150 L52,120 L60,95 L70,70 L80,26 L90,60 L100,90 L100,200 Z" fill="currentColor" opacity=".14" />
      <path d="M20,180 L35,150 L52,120 L60,95 L70,70 L80,26" stroke="currentColor" strokeWidth="1.2" fill="none" strokeDasharray="2 3" opacity=".6" />
      {[
        [20, 180, '01'],
        [60, 95, '02'],
        [80, 26, '03'],
      ].map(([x, y, n]) => (
        <g key={n as string}>
          <circle cx={x as number} cy={y as number} r="2.4" fill="currentColor" />
          <text x={(x as number) + 5} y={(y as number) + 1.5} fontSize="6" fill="currentColor" className="font-mono">
            {n}
          </text>
        </g>
      ))}
      <motion.circle cx={cx} cy={cy} r="5" fill="#f2b632" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export default function Barro() {
  const t = useT()
  const reduced = useReducedMotion()
  const zones = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: zones, offset: ['start center', 'end center'] })
  const climb = useSpring(scrollYProgress, { stiffness: 80, damping: 20 })
  const ascentColor = useTransform(scrollYProgress, [0, 0.3, 0.36, 0.63, 0.7, 1], [EARTH, EARTH, '#fbf3ea', '#fbf3ea', '#efe6da', '#efe6da'])
  const { scrollYProgress: heroP } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const vrY = useTransform(heroP, [0, 1], ['0%', '-40%'])
  const titleScale = useTransform(heroP, [0, 1], [1, 1.25])
  const lang = useLang()
  const f = fileOf('barro-ancestral')
  const beats = storyBeats(f.story[lang], [[0], [1], [2], [3, 4]])

  return (
    <article style={{ background: PAPER, color: EARTH }}>
      {/* HERO */}
      <section ref={hero} className="relative flex min-h-dvh flex-col overflow-hidden px-4 pt-28 pb-8 md:px-6" style={{ background: EARTH, color: '#efe6da' }}>
        <div
          className="pointer-events-none absolute inset-0 opacity-30 mix-blend-overlay"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, #c98a5c 0, transparent 45%), radial-gradient(circle at 80% 80%, #6e8b4a 0, transparent 40%)' }}
        />
        <div className="relative flex items-start justify-between gap-6">
          <p className="label opacity-70">
            <span className="font-mono normal-case">{f.file}</span>
            <br />
            {t(f.type)}
          </p>
          <p className="label text-right opacity-70">
            {t(S.kicker)}
            <br />
            {t(f.tags)}
          </p>
        </div>
        <motion.img
          src="/barro/icon-4.svg"
          alt=""
          style={{ y: reduced ? 0 : vrY }}
          className="pointer-events-none absolute top-[16%] left-1/2 w-[46vw] max-w-[420px] -translate-x-1/2 opacity-90 invert"
        />
        <motion.h1
          style={{ scale: reduced ? 1 : titleScale }}
          className="relative mt-auto origin-bottom-left text-[clamp(4rem,15.5vw,15rem)] leading-[0.82] font-black tracking-[-0.055em]"
        >
          BARRO
          <br />
          ANCESTRAL
        </motion.h1>
        <div className="relative mt-6 flex justify-between gap-6">
          <div className="flex gap-2">
            {ICONS.slice(0, 3).map((i) => (
              <img key={i.src} src={i.src} alt="" className="h-10 w-10 invert md:h-12 md:w-12" />
            ))}
          </div>
          <p className="label flex items-center gap-2 self-end opacity-70">
            {t(f.hook)} <Glyph name="down" size={10} />
          </p>
        </div>
      </section>

      {/* STORY: the guide text, word by word, like a voice in the dark */}
      <section className="px-4 pt-[14vh] md:px-6">
        <p className="label" style={{ color: CLAY }}>{t(f.micro[0])}</p>
        <h2 className="mt-4 max-w-6xl text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.88] font-black tracking-tighter uppercase">{t(f.title)}</h2>
      </section>
      <section className="space-y-[16vh] px-4 py-[16vh] md:px-6">
        {beats.map((q, i) => (
          <div key={i} className={`max-w-5xl ${i % 2 === 1 ? 'md:ml-auto' : ''}`}>
            <p className="label mb-4" style={{ color: CLAY }}>
              0{i + 1} / 0{beats.length}
            </p>
            <ScrollParagraph text={q} className="text-[clamp(1.6rem,3.6vw,3.4rem)] leading-[1.1] font-semibold tracking-tight" />
          </div>
        ))}
        <p className="text-center font-mono text-sm tracking-widest uppercase opacity-60">{t(f.micro[1])}</p>
      </section>

      {/* CONCEPT */}
      <section className="px-4 pb-16 md:px-6">
        <h2 className="text-[clamp(3rem,10vw,9rem)] leading-[0.85] font-black tracking-tighter uppercase">{t(S.concept)}</h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed md:text-xl">{t(S.conceptBody)}</p>
      </section>

      {/* ZONES with the climbing marker */}
      <div ref={zones} className="relative">
        <motion.div style={{ color: ascentColor }} className="pointer-events-none absolute inset-y-0 right-4 z-10 hidden lg:block">
          <div className="sticky top-[20vh]">
            <Ascent progress={climb} />
          </div>
        </motion.div>
        {ZONES.map((z) => (
          <section key={z.id} id={`zona-${z.id}`} className="relative overflow-hidden px-4 py-24 md:px-6 lg:pr-56" style={{ background: z.bg, color: z.fg }}>
            <img src={z.icon} alt="" className={`pointer-events-none absolute -bottom-10 -left-10 w-[50vw] max-w-[520px] opacity-[0.07] ${z.id === 'baja' ? '' : 'invert'}`} />
            <div className="relative grid gap-12 md:grid-cols-[1fr_1.1fr] md:items-center">
              <div>
                <p className="label opacity-70">
                  Lv.{z.n} · {t(z.theme)}
                </p>
                <h3 className="mt-2 text-[clamp(3.2rem,9vw,8rem)] leading-[0.85] font-black tracking-tighter uppercase">{t(z.name)}</h3>
                <p className="mt-6 max-w-lg text-lg leading-relaxed opacity-90">{t(z.body)}</p>
                <div className="mt-10 rounded-3xl p-6 ring-1 ring-current/15" style={{ background: 'color-mix(in srgb, currentColor 6%, transparent)' }}>
                  <p className="label mb-4 opacity-70">{t(z.try)}</p>
                  <z.Widget />
                </div>
              </div>
              <div className="relative">
                <motion.figure
                  initial={{ opacity: 0, y: 60, rotate: 2 }}
                  whileInView={{ opacity: 1, y: 0, rotate: -1.5 }}
                  viewport={{ once: true, margin: '-15%' }}
                  className="overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-black/20"
                >
                  <div className="flex items-center gap-1.5 bg-[#2b2b2b] px-3 py-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                    <span className="ml-3 font-mono text-[11px] text-white/60">Unity · {t(z.name)}</span>
                  </div>
                  <img src={`/barro/unity-${z.id}.webp`} alt={`Unity scene, ${t(z.name)}`} loading="lazy" className="aspect-[2.27] w-full object-cover" />
                </motion.figure>
                <motion.img
                  src={`/barro/hands-${z.id}.webp`}
                  alt=""
                  initial={{ opacity: 0, y: 40, rotate: -10 }}
                  whileInView={{ opacity: 1, y: 0, rotate: -4 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 }}
                  className="absolute -bottom-16 -left-6 w-40 rounded-2xl md:w-52"
                  style={{ background: PAPER }}
                />
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* MAKING OF */}
      <section className="px-4 py-24 md:px-6" style={{ background: '#0d0907', color: '#efe6da' }}>
        <div className="grid gap-6 md:grid-cols-[1fr_2fr] md:items-end">
          <div>
            <h2 className="text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.9] font-black tracking-tighter uppercase">{t(S.making)}</h2>
            <p className="mt-4 max-w-md leading-relaxed opacity-75">{t(S.makingBody)}</p>
          </div>
          <div className="relative aspect-video overflow-hidden rounded-2xl ring-1 ring-white/10">
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${YT}?rel=0`}
              title="Barro Ancestral VR"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>
        <figure className="mt-10 grid gap-4 md:grid-cols-[2fr_1fr] md:items-end">
          <img src="/barro/quest-test.webp" alt={t(S.questCap)} loading="lazy" className="w-full rounded-2xl" />
          <figcaption className="label flex items-center gap-2 opacity-60"><Glyph name="dot" size={10} /> {t(S.questCap)}</figcaption>
        </figure>
        <div className="mt-10 flex flex-wrap gap-2">
          <a href={CANVA} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#efe6da] px-5 py-2.5 font-medium text-[#0d0907] hover:bg-white">
            {t(f.link!.label)} <Glyph name="ext" size={10} />
          </a>
          {APK_URL ? (
            <a href={APK_URL} className="rounded-full px-5 py-2.5 font-medium text-white" style={{ background: CLAY }}>
              <Glyph name="down" size={10} /> {t(S.apk)}
            </a>
          ) : (
            <span className="rounded-full border border-dashed border-white/30 px-5 py-2.5 opacity-60">{t(S.apkSoon)}</span>
          )}
        </div>
      </section>

      {/* ICONOGRAPHY */}
      <section className="px-4 py-24 md:px-6">
        <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.9] font-black tracking-tighter uppercase">{t(S.icons)}</h2>
            <p className="mt-4 max-w-md leading-relaxed opacity-75">{t(S.iconsBody)}</p>
            <p className="mt-6 max-w-md text-sm leading-relaxed opacity-60">{t(S.credits)}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {ICONS.map((ic, i) => (
              <motion.figure
                key={ic.src}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ rotate: [-3, 3, -2, 0], transition: { duration: 0.5 } }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className={`rounded-3xl bg-white/50 p-5 ${i === 3 ? 'text-white' : ''}`}
                style={i === 3 ? { background: CLAY } : undefined}
              >
                <img src={ic.src} alt={t(ic.name)} loading="lazy" className={`mx-auto aspect-square w-full object-contain ${i === 3 ? 'invert' : ''}`} />
                <figcaption className="label mt-3 opacity-70">{t(ic.name)}</figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      <NextFile slug="barro-ancestral" style={{ background: EARTH, color: '#efe6da' }} />
    </article>
  )
}
