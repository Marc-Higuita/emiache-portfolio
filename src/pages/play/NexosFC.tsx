import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import type { Garment } from '../../three/RackScene'
import type { Placed, StickerDef } from '../../three/StickerScene'
import { Lightbox } from '../../components/Lightbox'
import { PLAY } from '../../data/play'
import { LLink, UI, useT, type L } from '../../lib/i18n'
import { Glyph } from '../../net/Glyph'
import { usePrefs, useReducedMotion } from '../../lib/prefs'

const RackScene = lazy(() => import('../../three/RackScene'))
const StickerScene = lazy(() => import('../../three/StickerScene'))

const BG = '#f9e4ec'
const INK = '#3a1d4f'
const LILAC = '#a57ad8'
const K = '/ropa/kits/'

type Kit = Garment & { name: L; note: L; swatch: string[] }

export const KITS: Kit[] = [
  {
    id: 'gk-pink',
    front: K + 'gk-pink-front.webp',
    back: K + 'gk-pink-back.webp',
    tone: '#f3a6c4',
    swatch: ['#f6b6cd', '#ef8fb5', '#ffffff'],
    name: { en: 'Goalkeeper · pink', es: 'Arquero · rosado' },
    note: {
      en: 'Wavy vertical stripes, a tiger running down the shoulder tape and the club name across the chest. Russo 7 on the back.',
      es: 'Rayas verticales onduladas, un tigre corriendo por la cinta del hombro y el nombre del club en el pecho. Russo 7 en la espalda.',
    },
  },
  {
    id: 'retro',
    front: K + 'retro-front.webp',
    back: K + 'retro-back.webp',
    tone: '#c7a8ef',
    swatch: ['#d9c1f5', '#b58ae6', '#ffffff'],
    name: { en: 'Retro 80s · outfield', es: 'Retro 80s · jugador' },
    note: {
      en: 'The outfield shirt: same 80s wave stripes in lilac, white side panels and the round 1987 crest.',
      es: 'La camiseta de jugador: las mismas rayas onduladas de los 80 en lila, paneles laterales blancos y el escudo redondo de 1987.',
    },
  },
  {
    id: 'gk-purple',
    front: K + 'gk-purple-front.webp',
    back: K + 'gk-purple-back.webp',
    tone: '#9d6fe0',
    swatch: ['#b58ae6', '#8f5fd6', '#ef7fae', '#e7c9a3'],
    name: { en: 'Goalkeeper · purple', es: 'Arquero · morado' },
    note: {
      en: 'A purple camo base with the pink tiger climbing over the N and its star. The loudest kit of the set.',
      es: 'Una base camuflada morada con el tigre rosado trepando sobre la N y su estrella. El uniforme más ruidoso del set.',
    },
  },
  {
    id: 'dt',
    front: K + 'dt-front.webp',
    back: K + 'dt-back.webp',
    tone: '#cbbcc4',
    swatch: ['#ffffff', '#bfadb7', '#e9e4e7'],
    name: { en: 'Coach (DT)', es: 'Técnico (DT)' },
    note: {
      en: 'White on white: the tiger is printed tone on tone, with mauve collar and shoulder stripes. The back is a plain mock-up of the front for the rack.',
      es: 'Blanco sobre blanco: el tigre va tono sobre tono, con cuello y rayas de hombro malva. La espalda es una maqueta sencilla derivada del frente.',
    },
  },
  {
    id: 'cyc',
    front: K + 'cyc-front.webp',
    back: K + 'cyc-back.webp',
    tone: '#2c47e8',
    swatch: ['#2c47e8', '#f7d417', '#d8262f', '#f4f5ff'],
    name: { en: 'Higuita Monster · cycling', es: 'Higuita Monster · ciclismo' },
    note: {
      en: 'A cycling jersey mock-up built from the Higuita Monster crest and the cyclist illustration, with tricolour cuffs.',
      es: 'Una maqueta de jersey de ciclismo armada con el escudo Higuita Monster y la ilustración del ciclista, con puños tricolor.',
    },
  },
  {
    id: 'shorts',
    front: K + 'shorts.webp',
    back: K + 'shorts.webp',
    shorts: true,
    tone: '#b58ae6',
    swatch: ['#d9c1f5', '#b58ae6', '#ffffff'],
    name: { en: 'Goalkeeper shorts', es: 'Pantaloneta de arquero' },
    note: {
      en: 'Lilac shorts with side piping, the number on one leg and the crest on the other.',
      es: 'Pantaloneta lila con vivos laterales, el número en una pierna y el escudo en la otra.',
    },
  },
]

