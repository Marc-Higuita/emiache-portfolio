import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { useLang, useT, type L } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/prefs'
import { Glyph } from '../../net/Glyph'
import { fileOf, NextFile, storyBeats } from './shared'

const DeviceScene = lazy(() => import('../../three/DeviceScene'))

const URL = 'https://pelotonsync.vercel.app/'
const ASPHALT = '#121411'
const VOLT = '#CCFF00'

/** Light page (user asked for white, not dark): paper, ink and an olive that reads on white. */
const PAPER = '#ffffff'
const MIST = '#f3f5ef'
const OLIVE = '#5f7d00'

/** The "chained peloton" mark, built from the brand manual's geometry. */
function Logo({ size = 200, animate = true }: { size?: number; animate?: boolean }) {
  return (
    <svg viewBox="4 24 136 72" width={size} height={(size * 72) / 136} aria-label="PelotonSync logo">
      <motion.circle cx="72" cy="60" r="26" fill="none" stroke="#A9ADA6" strokeWidth="9" initial={animate ? { x: -60, opacity: 0 } : false} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.25, type: 'spring' }} />
      <motion.circle cx="40" cy="60" r="26" fill="none" stroke="#4F534E" strokeWidth="9" initial={animate ? { x: -60, opacity: 0 } : false} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1, type: 'spring' }} />
      <motion.circle
        cx="104"
        cy="60"
        r="28"
        fill={VOLT}
        stroke={ASPHALT}
        strokeWidth="6"
        initial={animate ? { y: -60, opacity: 0 } : false}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.45, type: 'spring', stiffness: 300, damping: 8 }}
      />
    </svg>
  )
}

/** Grega: the volt glass mascot. Follows the pointer with its eyes, jumps on click. */
function Grega() {
  const ref = useRef<HTMLButtonElement>(null)
  const [eye, setEye] = useState({ x: 0, y: 0 })
  const [jump, setJump] = useState(0)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const b = ref.current?.getBoundingClientRect()
      if (!b) return
      const dx = e.clientX - (b.left + b.width / 2)
      const dy = e.clientY - (b.top + b.height / 2)
      const d = Math.max(1, Math.hypot(dx, dy))
      setEye({ x: (dx / d) * 9, y: (dy / d) * 7 })
    }
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])
  return (
    <motion.button
      ref={ref}
      key={jump}
      onClick={() => setJump((j) => j + 1)}
      animate={jump ? { y: [0, -60, 0], scaleY: [1, 1.08, 0.9, 1] } : {}}
      transition={{ duration: 0.6 }}
      aria-label="Grega"
      className="relative mx-auto block h-44 w-44 rounded-full"
      style={{
        background: `radial-gradient(circle at 35% 30%, #f6ffc2 0%, ${VOLT} 35%, rgba(150,200,0,.75) 75%)`,
        boxShadow: `inset 0 0 0 2px rgba(255,255,255,.6), 0 30px 60px -20px ${VOLT}`,
      }}
    >
      {[-22, 22].map((x) => (
        <span
          key={x}
          className="absolute top-[38%] h-9 w-4 rounded-full"
          style={{ left: `calc(50% + ${x}px - 8px + ${eye.x}px)`, transform: `translateY(${eye.y}px)`, background: ASPHALT }}
        />
      ))}
    </motion.button>
  )
}

const PILLARS: { id: string; name: L; color: string; body: L }[] = [
  {
    id: 'ruta',
    name: { en: 'Route', es: 'Ruta' },
    color: '#3FC8E4',
    body: {
      en: 'The route the coach left, with profile, weather per stretch, air quality and pollen. For an allergic rider, the pollen layer changes the start time.',
      es: 'La ruta que dejó el preparador, con perfil, clima por tramo, calidad del aire y polen. Para un ciclista alérgico, la capa de polen cambia la hora de salida.',
    },
  },
  {
    id: 'registro',
    name: { en: 'Log', es: 'Registro' },
    color: VOLT,
    body: {
      en: 'Daily check-in, the meals of the plan, one-tap hydration and photos of what you ate. No counting calories by hand.',
      es: 'Check-in diario, comidas del plan, hidratación con un toque y fotos de lo que comió. Sin contar calorías a mano.',
    },
  },
  {
    id: 'rendimiento',
    name: { en: 'Performance', es: 'Rendimiento' },
    color: '#FF6A2B',
    body: {
      en: 'Normalised power, W/kg, cadence, left/right balance, HRV and a monthly heat map of fatigue and progress.',
      es: 'Potencia normalizada, W/kg, cadencia, balance izquierda/derecha, VFC y un mapa de calor mensual de fatiga y mejora.',
    },
  },
  {
    id: 'agenda',
    name: { en: 'Agenda & AI', es: 'Agenda e IA' },
    color: '#8E6BFF',
    body: {
      en: 'Training, appointments, medication, races and the anti-doping slot on one timeline, plus an assistant that reminds and answers.',
      es: 'Entrenos, citas, medicamentos, carreras y la franja antidopaje en una sola línea de tiempo, más un asistente que recuerda y responde.',
    },
  },
]

