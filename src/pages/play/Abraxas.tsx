import { lazy, Suspense, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang, useT, type L } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/prefs'
import { Glyph } from '../../net/Glyph'
import { fileOf, NextFile, storyBeats } from './shared'

const DeviceScene = lazy(() => import('../../three/DeviceScene'))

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

const STOPS: { n: string; title: L; body: L }[] = [
  {
    n: '01',
    title: { en: 'The fragmented room', es: 'La habitación fragmentada' },
    body: {
      en: 'The room arrives in pieces. Gather the fragments to rebuild it, then open the photo archive from its key points.',
      es: 'La habitación llega en pedazos. Reúne los fragmentos para reconstruirla y abre el archivo de fotos desde sus puntos clave.',
    },
  },
  {
    n: '02',
    title: { en: 'The image that speaks', es: 'La imagen que habla' },
    body: {
      en: 'The team’s documentary, plus negatives you tap to reveal. “Here photos are not taken, they are made.”',
      es: 'El documental del equipo y negativos que se revelan al tocarlos. «Aquí las fotos no se toman, se hacen.»',
    },
  },
  {
    n: '03',
    title: { en: 'His writings', es: 'Sus escritos' },
    body: {
      en: 'Three books turned into readable archives: Prohibido perder (c. 1987), Por una ciudadanía global (2001) and a green-cover poetry book the team digitised page by page.',
      es: 'Tres libros convertidos en archivo legible: Prohibido perder (c. 1987), Por una ciudadanía global (2001) y un poemario de portada verde que el equipo digitalizó página por página.',
    },
  },
  {
    n: '04',
    title: { en: 'The collage table', es: 'La mesa de collage' },
    body: {
      en: 'Open an envelope, a cut-out falls on your sheet. Drag its corners to scale it, the top dot to rotate it, the centre to move it.',
      es: 'Abre un sobre y cae un recorte sobre tu hoja. Arrastra sus esquinas para escalarlo, el punto de arriba para girarlo y el centro para moverlo.',
    },
  },
  {
    n: '05',
    title: { en: 'The record player', es: 'El tocadiscos' },
    body: {
      en: 'A playlist inspired by Abraxas, controlled from the turntable in the room. Nothing plays until you ask.',
      es: 'Una playlist inspirada en Abraxas que se controla desde el tocadiscos de la habitación. Nada suena hasta que lo pidas.',
    },
  },
]

const QUOTES: L[] = [
  { en: '“We are what we think.”', es: '«Somos lo que pensamos.»' },
  { en: '“Insisting is learning to begin.”', es: '«Insistir es aprender a comenzar.»' },
  { en: '“Let us vibrate with our imagination on the wings of creativity.”', es: '«Vibremos con nuestra imaginación en las alas de la creatividad.»' },
]

/** Paper cut-outs you can drag around: a tiny version of the collage table. */
const CUTS = [
  { txt: 'RECORTAR', bg: RED, fg: PAPER, x: '8%', y: '12%', r: -8, shape: 'polygon(0 8%,100% 0,96% 100%,4% 92%)' },
  { txt: 'reflejar', bg: GOLD, fg: INK, x: '52%', y: '6%', r: 6, shape: 'ellipse(50% 46% at 50% 50%)' },
  { txt: 'ORDENAR', bg: INK, fg: PAPER, x: '30%', y: '58%', r: 3, shape: 'polygon(6% 0,100% 10%,92% 100%,0 86%)' },
  { txt: '', bg: '#3c5aa8', fg: PAPER, x: '72%', y: '52%', r: -14, shape: 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)' },
  { txt: 'todos somos un collage', bg: PAPER, fg: INK, x: '12%', y: '78%', r: -3, shape: 'polygon(0 0,100% 6%,98% 100%,2% 94%)' },
]

function CollageTable() {
  const box = useRef<HTMLDivElement>(null)
  const [top, setTop] = useState(0)
  const [z, setZ] = useState(CUTS.map((_, i) => i))
  return (
    <div ref={box} className="relative h-[420px] overflow-hidden rounded-3xl md:h-[520px]" style={{ background: '#d8ccb6', boxShadow: 'inset 0 0 80px rgba(0,0,0,.18)' }}>
      <div className="absolute inset-6 rounded-xl bg-[#f7f2e8] shadow-xl" />
      {CUTS.map((c, i) => (
        <motion.div
          key={c.txt}
          drag
          dragConstraints={box}
          dragMomentum={false}
          whileDrag={{ scale: 1.08, rotate: c.r + 4 }}
          onPointerDown={() => {
            setTop((t) => t + 1)
            setZ((old) => old.map((v, k) => (k === i ? top + CUTS.length : v)))
          }}
          className="absolute cursor-grab touch-none px-8 py-6 text-2xl font-black tracking-tight select-none active:cursor-grabbing md:text-4xl"
          style={{ left: c.x, top: c.y, rotate: c.r, background: c.bg, color: c.fg, clipPath: c.shape, zIndex: z[i], filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.25))' }}
        >
          {c.txt}
        </motion.div>
      ))}
    </div>
  )
}