const DETAILS: { src: string; pos: string; title: L; body: L }[] = [
  {
    src: K + 'gk-pink-front.webp',
    pos: '12% 10%',
    title: { en: 'Tiger tape', es: 'Cinta de tigres' },
    body: { en: 'A running tiger repeats along the shoulders, like a sportswear logo tape.', es: 'Un tigre corriendo se repite en los hombros, como la cinta de una marca deportiva.' },
  },
  {
    src: K + 'retro-front.webp',
    pos: '78% 30%',
    title: { en: '1987 crest', es: 'Escudo 1987' },
    body: { en: 'A round badge with the tiger, the club name and the founding year.', es: 'Un escudo redondo con el tigre, el nombre del club y el año de fundación.' },
  },
  {
    src: K + 'gk-purple-front.webp',
    pos: '14% 78%',
    title: { en: 'Pink tiger', es: 'Tigre rosado' },
    body: { en: 'The mascot climbs the N and its star over a purple camo.', es: 'La mascota trepa la N y su estrella sobre un camuflado morado.' },
  },
  {
    src: K + 'gk-pink-back.webp',
    pos: '50% 45%',
    title: { en: 'Name and number', es: 'Nombre y número' },
    body: { en: 'Condensed lettering for the name, a tall white 7 on the stripes.', es: 'Letra condensada para el nombre y un 7 alto en blanco sobre las rayas.' },
  },
]

const SHEETS = ['nexos-01', 'nexos-02', 'nexos-03', 'nexos-04', 'nexos-05', 'nexos-06', 'nexos-07', 'dt-01'].map((s) => ({
  src: `/ropa/${s}-sheet.webp`,
  thumb: `/ropa/${s}-sheet.webp`,
  w: 1400,
  h: 1400,
}))


const ST = '/stickers/'
const STICKERS: (StickerDef & { name: string })[] = [
  { id: 'monster', src: ST + 'monster.webp', aspect: 469 / 640, name: 'Monster' },
  { id: 'badge', src: ST + 'badge.webp', aspect: 1, name: 'Badge' },
  { id: 'lion', src: ST + 'lion.webp', aspect: 477 / 519, name: 'León' },
  { id: 'face', src: ST + 'face.webp', aspect: 481 / 515, name: 'Cara' },
  { id: 'dogs', src: ST + 'dogs.webp', aspect: 640 / 507, name: 'Perritos' },
  { id: 'snoopy', src: ST + 'snoopy.webp', aspect: 507 / 553, name: 'Snoopy' },
  { id: 'trio', src: ST + 'trio.webp', aspect: 640 / 314, name: 'Pelotón' },
  { id: 'rider', src: ST + 'rider.webp', aspect: 365 / 347, name: 'Rider' },
]
const START: Placed[] = [
  { key: 1, id: 'badge', on: 'lid', a: -0.9, b: 0.45, rot: -0.2, size: 1.0 },
  { key: 2, id: 'monster', on: 'lid', a: 0.75, b: 0.05, rot: 0.12, size: 1.35 },
  { key: 3, id: 'trio', on: 'lid', a: -0.6, b: -0.65, rot: 0.05, size: 1.2 },
  { key: 4, id: 'lion', on: 'bottle', a: 0, b: 0.25, rot: 0, size: 0.8 },
]