const DAY: { t: string; name: L; body: L }[] = [
  {
    t: '5:40',
    name: { en: 'Wake up · Check-in', es: 'Despertar · Registro' },
    body: {
      en: 'Grega asks how you woke up. Mood, sleep, stress, fatigue and pain on the Hooper scale (1–7), a validated tool to spot overload.',
      es: 'Grega pregunta cómo amaneció. Ánimo, sueño, estrés, fatiga y dolor en la escala de Hooper (1–7), una herramienta validada para detectar sobrecarga.',
    },
  },
  {
    t: '7:00',
    name: { en: 'Ride out · Route', es: 'Salir · Ruta' },
    body: {
      en: 'Intensity zones, weather per stretch, air quality and pollen. If something changes, you see it before leaving, not after getting wet.',
      es: 'Zonas de intensidad, clima por tramo, calidad del aire y polen. Si algo cambia, se ve antes de salir y no después de mojarse.',
    },
  },
  {
    t: '13:00',
    name: { en: 'Eat · Nutrition', es: 'Comer · Nutrición' },
    body: {
      en: 'The nutritionist sets energy and macros for the real load of the day. Weight shows as a trend, never as a daily goal.',
      es: 'La nutricionista asigna energía y macros según la carga real del día. El peso se ve en tendencia, nunca como meta diaria.',
    },
  },
  {
    t: '17:00',
    name: { en: 'Analyse · Data', es: 'Analizar · Datos' },
    body: {
      en: 'Watts, cadence and heart rate from the bike computer, crossed with the morning check-in: overtraining shows up before it arrives.',
      es: 'Vatios, cadencia y frecuencia cardíaca del ciclocomputador, cruzados con el check-in de la mañana: el sobreentrenamiento se ve antes de que llegue.',
    },
  },
  {
    t: '21:30',
    name: { en: 'Rest · Agenda', es: 'Descansar · Agenda' },
    body: {
      en: 'Night medication, doctor’s appointment, tomorrow’s anti-doping slot. Grega remembers, the rider sleeps with nothing pending.',
      es: 'Medicamento de la noche, cita médica, franja antidopaje del día siguiente. Grega lo recuerda y el ciclista se duerme sin pendientes.',
    },
  },
]