function Poster() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-[1.8cqw] overflow-hidden" style={{ background: PAPER, color: INK }}>
      <div className="absolute -top-20 -left-20 h-[30cqw] w-[30cqw] rounded-full" style={{ background: GOLD, opacity: 0.25 }} />
      <div className="absolute -right-[8cqw] -bottom-[8cqw] h-[35cqw] w-[35cqw] rounded-full border-[2cqw]" style={{ borderColor: RED, opacity: 0.3 }} />
      <p className="font-mono text-[1.9cqw] tracking-widest uppercase opacity-60">Casa Museo del Collage</p>
      <p className="text-[11cqw] leading-none font-black tracking-tighter">ABRAXAS</p>
      <p className="font-serif text-[3.8cqw] italic">Recortar, reflejar, ordenar.</p>
      <p className="mt-[1.5cqw] rounded-full px-[2.5cqw] py-[1.2cqw] text-[2.4cqw] font-semibold text-white" style={{ background: INK }}>
        tap to enter · toca para entrar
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
          className="relative w-full px-7 pt-9 pb-7 md:w-[78%] md:px-10"
          style={{ marginLeft: `min(${SCRAPS[i % 5].x}, 22%)`, background: SCRAPS[i % 5].bg, color: INK, clipPath: 'polygon(0 2%,6% 0,40% 3%,70% 0,100% 2%,99% 60%,100% 98%,60% 100%,30% 97%,0 100%,1% 40%)', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,.25))' }}
        >
          <span className="absolute -top-1 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-3deg] bg-[#f4e9b8]/80" aria-hidden />
          <span className="font-mono text-xs tracking-widest opacity-50">{String(i + 1).padStart(2, '0')} / {String(beats.length).padStart(2, '0')}</span>
          <p className="mt-3 font-serif text-xl leading-relaxed md:text-2xl">{b}</p>
        </motion.div>
      ))}
    </div>
  )
}

export default function Abraxas() {
  const t = useT()
  const lang = useLang()
  const reduced = useReducedMotion()
  const [q, setQ] = useState(0)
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
          <p className="font-serif text-3xl italic md:text-5xl" style={{ color: GOLD }}>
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
        <p className="relative mt-16 text-center font-serif text-3xl italic md:text-5xl" style={{ color: GOLD }}>
          {t(f.micro[3])}
        </p>
      </section>

      {/* INTRO + table */}
      <section className="grid gap-10 px-4 py-20 md:grid-cols-[1fr_1.3fr] md:items-center md:px-6">
        <div>
          <p className="text-xl leading-relaxed md:text-2xl">{t(S.intro)}</p>
          <button onClick={() => setQ((q + 1) % QUOTES.length)} className="mt-10 block text-left">
            <AnimatePresence mode="wait">
              <motion.span
                key={q}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="block font-serif text-3xl italic md:text-4xl"
              >
                {t(QUOTES[q])}
              </motion.span>
            </AnimatePresence>
            <span className="label mt-2 block opacity-50">Abraxas Aguilar</span>
          </button>
        </div>
        <div>
          <p className="label mb-3 flex items-center gap-2 opacity-60">
            <Glyph name="move" size={10} /> {t(S.play)}
          </p>
          <CollageTable />
        </div>
      </section>

      {/* ROOM 04 */}
      <section className="px-4 py-24 md:px-6" style={{ background: INK, color: PAPER }}>
        <p className="label flex items-center gap-2" style={{ color: GOLD }}>
          <Glyph name="dot" size={10} /> {t(S.room)}
        </p>
        <h2 className="mt-3 max-w-4xl text-[clamp(2.4rem,6vw,5.5rem)] leading-[0.95] font-black tracking-tighter">{t(S.roomBody)}</h2>
        <ol className="mt-16 grid gap-px overflow-hidden rounded-3xl md:grid-cols-5" style={{ background: 'rgba(239,231,216,.15)' }}>
          {STOPS.map((s, i) => (
            <motion.li
              key={s.n}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className="group p-6 transition-colors hover:bg-[#2a241e]"
              style={{ background: INK }}
            >
              <span className="font-mono text-5xl font-bold opacity-20 transition-opacity group-hover:opacity-80" style={{ color: GOLD }}>
                {s.n}
              </span>
              <h3 className="mt-6 text-xl font-semibold">{t(s.title)}</h3>
              <p className="mt-2 text-sm leading-relaxed opacity-70">{t(s.body)}</p>
            </motion.li>
          ))}
        </ol>
        <p className="mt-8 max-w-2xl opacity-60">{t(S.myPart)}</p>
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
        <div className="h-[78vh] min-h-[520px]">
          <Suspense fallback={null}>
            <DeviceScene url={URL} poster={<Poster />} accent={GOLD} visitLabel={t(f.link!.label)} powerLabel={t(S.power)} reduced={reduced} />
          </Suspense>
        </div>
      </section>

      <NextFile slug="abraxas" style={{ background: INK, color: PAPER }} />
    </article>
  )
}
