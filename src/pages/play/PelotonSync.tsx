import { Suspense } from 'react'
import { SceneBoundary } from '../../components/SceneSlot'
import { lazyPage } from '../../lib/lazyPage'
import { motion } from 'framer-motion'
import { useLang, useT, type L } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/prefs'
import { fileOf, storyBeats } from './shared'

const DeviceScene = lazyPage(() => import('../../three/DeviceScene'))

const URL = 'https://pelotonsync.vercel.app/?theme=light'
const ASPHALT = '#121411'
const VOLT = '#CCFF00'

/** Light page (user asked for white, not dark): paper, ink and an olive that reads on white. */
const PAPER = '#ffffff'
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
  const t = useT()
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
        {t({ en: 'tap to ride', es: 'toca para rodar' })}
      </p>
    </div>
  )
}

export default function PelotonSync() {
  const t = useT()
  const reduced = useReducedMotion()
  const pillar = 0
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
          <p className="mt-4 max-w-3xl text-2xl font-light md:text-3xl">{t(f.short)}</p>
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

      {/* COMPUTER */}
      <section id="pc" className="relative px-4 pt-16 md:px-6" style={{ background: `radial-gradient(80% 60% at 50% 60%, #eaffa6 0%, ${PAPER} 70%)` }}>
        <h2 className="text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.9] font-black tracking-tighter">{t(f.micro[4])}</h2>
        <p className="mt-2 max-w-md opacity-70">{t(S.tryBody)}</p>
        <div className="h-[72svh] min-h-[480px] md:h-[88vh] md:min-h-[560px]">
          <SceneBoundary fallback={<Poster />}>
          <Suspense fallback={null}>
            <DeviceScene guest url={URL} poster={<Poster />} accent={VOLT} visitLabel={t(f.link!.label)} powerLabel={t(S.power)} reduced={reduced} />
          </Suspense>
          </SceneBoundary>
        </div>
      </section>

    </article>
  )
}
