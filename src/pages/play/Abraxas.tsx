import { Suspense } from 'react'
import { SceneBoundary } from '../../components/SceneSlot'
import { lazyPage } from '../../lib/lazyPage'
import { motion } from 'framer-motion'
import { useLang, useT } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/prefs'
import { Glyph } from '../../net/Glyph'
import { fileOf, storyBeats } from './shared'

const DeviceScene = lazyPage(() => import('../../three/DeviceScene'))

const URL = 'https://abraxas-cop.vercel.app/'
const ROOM = 'https://abraxas-cop.vercel.app/salas/sala-4'
const PAPER = '#efe7d8'
const INK = '#1b1713'
const GOLD = '#b8923a'
const RED = '#b3342a'

const S = {
  kicker: { en: 'Casa Museo del Collage · Medellín', es: 'Casa Museo del Collage · Medellín' },
  motto: { en: 'Cut, reflect, arrange.', es: 'Recortar, reflejar, ordenar.' },
  intro: {
    en: 'A web museum for Abraxas Aguilar, the artist behind the Casa Museo del Collage in downtown Medellín. You go down through a mirror into the house, and every mirror is a door to a room built by a different team. It closes with a participatory wall: there is always room for the visitor’s cut-out.',
    es: 'Un museo web para Abraxas Aguilar, el artista detrás de la Casa Museo del Collage en el centro de Medellín. Se baja atravesando un espejo para entrar a la casa, y cada espejo es una puerta a una sala hecha por un equipo distinto. Cierra con un muro participativo: siempre queda espacio para el recorte del visitante.',
  },
  play: { en: 'Make your own collage: drag the cut-outs', es: 'Arma tu collage: arrastra los recortes' },
  room: { en: 'Room 04 · my room', es: 'Sala 04 · mi sala' },
  roomBody: {
    en: 'Room 04 is Abraxas’s fragmented bedroom, rebuilt from the team’s photo archive and video. It moves from his life to his thinking to a table where you make your own collage.',
    es: 'La Sala 04 es la habitación fragmentada de Abraxas, reconstruida a partir del archivo de fotos y el video del equipo. Pasa de su vida a su pensamiento y termina en una mesa donde armas tu propio collage.',
  },
  visit: { en: 'Visit the site', es: 'Visitar el sitio' },
  power: { en: 'Switch screen on/off', es: 'Encender / apagar pantalla' },
  tryIt: { en: 'Try it here', es: 'Pruébalo aquí' },
  tryBody: {
    en: 'Tap the screen to load the live museum, or open it in a new tab.',
    es: 'Toca la pantalla para cargar el museo en vivo, o ábrelo en otra pestaña.',
  },
  roomLink: { en: 'Go straight to Room 04', es: 'Ir directo a la Sala 04' },
  memory: { en: 'Memory file', es: 'Archivo de memoria' },
  credits: { en: 'Room 04 · Emilio Higuita & Santiago Marín Vargas', es: 'Sala 04 · Emilio Higuita y Santiago Marín Vargas' },
  myPart: {
    en: 'My part: design and development of Room 04, together with Santiago Marín Vargas. React / Next.js on Vercel.',
    es: 'Mi parte: diseño y desarrollo de la Sala 04, junto a Santiago Marín Vargas. React / Next.js en Vercel.',
  },
}

function Poster() {
  const t = useT()
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-[1.8cqw] overflow-hidden" style={{ background: PAPER, color: INK }}>
      <div className="absolute -top-20 -left-20 h-[30cqw] w-[30cqw] rounded-full" style={{ background: GOLD, opacity: 0.25 }} />
      <div className="absolute -right-[8cqw] -bottom-[8cqw] h-[35cqw] w-[35cqw] rounded-full border-[2cqw]" style={{ borderColor: RED, opacity: 0.3 }} />
      <p className="font-mono text-[1.9cqw] tracking-widest uppercase opacity-60">Casa Museo del Collage</p>
      <p className="text-[11cqw] leading-none font-black tracking-tighter">ABRAXAS</p>
      <p className="text-[3.8cqw] font-semibold">Recortar, reflejar, ordenar.</p>
      <p className="mt-[1.5cqw] rounded-full px-[2.5cqw] py-[1.2cqw] text-[2.4cqw] font-semibold text-white" style={{ background: INK }}>
        {t({ en: 'tap to enter', es: 'toca para entrar' })}
      </p>
    </div>
  )
}

/** The guide story as paper scraps pinned to a wall: each scrap is torn, taped, and lands as you scroll. */
const SCRAPS = [
  { bg: '#f7f2e8', r: -2.5, x: '0%' },
  { bg: '#e6d3ae', r: 1.8, x: '18%' },
  { bg: '#f7f2e8', r: -1.2, x: '6%' },
  { bg: '#d9c6a3', r: 2.4, x: '24%' },
  { bg: '#f7f2e8', r: -2, x: '10%' },
]