const S = {
  kicker: { en: 'UX/UI project · SAHG SAS × Higuita Monster', es: 'Proyecto UX/UI · SAHG SAS × Higuita Monster' },
  promise: { en: 'Your team, on your wheel.', es: 'Tu equipo, a rueda contigo.' },
  manifesto: {
    en: 'A pro cyclist spends 25 to 35 hours a week on the bike. When they finally get off, they become their own secretary: telling the doctor what hurts, the coach how they slept, the nutritionist what they ate and the anti-doping agency where they’ll be tomorrow. PelotonSync exists so the rider only has to do one thing: ride.',
    es: 'Un ciclista profesional pasa entre 25 y 35 horas a la semana sobre la bici. Cuando por fin se baja, le toca ser su propio secretario: contarle al médico qué le duele, al preparador cómo durmió, a la nutricionista qué comió y a la agencia antidopaje dónde va a estar mañana. PelotonSync existe para que el ciclista solo tenga que hacer una cosa: rodar.',
  },
  question: { en: 'Research question', es: 'Pregunta de investigación' },
  questionBody: {
    en: 'How can operational, performance, nutrition and logistics data be centralised in one platform for pro cyclists, improving the technical staff’s decisions and reducing friction for the athlete?',
    es: '¿Cómo centralizar la gestión de datos operativos, de rendimiento, nutrición y logística en una plataforma digital unificada para ciclistas profesionales, mejorando las decisiones del equipo técnico y reduciendo la fricción del deportista?',
  },
  pillars: { en: 'Four pillars, one colour each', es: 'Cuatro pilares, un color de aura cada uno' },
  day: { en: 'A day with PelotonSync', es: 'Un día con PelotonSync' },
  grega: { en: 'Grega, your domestique', es: 'Grega, tu gregario' },
  gregaBody: {
    en: 'The volt ball of the logo turned teammate: a liquid-glass sphere with pill eyes. Move the mouse and it follows you; click and it jumps. At night it goes quiet; in an alert it stops playing and shows “Call 123” first. Grega doesn’t diagnose.',
    es: 'La bola volt del logo convertida en compañero: una esfera de vidrio líquido con ojos en píldora. Mueve el mouse y te sigue con la mirada; haz clic y salta. De noche se calla; en una alerta deja de jugar y muestra primero «Llamar 123». Grega no diagnostica.',
  },
  logo: { en: 'Three circles, nine rounds', es: 'Tres círculos, nueve rondas' },
  logoBody: {
    en: 'The athlete ball in front, the peloton riding on its wheel, chain links for the staff, a loop with no end. It took nine rounds, from a geometric bike that felt generic to the approved “chained peloton”.',
    es: 'La bola del atleta adelante, el pelotón a rueda, eslabones de cadena para el staff, un aro sin principio ni fin. Fueron nueve rondas, de una bici geométrica que se sentía genérica al «pelotón encadenado» aprobado.',
  },
  caseStudy: { en: 'Case study', es: 'Caso de estudio' },
  caseBody: {
    en: 'Sergio Higuita, climber from Medellín, is the test case: he has been through five teams, and with each move part of his history stays behind. The core idea: the data belongs to the rider, not the team.',
    es: 'Sergio Higuita, escalador de Medellín, es el caso de prueba: ha pasado por cinco estructuras y con cada cambio parte de su historial se queda atrás. La idea central: el dato es del ciclista, no del equipo.',
  },
  visit: { en: 'Visit the site', es: 'Visitar el sitio' },
  power: { en: 'Switch screen on/off', es: 'Encender / apagar pantalla' },
  tryIt: { en: 'Ride it', es: 'Rodarla' },
  tryBody: { en: 'Tap the screen to load the live site, or open it in a new tab.', es: 'Toca la pantalla para cargar el sitio en vivo, o ábrelo en otra pestaña.' },
  more: { en: 'Also on the site', es: 'También en el sitio' },
}

const SUBPAGES: { href: string; name: L }[] = [
  { href: URL + 'marca', name: { en: 'Brand manual', es: 'Manual de marca' } },
  { href: URL + 'investigacion', name: { en: 'Research', es: 'Investigación' } },
  { href: URL + 'wireframe', name: { en: 'Wireframes', es: 'Wireframes' } },
  { href: URL + 'prototipo', name: { en: 'Hi-fi prototype', es: 'Prototipo de alta fidelidad' } },
]