const S = {
  kicker: { en: 'Kit design · 3D rack', es: 'Diseño de uniformes · percha 3D' },
  intro: {
    en: 'Nexos FC 1987 is the football club of the Nexos newspaper. Its kits mix 80s wave stripes, a tiger crest and the club’s lilacs and pinks. Here they hang on a rail: slide along it, take one down, turn it and touch the fabric.',
    es: 'Nexos FC 1987 es el club de fútbol del periódico Nexos. Sus uniformes mezclan rayas onduladas de los 80, un escudo con tigre y los lilas y rosados del club. Aquí cuelgan en una percha: recórrela, descuelga una, gírala y toca la tela.',
  },
  enter: { en: 'Enter the kit room', es: 'Entrar al vestuario' },
  hint: {
    en: 'Drag to slide the rail · tap a kit to take it down · drag to turn it · move over it to touch the fabric',
    es: 'Arrastra para mover la percha · toca una camiseta para descolgarla · arrastra para girarla · pasa por encima para tocar la tela',
  },
  back: { en: 'See back', es: 'Ver espalda' },
  front: { en: 'See front', es: 'Ver frente' },
  hang: { en: 'Hang it back', es: 'Devolver a la percha' },
  take: { en: 'Take it down', es: 'Descolgar' },
  details: { en: 'Up close', es: 'De cerca' },
  monster: { en: 'Higuita Monster', es: 'Higuita Monster' },
  bomb: { en: 'Sticker bomb', es: 'Bomba de stickers' },
  bombTitle: { en: 'Stick them anywhere', es: 'Pégalos donde quieras' },
  bombBody: {
    en: 'The Higuita Monster sticker sheet, die-cut and ready. Pick a sticker, then tap the laptop or the bottle to slap it on. Tap a sticker to peel it off; drag to turn the desk.',
    es: 'La hoja de stickers Higuita Monster, troquelada y lista. Elige un sticker y toca el portátil o el termo para pegarlo. Toca un sticker para despegarlo; arrastra para girar el escritorio.',
  },
  randomize: { en: 'Bomb it', es: 'Bombardear' },
  peelAll: { en: 'Peel all', es: 'Despegar todo' },
  monsterBody: {
    en: 'Alongside the club kits there is a cycling line: a lion crest in Colombia’s yellow, blue and red, and a blue duotone illustration of a rider. On the rail they become a jersey mock-up; the original pieces are here as they were drawn.',
    es: 'Junto a los uniformes del club hay una línea de ciclismo: un escudo con león en el amarillo, azul y rojo de Colombia, y una ilustración en duotono azul de un ciclista. En la percha se vuelven una maqueta de jersey; aquí están las piezas originales tal como se dibujaron.',
  },
  sheets: { en: 'Original design sheets', es: 'Láminas de diseño originales' },
  sheetsBody: {
    en: 'The presentation boards for each piece, front and back.',
    es: 'Las láminas de presentación de cada pieza, de frente y espalda.',
  },
}


function StickerBomb({ reduced }: { reduced: boolean }) {
  const t = useT()
  const [sel, setSel] = useState('monster')
  const [placed, setPlaced] = useState<Placed[]>(START)
  const nextKey = useRef(100)
  const place = (p: Omit<Placed, 'key' | 'id'>) => setPlaced((cur) => [...cur.slice(-23), { ...p, key: nextKey.current++, id: sel }])
  const bomb = () => {
    const extra: Placed[] = STICKERS.map((s, i) => {
      const onBottle = i % 3 === 2
      return onBottle
        ? { key: nextKey.current++, id: s.id, on: 'bottle', a: (Math.random() - 0.5) * 2.2, b: (Math.random() - 0.5) * 1.1, rot: 0, size: 0.75 }
        : { key: nextKey.current++, id: s.id, on: 'lid', a: (Math.random() - 0.5) * 2.5, b: (Math.random() - 0.5) * 1.4, rot: (Math.random() - 0.5) * 0.7, size: 0.8 + Math.random() * 0.4 }
    })
    setPlaced((cur) => [...cur, ...extra].slice(-24))
  }
  return (
    <section id="stickers" className="relative overflow-hidden bg-[#f7d417] px-4 py-20 text-[#14123a] md:px-6">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_1fr]">
        <div className="lg:pt-10">
          <p className="label">{t(S.bomb)}</p>
          <h2 className="mt-3 text-[clamp(2.5rem,6vw,5rem)] leading-[0.9] font-black tracking-tighter">{t(S.bombTitle)}</h2>
          <p className="mt-5 text-lg leading-relaxed opacity-80">{t(S.bombBody)}</p>
          <div className="mt-6 grid grid-cols-4 gap-2">
            {STICKERS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSel(s.id)}
                aria-label={s.name}
                aria-pressed={sel === s.id}
                className={`grid aspect-square place-items-center rounded-2xl p-1.5 transition-all ${sel === s.id ? 'bg-[#14123a] shadow-lg -translate-y-1 scale-105' : 'bg-white/50 hover:bg-white/80'}`}
              >
                <img src={s.src} alt="" className="max-h-full max-w-full object-contain" />
              </button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={bomb} className="rounded-full bg-[#14123a] px-5 py-2.5 font-semibold text-white transition-transform hover:-translate-y-0.5">
              ✦ {t(S.randomize)}
            </button>
            <button onClick={() => setPlaced([])} className="rounded-full border-2 border-[#14123a] px-5 py-2.5 font-semibold transition-transform hover:-translate-y-0.5">
              {t(S.peelAll)}
            </button>
          </div>
        </div>
        <div className="h-[52vh] min-h-[360px] cursor-crosshair lg:h-[78vh]">
          <Suspense fallback={<div className="grid h-full place-items-center label opacity-60">Loading stickers…</div>}>
            <StickerScene stickers={STICKERS} placed={placed} onPlace={place} onPeel={(k) => setPlaced((c) => c.filter((p) => p.key !== k))} reduced={reduced} />
          </Suspense>
        </div>
      </div>
    </section>
  )
}