function MemoryWall({ beats, reduced }: { beats: string[]; reduced: boolean }) {
  return (
    <div className="relative mx-auto flex max-w-4xl flex-col gap-10">
      {beats.map((b, i) => (
        <motion.div
          key={i}
          initial={reduced ? false : { opacity: 0, y: 60, rotate: SCRAPS[i % 5].r * 3 }}
          whileInView={{ opacity: 1, y: 0, rotate: SCRAPS[i % 5].r }}
          viewport={{ once: true, margin: '-12% 0px' }}
          transition={{ type: 'spring', stiffness: 70, damping: 15 }}
          className="relative w-full px-5 pt-9 pb-7 md:ml-[var(--mx)] md:w-[78%] md:px-10"
          style={{ ['--mx' as string]: `min(${SCRAPS[i % 5].x}, 22%)`, background: SCRAPS[i % 5].bg, color: INK, clipPath: 'polygon(0 2%,6% 0,40% 3%,70% 0,100% 2%,99% 60%,100% 98%,60% 100%,30% 97%,0 100%,1% 40%)', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,.25))' }}
        >
          <span className="absolute -top-1 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-3deg] bg-[#f4e9b8]/80" aria-hidden />
          <span className="font-mono text-xs tracking-widest opacity-50">{String(i + 1).padStart(2, '0')} / {String(beats.length).padStart(2, '0')}</span>
          <p className="mt-3 text-xl leading-relaxed md:text-2xl">{b}</p>
        </motion.div>
      ))}
    </div>
  )
}

export default function Abraxas() {
  const t = useT()
  const lang = useLang()
  const reduced = useReducedMotion()
  const f = fileOf('abraxas')
  const words = t(f.title).split(' ')
  const third = Math.ceil(words.length / 3)
  const strips = [0, 1, 2].map((k) => words.slice(k * third, (k + 1) * third).join(' ')).filter(Boolean)
  const beats = storyBeats(f.story[lang], [[0], [1], [2], [3, 4], [5, 6]])

  return (
    <article style={{ background: PAPER, color: INK }}>
      {/* HERO */}
      <section className="relative flex min-h-dvh flex-col overflow-hidden px-4 pt-28 pb-24 md:px-6">
        <div className="flex items-start justify-between gap-6">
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
        {/* torn-paper title */}
        <h1 className="mt-auto text-[clamp(2.4rem,7vw,8rem)] leading-[0.86] font-black tracking-[-0.04em] uppercase">
          {strips.map((w, i) => (
            <motion.span
              key={w + i}
              initial={reduced ? false : { y: 80, rotate: [-4, 3, -2][i], opacity: 0 }}
              animate={{ y: 0, rotate: [-1.6, 1.2, -0.8][i], opacity: 1 }}
              transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.1 + i * 0.12 }}
              className="mr-[0.2em] mb-2 inline-block px-[0.12em]"
              style={{
                background: [INK, 'transparent', RED][i],
                color: [PAPER, INK, PAPER][i],
                clipPath: 'polygon(0 4%,100% 0,99% 96%,1% 100%)',
              }}
            >
              {w}
            </motion.span>
          ))}
        </h1>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <p className="text-3xl font-black uppercase tracking-tight md:text-5xl" style={{ color: GOLD }}>
            {t(f.hook)}
          </p>
          <p className="max-w-md text-lg leading-snug opacity-80">{t(f.short)}</p>
        </div>
      </section>

      {/* MEMORY: the guide story as scraps */}
      <section className="relative overflow-hidden px-4 py-24 md:px-6" style={{ background: '#2a241e', color: PAPER }}>
        <div className="pointer-events-none absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 6px)' }} aria-hidden />
        <div className="relative mb-14 flex flex-wrap items-end justify-between gap-4">
          <p className="label flex items-center gap-2" style={{ color: GOLD }}>
            <Glyph name="dot" size={10} /> {t(S.memory)} · {t(f.micro[0])}
          </p>
          <p className="label opacity-60">{t(S.credits)}</p>
        </div>
        <MemoryWall beats={beats} reduced={reduced} />
      </section>

      {/* TERMINAL */}
      <section id="pc" className="relative px-4 pt-20 md:px-6" style={{ background: `linear-gradient(${PAPER}, #d8ccb6)` }}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.9] font-black tracking-tighter uppercase">{t(f.micro[1])}</h2>
            <p className="mt-2 max-w-md opacity-70">{t(S.tryBody)}</p>
          </div>
          <a href={ROOM} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border-2 px-5 py-2.5 font-semibold" style={{ borderColor: INK }}>
            {t(S.roomLink)} <Glyph name="ext" size={12} />
          </a>
        </div>
        <div className="h-[72svh] min-h-[480px] md:h-[88vh] md:min-h-[560px]">
          <SceneBoundary fallback={<Poster />}>
          <Suspense fallback={null}>
            <DeviceScene guest url={URL} poster={<Poster />} accent={GOLD} visitLabel={t(f.link!.label)} powerLabel={t(S.power)} reduced={reduced} />
          </Suspense>
          </SceneBoundary>
        </div>
      </section>

    </article>
  )
}