/** The guide story as a sync log: each line connects as it scrolls in. */
function SyncLog({ beats, reduced }: { beats: string[]; reduced: boolean }) {
  return (
    <ol className="relative mx-auto max-w-5xl overflow-hidden rounded-[1.4rem] font-mono" style={{ background: PAPER, color: ASPHALT, boxShadow: `0 0 0 1px rgba(18,20,17,.12), 0 40px 80px -40px ${VOLT}` }}>
      <li className="flex items-center justify-between gap-4 border-b border-black/10 px-5 py-3 text-xs tracking-widest uppercase opacity-70">
        <span className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full" style={{ background: VOLT }} /> peloton.sync / log
        </span>
        <span>{beats.length} / {beats.length}</span>
      </li>
      {beats.map((b, i) => (
        <motion.li
          key={i}
          initial={reduced ? false : { opacity: 0.15 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-25% 0px' }}
          transition={{ duration: 0.5 }}
          className="relative grid gap-2 border-b border-black/5 px-5 py-6 md:grid-cols-[150px_1fr] md:px-8"
        >
          <span className="text-xs tracking-widest" style={{ color: OLIVE }}>
            [SYNC {String(i + 1).padStart(2, '0')}]
          </span>
          <p className="font-sans text-lg leading-relaxed font-light md:text-2xl">{b}</p>
          <motion.span
            className="absolute bottom-0 left-0 h-px"
            style={{ background: VOLT }}
            initial={reduced ? false : { width: '0%' }}
            whileInView={{ width: '100%' }}
            viewport={{ once: true, margin: '-25% 0px' }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </motion.li>
      ))}
    </ol>
  )
}

function Poster() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[2cqw]" style={{ background: PAPER, color: ASPHALT }}>
      <div className="w-[30cqw] [&>svg]:h-auto [&>svg]:w-full">
        <Logo size={420} animate={false} />
      </div>
      <p className="text-[7.5cqw] leading-none font-light tracking-tight">
        Peloton<b className="font-black">Sync</b>
      </p>
      <p className="text-[2.8cqw] opacity-70">Tu equipo, a rueda contigo.</p>
      <p className="mt-[1cqw] rounded-full px-[2.5cqw] py-[1.2cqw] text-[2.4cqw] font-bold" style={{ background: VOLT, color: ASPHALT }}>
        tap to ride · toca para rodar
      </p>
    </div>
  )
}

export default function PelotonSync() {
  const t = useT()
  const reduced = useReducedMotion()
  const [pillar, setPillar] = useState(0)
  const dayRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: dayRef, offset: ['start 0.7', 'end 0.6'] })
  const line = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  const lang = useLang()
  const f = fileOf('pelotonsync')
  const beats = storyBeats(f.story[lang], [[0, 1], [2], [3, 4], [5], [6], [7]])
  const pl = PILLARS[pillar]

  return (
    <article style={{ background: PAPER, color: ASPHALT }}>
      {/* HERO */}
      <section className="relative flex min-h-dvh flex-col overflow-hidden px-4 pt-28 pb-24 md:px-6">
        <motion.div
          className="pointer-events-none absolute top-1/3 right-[-10%] h-[60vw] w-[60vw] rounded-full blur-3xl"
          style={{ background: pl.color, opacity: 0.18 }}
          animate={reduced ? {} : { scale: [1, 1.1, 1] }}
          transition={{ duration: 6, repeat: Infinity }}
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
        <div className="relative mt-auto">
          <Logo size={240} animate={!reduced} />
          <h1 className="mt-6 text-[clamp(3.6rem,12vw,12rem)] leading-[0.85] tracking-[-0.05em]">
            <span className="font-light">Peloton</span>
            <span className="font-black" style={{ color: OLIVE }}>
              Sync
            </span>
          </h1>
          <p className="mt-4 text-2xl font-light md:text-4xl">
            {t(S.promise).split(',')[0]},<b className="font-bold">{t(S.promise).split(',').slice(1).join(',')}</b>
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-xs tracking-widest uppercase">
            <span className="rounded-full px-3 py-1.5" style={{ background: VOLT, color: ASPHALT }}>{t(f.micro[0])}</span>
            <span className="opacity-70">{t(f.hook)}</span>
          </div>
        </div>
      </section>

      {/* STORY: the guide text as a sync log */}
      <section className="px-4 py-24 md:px-6" style={{ background: `radial-gradient(70% 50% at 50% 0%, #f1ffc2 0%, ${PAPER} 70%)` }}>
        <p className="label text-center" style={{ color: OLIVE }}>{t(f.micro[1])}</p>
        <h2 className="mx-auto mt-4 mb-14 max-w-5xl text-center text-[clamp(2rem,5vw,4.6rem)] leading-[0.95] font-black tracking-tight">{t(f.title)}</h2>
        <SyncLog beats={beats} reduced={reduced} />
      </section>

      {/* MANIFESTO */}
      <section className="grid gap-10 px-4 py-24 md:grid-cols-[2fr_1fr] md:px-6">
        <p className="text-[clamp(1.5rem,3vw,2.6rem)] leading-snug font-light">{t(S.manifesto)}</p>
        <div className="flex flex-col justify-end">
          <p className="font-mono text-[clamp(4rem,10vw,9rem)] leading-none font-bold" style={{ color: OLIVE }}>
            25–35
          </p>
          <p className="label opacity-60">h / semana · h / week</p>
        </div>
      </section>

      {/* QUESTION */}
      <section className="px-4 py-16 md:px-6" style={{ background: VOLT, color: ASPHALT }}>
        <p className="label">{t(S.question)}</p>
        <p className="mt-4 max-w-5xl text-[clamp(1.6rem,3.6vw,3.4rem)] leading-[1.1] font-semibold tracking-tight">{t(S.questionBody)}</p>
      </section>

      {/* PILLARS */}
      <section className="px-4 py-24 md:px-6">
        <h2 className="text-3xl font-light tracking-tight md:text-5xl">{t(S.pillars)}</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-[1fr_1.2fr] md:items-center">
          <div className="flex flex-col gap-2">
            {PILLARS.map((x, i) => (
              <button
                key={x.id}
                onClick={() => setPillar(i)}
                onMouseEnter={() => setPillar(i)}
                className="flex items-center gap-4 rounded-2xl px-5 py-4 text-left text-2xl font-semibold transition md:text-4xl"
                style={{ background: i === pillar ? 'rgba(18,20,17,.06)' : 'transparent', opacity: i === pillar ? 1 : 0.45 }}
              >
                <span className="h-4 w-4 rounded-full" style={{ background: x.color, boxShadow: i === pillar ? `0 0 24px ${x.color}` : 'none' }} />
                {t(x.name)}
              </button>
            ))}
          </div>
          <div className="relative overflow-hidden rounded-[2rem] p-8 md:p-12" style={{ background: MIST }}>
            <motion.div className="pointer-events-none absolute -top-1/2 -right-1/4 h-[150%] w-[90%] rounded-full blur-3xl" animate={{ background: pl.color }} style={{ opacity: 0.35 }} />
            <AnimatePresence mode="wait">
              <motion.div key={pl.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="relative">
                <p className="label" style={{ color: pl.color }}>
                  0{pillar + 1} · {pl.color}
                </p>
                <p className="mt-4 text-xl leading-relaxed md:text-2xl">{t(pl.body)}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* DAY */}
      <section className="px-4 py-24 md:px-6" style={{ background: MIST, color: ASPHALT }}>
        <h2 className="text-3xl font-light tracking-tight md:text-5xl">
          {t(S.day).split(' ').slice(0, -1).join(' ')} <b className="font-black">{t(S.day).split(' ').slice(-1)}</b>
        </h2>
        <div ref={dayRef} className="relative mt-14 ml-3 border-l-2 border-black/10 pl-8 md:ml-6">
          <motion.div className="absolute top-0 -left-[2px] w-[2px]" style={{ height: line, background: '#6f8f00' }} />
          {DAY.map((d) => (
            <motion.div key={d.t} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-20%' }} className="relative pb-14">
              <span className="absolute top-2 -left-[43px] h-5 w-5 rounded-full ring-4" style={{ background: VOLT, boxShadow: `0 0 0 4px ${MIST}` }} />
              <p className="font-mono text-4xl font-bold md:text-5xl">{d.t}</p>
              <h3 className="mt-1 text-xl font-semibold">{t(d.name)}</h3>
              <p className="mt-2 max-w-xl leading-relaxed opacity-70">{t(d.body)}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* BRAND: logo + Grega */}
      <section className="grid gap-px md:grid-cols-2" style={{ background: 'rgba(18,20,17,.08)' }}>
        <div className="px-4 py-20 md:px-10" style={{ background: PAPER }}>
          <Logo size={180} animate={false} />
          <h2 className="mt-8 text-3xl font-light md:text-4xl">
            <b className="font-black">{t(S.logo)}</b>
          </h2>
          <p className="mt-4 max-w-md leading-relaxed opacity-75">{t(S.logoBody)}</p>
          <div className="mt-8 flex gap-1.5">
            {Array.from({ length: 9 }).map((_, i) => (
              <span key={i} className="grid h-9 w-9 place-items-center rounded-full font-mono text-xs" style={{ background: i === 8 ? VOLT : 'rgba(18,20,17,.06)', color: ASPHALT }}>
                R{i + 1}
              </span>
            ))}
          </div>
        </div>
        <div className="px-4 py-20 md:px-10" style={{ background: PAPER }}>
          <Grega />
          <h2 className="mt-10 text-3xl font-black md:text-4xl">{t(S.grega)}</h2>
          <p className="mt-4 max-w-md leading-relaxed opacity-75">{t(S.gregaBody)}</p>
        </div>
      </section>

      {/* CASE STUDY */}
      <section className="px-4 py-24 md:px-6">
        <p className="label" style={{ color: OLIVE }}>
          05 · {t(S.caseStudy)}
        </p>
        <p className="mt-4 max-w-4xl text-[clamp(1.5rem,3vw,2.6rem)] leading-snug font-light">{t(S.caseBody)}</p>
        <p className="label mt-10 opacity-60">{t(S.more)}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {SUBPAGES.map((s) => (
            <a key={s.href} href={s.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 ring-1 ring-black/15 transition hover:bg-[#CCFF00] hover:text-[#121411]">
              {t(s.name)} <Glyph name="ext" size={10} />
            </a>
          ))}
        </div>
      </section>

      {/* COMPUTER */}
      <section id="pc" className="relative px-4 pt-16 md:px-6" style={{ background: `radial-gradient(80% 60% at 50% 60%, #eaffa6 0%, ${PAPER} 70%)` }}>
        <h2 className="text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.9] font-black tracking-tighter">{t(f.micro[4])}</h2>
        <p className="mt-2 max-w-md opacity-70">{t(S.tryBody)}</p>
        <div className="h-[78vh] min-h-[520px]">
          <Suspense fallback={null}>
            <DeviceScene url={URL} poster={<Poster />} accent={VOLT} visitLabel={t(f.link!.label)} powerLabel={t(S.power)} reduced={reduced} />
          </Suspense>
        </div>
      </section>

      <NextFile slug="pelotonsync" style={{ background: VOLT, color: ASPHALT }} />
    </article>
  )
}