export default function NexosFC() {
  const t = useT()
  const { blip } = usePrefs()
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [flipped, setFlipped] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  const hero = useRef<HTMLElement>(null)
  const rack = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const crestRot = useTransform(scrollYProgress, [0, 1], [0, 40])
  const crestY = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])
  const p = PLAY.find((x) => x.slug === 'nexos-fc')!
  const next = PLAY[(PLAY.indexOf(p) + 1) % PLAY.length]
  const kit = KITS[index]

  const go = (i: number) => {
    const n = (i + KITS.length) % KITS.length
    setIndex(n)
    setFlipped(false)
    if (selected !== null) setSelected(n)
    blip(1 + n * 0.08)
  }
  const pick = (i: number | null) => {
    setSelected(i)
    setFlipped(false)
    if (i !== null) blip(1.3)
  }

  // keyboard on the rack section
  useEffect(() => {
    const el = rack.current!
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(index + 1)
      else if (e.key === 'ArrowLeft') go(index - 1)
      else if (e.key === 'Enter' && selected === null) pick(index)
      else if (e.key === 'Escape') pick(null)
      else if (e.key.toLowerCase() === 'f' && selected !== null) setFlipped((f) => !f)
      else return
      e.preventDefault()
    }
    el.addEventListener('keydown', key)
    return () => el.removeEventListener('keydown', key)
  })

  return (
    <article style={{ background: BG, color: INK }}>
      {/* HERO */}
      <section ref={hero} className="relative flex min-h-dvh flex-col justify-end overflow-hidden px-4 pt-28 pb-10 md:px-6">
        <motion.img
          src={K + 'dt-crest-tiger.webp'}
          alt=""
          style={{ rotate: reduced ? 0 : crestRot, y: crestY }}
          className="pointer-events-none absolute top-20 right-[-8vw] w-[70vw] max-w-[760px] opacity-90 md:right-[2vw] md:w-[46vw]"
        />
        <LLink to="/play" className="label relative mb-auto opacity-60 hover:opacity-100">
          {t(UI.bonusStages)}
        </LLink>
        <p className="label relative mb-4" style={{ color: LILAC }}>
          {t(S.kicker)} · {p.year}
        </p>
        <h1 className="relative text-[clamp(4.5rem,19vw,17rem)] leading-[0.8] font-black tracking-[-0.05em]">
          NEXOS
          <br />
          <span style={{ color: LILAC }}>FC</span> 1987
        </h1>
        <div className="relative mt-8 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <p className="max-w-xl text-lg leading-relaxed md:text-xl">{t(S.intro)}</p>
          <button
            onClick={() => rack.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })}
            className="justify-self-start rounded-full px-6 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:-translate-y-0.5"
            style={{ background: INK }}
          >
            {t(S.enter)} ↓
          </button>
        </div>
      </section>

      {/* RACK */}
      <section
        ref={rack}
        id="rack"
        tabIndex={0}
        aria-label={t(S.hint)}
        className="relative h-[100svh] min-h-[560px] overflow-hidden outline-none"
        style={{ background: `radial-gradient(120% 80% at 50% 30%, #fff6fa 0%, ${BG} 55%, #efd0df 100%)` }}
      >
        <div className="marquee pointer-events-none absolute top-[38%] left-0 flex w-max -translate-y-1/2 text-[18vw] leading-none font-black whitespace-nowrap opacity-[0.07]">
          <span>KIT ROOM · VESTUARIO · KIT ROOM · VESTUARIO ·&nbsp;</span>
          <span aria-hidden>KIT ROOM · VESTUARIO · KIT ROOM · VESTUARIO ·&nbsp;</span>
        </div>
        <div className="absolute inset-0">
          <Suspense fallback={<div className="grid h-full place-items-center label opacity-60">Loading rack…</div>}>
            <RackScene items={KITS} index={index} setIndex={go} selected={selected} setSelected={pick} flipped={flipped} reduced={reduced} />
          </Suspense>
        </div>

        {/* top: which kit */}
        <div className="pointer-events-none absolute inset-x-0 top-24 flex items-start justify-between gap-4 px-4 md:top-28 md:px-6">
          <AnimatePresence mode="wait">
            <motion.div key={kit.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
              <p className="label opacity-60">
                {String(index + 1).padStart(2, '0')} / {String(KITS.length).padStart(2, '0')}
              </p>
              <h2 className="mt-1 text-3xl font-semibold tracking-tight md:text-5xl">{t(kit.name)}</h2>
              <div className="mt-3 flex gap-1.5">
                {kit.swatch.map((c) => (
                  <span key={c} className="h-4 w-4 rounded-full ring-1 ring-black/10" style={{ background: c }} />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
          <AnimatePresence>
            {selected !== null && (
              <motion.p
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="hidden max-w-xs rounded-2xl bg-white/70 p-4 text-sm leading-relaxed shadow-xl backdrop-blur md:block"
              >
                {t(kit.note)}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* bottom: controls */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-4 pb-6">
          <div className="flex items-center gap-2 rounded-full bg-white/80 p-1.5 shadow-xl ring-1 ring-black/5 backdrop-blur">
            <button onClick={() => go(index - 1)} aria-label="Previous kit" className="grid h-10 w-10 place-items-center rounded-full hover:bg-black/5">
              <Glyph name="left" size={14} />
            </button>
            {selected === null ? (
              <button onClick={() => pick(index)} className="rounded-full px-5 py-2.5 text-sm font-semibold text-white" style={{ background: INK }}>
                {t(S.take)}
              </button>
            ) : (
              <>
                <button onClick={() => setFlipped((f) => !f)} className="rounded-full px-5 py-2.5 text-sm font-semibold text-white" style={{ background: INK }}>
                  {t(flipped ? S.front : S.back)} <Glyph name="rotate" size={12} />
                </button>
                <button onClick={() => pick(null)} className="rounded-full px-4 py-2.5 text-sm font-semibold hover:bg-black/5">
                  {t(S.hang)}
                </button>
              </>
            )}
            <button onClick={() => go(index + 1)} aria-label="Next kit" className="grid h-10 w-10 place-items-center rounded-full hover:bg-black/5">
              <Glyph name="right" size={14} />
            </button>
          </div>
          <div className="flex gap-1.5">
            {KITS.map((k, i) => (
              <button
                key={k.id}
                onClick={() => go(i)}
                aria-label={t(k.name)}
                className={`h-12 w-12 overflow-hidden rounded-xl bg-white/60 p-1 ring-2 transition md:h-14 md:w-14 ${i === index ? 'ring-current' : 'ring-transparent opacity-60 hover:opacity-100'}`}
              >
                <img src={k.front} alt="" className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
          <p className="label max-w-xl text-center opacity-60">{t(S.hint)}</p>
          {selected !== null && <p className="text-center text-sm leading-relaxed md:hidden">{t(kit.note)}</p>}
        </div>
      </section>

      {/* DETAILS */}
      <section className="px-4 py-24 md:px-6">
        <h2 className="text-[clamp(2.5rem,8vw,7rem)] leading-none font-black tracking-tighter">{t(S.details)}</h2>
        <div className="mt-12 grid gap-4 md:grid-cols-4">
          {DETAILS.map((d, i) => (
            <motion.figure
              key={d.title.en}
              initial={{ opacity: 0, y: 40, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: [-2, 1.5, -1, 2][i] }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ delay: i * 0.08 }}
              className={`overflow-hidden rounded-3xl bg-white shadow-xl ${i % 2 ? 'md:mt-16' : ''}`}
            >
              <div className="aspect-square" style={{ backgroundImage: `url(${d.src})`, backgroundSize: '320%', backgroundPosition: d.pos, backgroundRepeat: 'no-repeat' }} />
              <figcaption className="p-5">
                <p className="font-semibold">{t(d.title)}</p>
                <p className="mt-1 text-sm leading-relaxed opacity-70">{t(d.body)}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* HIGUITA MONSTER */}
      <section className="relative overflow-hidden bg-[#2c47e8] px-4 py-24 text-white md:px-6">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="label text-[#f7d417]">{t(S.monster)}</p>
            <h2 className="mt-3 text-[clamp(3rem,10vw,9rem)] leading-[0.85] font-black tracking-tighter">
              HIGUITA
              <br />
              <span className="text-[#f7d417]">MONSTER</span>
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/85">{t(S.monsterBody)}</p>
            <div className="mt-6 flex h-2 max-w-xs overflow-hidden rounded-full">
              <span className="flex-[2] bg-[#f7d417]" />
              <span className="flex-1 bg-[#1b2a9c]" />
              <span className="flex-1 bg-[#d8262f]" />
            </div>
          </div>
          <div className="relative flex items-center justify-center gap-4">
            <motion.img
              src={K + 'higuita-crest.webp'}
              alt="Higuita Monster crest"
              initial={{ rotate: -12, y: 40, opacity: 0 }}
              whileInView={{ rotate: -6, y: 0, opacity: 1 }}
              viewport={{ once: true }}
              className="w-[34%] drop-shadow-2xl"
            />
            <motion.img
              src={K + 'cyclist-art.webp'}
              alt="Cyclist illustration"
              initial={{ rotate: 10, y: 60, opacity: 0 }}
              whileInView={{ rotate: 4, y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="w-[58%] rounded-3xl bg-white p-4 shadow-2xl"
            />
          </div>
        </div>
      </section>

      <StickerBomb reduced={reduced} />

      {/* SHEETS */}
      <section className="py-24">
        <div className="px-4 md:px-6">
          <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">{t(S.sheets)}</h2>
          <p className="mt-2 opacity-70">{t(S.sheetsBody)}</p>
        </div>
        <div className="no-scrollbar mt-8 flex snap-x gap-4 overflow-x-auto px-4 pb-4 md:px-6">
          {SHEETS.map((s, k) => (
            <button
              key={s.src}
              onClick={() => setOpen(k)}
              className="w-[70vw] shrink-0 cursor-zoom-in snap-start overflow-hidden rounded-2xl shadow-lg transition-transform hover:-translate-y-1 md:w-[28vw]"
            >
              <img src={s.src} alt={`Kit sheet ${k + 1}`} loading="lazy" className="h-auto w-full" />
            </button>
          ))}
        </div>
        <Lightbox images={SHEETS} index={open} onChange={setOpen} title="Nexos FC 1987" />
      </section>

      <LLink to={`/play/${next.slug}`} className="flex items-end justify-between px-4 py-16 text-white md:px-6" style={{ background: INK }}>
        <span className="label text-white/60">{t(UI.next)}</span>
        <span className="text-3xl font-semibold tracking-tight md:text-7xl">{next.title}</span>
      </LLink>
    </article>
  )
}
