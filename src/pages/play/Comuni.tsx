import { Suspense, useEffect, useRef, useState } from 'react'
import { SceneBoundary } from '../../components/SceneSlot'
import { lazyPage } from '../../lib/lazyPage'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import type { Face } from '../../three/Dice'
import { BACK, CATS, type Cat } from '../../data/deck'
import { ScrollParagraph } from '../../components/About'
import { icon } from '../../net/Window'
import { fileOf, storyBeats } from './shared'
import { UI, useLang, useT, type L } from '../../lib/i18n'
import { usePrefs } from '../../lib/prefs'

const CardTable = lazyPage(() => import('../../three/CardTable'))

const PURPLE = '#5b2a86'

const GUIDES = [
  { id: 'al', name: 'Al', role: { en: 'Journalist', es: 'Periodista' }, color: '#f5b04a', cat: 'actuar' as Cat },
  { id: 'sam', name: 'Sam', role: { en: 'Columnist', es: 'Columnista' }, color: '#7070bf', cat: 'escribir' as Cat },
  { id: 'max', name: 'Max', role: { en: 'Photographer', es: 'Fotógrafo' }, color: '#6cbf3a', cat: 'dibujar' as Cat },
  { id: 'leo', name: 'Leo', role: { en: 'Guide', es: 'Guía' }, color: '#0f5f6b', cat: null },
]

const DECK: Record<Cat, { count: number; name: L; color: string; guide: string; how: L }> = {
  actuar: {
    count: 12,
    name: { en: 'Act', es: 'Actuar' },
    color: '#f59e0b',
    guide: 'Al',
    how: {
      en: 'Each card names a genre (comedy, tragedy, monologue…) and asks the group to perform a short scene. Read it aloud, plan for a minute, then act.',
      es: 'Cada carta nombra un género (comedia, tragedia, monólogo…) y le pide al grupo representar una escena corta. Léela en voz alta, planeen un minuto y actúen.',
    },
  },
  escribir: {
    count: 11,
    name: { en: 'Write', es: 'Escribir' },
    color: '#6e6fb8',
    guide: 'Sam',
    how: {
      en: 'Script, drama, documentary, melodrama, myth, tragedy… The card explains the genre in one line and asks for a short text: a happy ending, a poem, a scene.',
      es: 'Guion, drama, documental, melodrama, mito, tragedia… La carta explica el género en una línea y pide un texto corto: un final feliz, un poema, una escena.',
    },
  },
  dibujar: {
    count: 12,
    name: { en: 'Draw', es: 'Dibujar' },
    color: '#5fb236',
    guide: 'Max',
    how: {
      en: 'Storyboards, comics, posters and characters. Draw what the card asks, then explain it to the table so everyone learns the concept.',
      es: 'Storyboards, cómics, afiches y personajes. Dibuja lo que pide la carta y luego explícalo a la mesa para que todos aprendan el concepto.',
    },
  },
  reto: {
    count: 6,
    name: { en: 'Challenge', es: 'Reto' },
    color: '#e8445a',
    guide: 'Leo',
    how: {
      en: 'Paper ghost, deaf ears, mirror mirror, what is it for?, a story built together… Challenges are played in pairs or as a group.',
      es: 'Fantasma de papel, oídos sordos, espejito espejito, ¿para qué sirve?, historia colaborativa… Los retos se juegan en parejas o en grupo.',
    },
  },
}
const cardSrc = (c: Cat, n: number) => `/comuni/cards/${c}-${String(n).padStart(2, '0')}.webp`

const S = {
  roll: { en: 'Roll the die', es: 'Lanzar el dado' },
  rolling: { en: 'Rolling…', es: 'Rodando…' },
  again: { en: 'Roll again', es: 'Lanzar otra vez' },
  wild: { en: 'Wildcard! Leo the fish lets you pick a deck. Tap one on the table.', es: '¡Comodín! Leo el pez te deja elegir. Toca un mazo en la mesa.' },
  tableHint: { en: 'Roll the die. Where it lands, a card turns. Tap the card to flip it.', es: 'Lanza el dado. Donde caiga, se voltea una carta. Toca la carta para girarla.' },
  flip: { en: 'Tap to flip', es: 'Toca para girar' },
  help: { en: 'Help card', es: 'Carta de ayuda' },
  helpText: { en: 'Raise it and the teacher helps you for 3 minutes.', es: 'Levántala y el docente te ayuda durante 3 minutos.' },
  guides: { en: 'Meet the guides', es: 'Los guías' },
  guidesIntro: {
    en: 'Al, Sam, Max and Leo come from Neo, a parallel universe where only animals live and everyone works or studies. Because they are so different, they became experts in inclusive education.',
    es: 'Al, Sam, Max y Leo vienen de Neo, un universo paralelo donde solo viven animales y todos trabajan o estudian. Por ser tan diferentes, se volvieron expertos en educación inclusiva.',
  },
  rules: { en: 'How to play', es: 'Cómo se juega' },
  deck: { en: 'The deck · 41 cards', es: 'El mazo · 41 cartas' },
  table: { en: 'The table', es: 'La mesa' },
  leads: { en: 'Leads', es: 'Guía' },
  what: { en: 'What to do', es: 'Qué hacer' },
  done: { en: 'Done it? Keep the card and pass the turn.', es: '¿Lo lograste? Guarda la carta y pasa el turno.' },
}

const RULES: L[] = [
  { en: 'Roll the die.', es: 'Tira el dado.' },
  { en: 'Draw a card of the colour the die shows.', es: 'Saca la carta del mismo color que indique el dado.' },
  { en: 'Read it carefully and out loud.', es: 'Léela con atención y en voz alta.' },
  { en: 'Do the activity or challenge.', es: 'Haz la actividad o el reto.' },
  { en: 'Done it? Keep the card; the turn passes to your right.', es: '¿Lo lograste? Guarda la carta y el turno pasa a la persona de tu lado.' },
  { en: 'Stuck? Use the help card: the teacher helps for the time it allows.', es: '¿Necesitas ayuda? Usa la carta de ayuda: el docente te apoya el tiempo que permita la carta.' },
]

/** A card that flips: back (deck) → front (activity) → info, and around again. */
function FlipCard({ cat, src, onClose }: { cat: Cat; src: string; onClose: () => void }) {
  const t = useT()
  const { sfx } = usePrefs()
  const [turns, setTurns] = useState(0)
  useEffect(() => {
    const id = setTimeout(() => setTurns(1), 450)
    return () => clearTimeout(id)
  }, [])
  const d = DECK[cat]
  const showInfo = turns >= 2
  return (
    <motion.div
      className="absolute inset-0 z-20 grid place-items-center bg-black/30 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.button
        aria-label={t(S.flip)}
        onClick={(e) => {
          e.stopPropagation()
          setTurns((n) => n + 1)
          sfx('card')
        }}
        initial={{ y: 160, scale: 0.4, rotate: -10 }}
        animate={{ y: 0, scale: 1, rotate: 0 }}
        exit={{ y: 160, scale: 0.4, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 18 }}
        className="relative h-[min(444px,62vh)] w-auto cursor-pointer"
        style={{ aspectRatio: '227 / 397', perspective: 1200 }}
      >
        <motion.div
          className="relative h-full w-full"
          style={{ transformStyle: 'preserve-3d' }}
          animate={{ rotateY: turns * 180 }}
          transition={{ type: 'spring', stiffness: 90, damping: 14 }}
        >
          {/* even turns: deck back, later the info side */}
          <div className="absolute inset-0 overflow-hidden rounded-2xl shadow-2xl [backface-visibility:hidden]">
            {showInfo ? (
              <div className="flex h-full flex-col justify-between p-5 text-left text-white" style={{ background: d.color }}>
                <div>
                  <p className="label opacity-80">
                    {t(S.leads)}: {d.guide}
                  </p>
                  <p className="mt-1 text-4xl font-semibold tracking-tight">{t(d.name)}</p>
                </div>
                <div>
                  <p className="label opacity-80">{t(S.what)}</p>
                  <p className="mt-1 text-[15px] leading-snug">{t(d.how)}</p>
                </div>
                <p className="label rounded-lg bg-black/20 p-2 leading-relaxed">{t(S.done)}</p>
              </div>
            ) : (
              <img src={BACK[cat]} alt="" className="h-full w-full object-cover" />
            )}
          </div>
          {/* odd turns: the activity */}
          <div className="absolute inset-0 overflow-hidden rounded-2xl shadow-2xl [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <img src={src} alt={`${t(d.name)} card`} className="h-full w-full object-cover" />
          </div>
        </motion.div>
        <span className="label absolute -bottom-9 left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1 whitespace-nowrap text-black">{t(S.flip)}</span>
      </motion.button>
    </motion.div>
  )
}

/** One category as a fanned hand of cards. */
function Fan({ cat, onOpen }: { cat: Cat; onOpen: (src: string) => void }) {
  const t = useT()
  const d = DECK[cat]
  const n = d.count
  return (
    <div className="relative">
      <p className="label mb-2 flex items-center gap-2">
        <span className="size-3 rounded-full" style={{ background: d.color }} /> {t(d.name)} · {n}
      </p>
      <div className="relative h-[19rem] md:h-[22rem]">
        {Array.from({ length: n }, (_, k) => {
          const a = (k - (n - 1) / 2) * (n > 8 ? 6 : 9)
          return (
            <motion.button
              key={k}
              onClick={() => onOpen(cardSrc(cat, k + 1))}
              className="absolute bottom-0 left-1/2 w-[120px] origin-[50%_140%] md:w-[140px]"
              style={{ marginLeft: -70, zIndex: k }}
              initial={{ rotate: 0, y: 40, opacity: 0 }}
              whileInView={{ rotate: a, y: 0, opacity: 1 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ type: 'spring', stiffness: 120, damping: 16, delay: k * 0.03 }}
              whileHover={{ y: -40, scale: 1.12, zIndex: 50, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
              whileTap={{ y: -40, scale: 1.12, zIndex: 50, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
            >
              <img src={cardSrc(cat, k + 1)} alt={`${t(d.name)} ${k + 1}`} loading="lazy" className="w-full rounded-lg shadow-xl" />
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

export default function Comuni() {
  const t = useT()
  const { sfx } = usePrefs()
  const [rollId, setRollId] = useState(0)
  const [rolling, setRolling] = useState(false)
  const [face, setFace] = useState<Face | null>(null)
  const [drawn, setDrawn] = useState<{ cat: Cat; src: string } | null>(null)
  const [help, setHelp] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const hero = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '40%'])
  const f = fileOf('comuni')
  const lang = useLang()
  const story = storyBeats(f.story[lang], [[0], [1], [2], [3, 4], [5]])
  const table = useRef<HTMLElement>(null)
  const { scrollYProgress: approach } = useScroll({ target: table, offset: ['start end', 'start start'] })
  const fly = [
    useTransform(approach, [0.2, 0.9], ['-60vw', '0vw']),
    useTransform(approach, [0.3, 0.95], ['-60vw', '0vw']),
    useTransform(approach, [0.3, 0.95], ['60vw', '0vw']),
    useTransform(approach, [0.2, 0.9], ['60vw', '0vw']),
  ]
  const tableScale = useTransform(approach, [0, 1], [0.82, 1])

  const roll = () => {
    if (rolling) return
    setRolling(true)
    setFace(null)
    setDrawn(null)
    setRollId((r) => r + 1)
    sfx('dice')
  }
  const reveal = (cat: Cat) => {
    setDrawn({ cat, src: cardSrc(cat, 1 + Math.floor(Math.random() * DECK[cat].count)) })
    sfx('card')
  }
  const draw = (cat: Cat) => {
    if (!rolling) reveal(cat)
  }
  const onResult = (f: Face) => {
    setRolling(false)
    setFace(f)
    if (f !== 'comodin') setTimeout(() => reveal(f), 250)
  }

  return (
    <article className="overflow-x-clip text-white" style={{ background: PURPLE }}>
      {/* HERO */}
      <section ref={hero} className="relative flex min-h-dvh flex-col justify-end overflow-hidden px-4 pt-28 pb-10 md:px-6">
        <div className="absolute inset-x-0 top-24 flex justify-center gap-3 md:gap-6">
          {GUIDES.map((g, i) => (
            <motion.img
              key={g.id}
              src={`/comuni/guides/${g.id}.webp`}
              alt={`${g.name}, ${t(g.role)}`}
              className="w-[22vw] max-w-[220px] rounded-2xl shadow-2xl"
              initial={{ y: 80, opacity: 0, rotate: 0 }}
              animate={{ y: [0, 0], opacity: 1, rotate: [-6, 4, -3, 5][i] }}
              transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 0.1 + i * 0.08 }}
              whileHover={{ y: -16, rotate: 0 }}
              whileTap={{ y: -16, rotate: 0 }}
            />
          ))}
        </div>
        <motion.div style={{ y: titleY }} className="relative">
          <p className="label text-white/70">
            <span className="font-mono normal-case">{f.file}</span> · {t(f.type)} · {t(f.tags)}
          </p>
          <h1 className="text-[19.5vw] md:text-[clamp(5rem,22vw,22rem)] leading-[0.78] font-black tracking-tighter">COMUNI</h1>
          <p className="mt-4 max-w-3xl text-3xl leading-tight font-black tracking-tight md:text-5xl">{t(f.title)}</p>
          <p className="label mt-4 text-[#ffd23a]">{t(f.hook)}</p>
        </motion.div>
      </section>

      {/* STORY, read as you scroll */}
      <section className="space-y-[18vh] bg-[#f3eefb] px-4 py-[18vh] text-[#2a1442] md:px-6">
        {story.map((x, i) => (
          <ScrollParagraph key={i} text={x} />
        ))}
      </section>

      {/* GUIDES */}
      <section className="bg-[#f3eefb] px-4 py-24 text-[#2a1442] md:px-6">
        <p className="label opacity-70">02 · {t(S.guides)}</p>
        <p className="mt-3 max-w-3xl text-2xl leading-snug md:text-4xl">{t(S.guidesIntro)}</p>
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {GUIDES.map((g, i) => (
            <motion.div
              key={g.id}
              initial={{ y: 60, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="overflow-hidden rounded-3xl"
              style={{ background: g.color }}
            >
              <img src={`/comuni/guides/${g.id}.webp`} alt="" className="aspect-[237/319] w-full object-cover" />
              <div className="p-4 text-white">
                <p className="text-3xl font-black">{g.name}</p>
                <p className="label opacity-90">
                  {t(g.role)} · {g.cat ? t(DECK[g.cat].name) : t(S.help)}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* RULES */}
      <section className="px-4 py-24 md:px-6">
        <p className="label text-white/70">03 · {t(S.rules)}</p>
        <ol className="mt-8 grid gap-x-10 md:grid-cols-2">
          {RULES.map((r, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="flex items-baseline gap-5 border-b border-white/20 py-5"
            >
              <span className="text-5xl font-black text-[#ffd23a]">{i + 1}</span>
              <span className="text-xl md:text-2xl">{t(r)}</span>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* THE DECK, fanned */}
      <section className="bg-[#2a1442] px-4 py-24 md:px-6">
        <p className="label text-white/70">04 · {t(S.deck)}</p>
        <div className="mt-10 grid gap-x-8 gap-y-16 md:grid-cols-2">
          {CATS.map((c) => (
            <Fan key={c} cat={c} onOpen={setPreview} />
          ))}
        </div>
        <AnimatePresence>
          {preview && (
            <motion.button
              className="fixed inset-0 z-[70] grid place-items-center bg-black/80"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreview(null)}
              aria-label={t(UI.close)}
            >
              <motion.img src={preview} alt="" initial={{ scale: 0.6, rotateY: 90 }} animate={{ scale: 1, rotateY: 0 }} className="h-[min(500px,80vh)] rounded-2xl" />
            </motion.button>
          )}
        </AnimatePresence>
      </section>

      {/* THE TABLE: the climax, free and large; the guides gather around it as you approach */}
      <section ref={table} id="table" className="relative min-h-dvh overflow-hidden px-4 pt-20 pb-10 md:px-6" style={{ background: 'radial-gradient(120% 80% at 50% 70%, #6b34a0 0%, #3d1c5c 55%, #2a1442 100%)' }}>
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label text-white/70">05 · {t(S.table)}</p>
            <h2 className="mt-2 max-w-4xl text-5xl font-black tracking-tighter md:text-8xl">{t(f.micro[2])}</h2>
            <p className="mt-3 max-w-2xl text-xl text-white/80">{t(S.tableHint)}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={roll} disabled={rolling} className="flex items-center gap-2 rounded-full bg-[#ffd23a] px-6 py-3 font-semibold text-black disabled:opacity-60">
              <img src={icon('dado')} alt="" className="h-5 w-5" style={{ imageRendering: 'pixelated' }} /> {t(rolling ? S.rolling : face ? S.again : S.roll)}
            </button>
            <button onClick={() => setHelp(true)} className="flex items-center gap-2 rounded-full border border-white/40 px-5 py-3 hover:bg-white hover:text-black">
              <img src={icon('pez')} alt="" className="h-5 w-5" style={{ imageRendering: 'pixelated' }} /> {t(S.help)}
            </button>
          </div>
        </div>
        {GUIDES.map((g, i) => (
          <motion.img
            key={g.id}
            src={`/comuni/guides/${g.id}.webp`}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute z-20 hidden w-[11vw] max-w-[170px] rounded-2xl shadow-2xl md:block"
            style={{ x: fly[i], rotate: [-10, 8, -6, 12][i], left: ['2%', '9%', '80%', '88%'][i], top: ['40%', '72%', '70%', '38%'][i] }}
          />
        ))}
        <motion.div className="relative mt-6 h-[78vh] min-h-[30rem]" style={{ scale: tableScale }}>
          <SceneBoundary fallback={null}>
          <Suspense fallback={null}>
            <CardTable rollId={rollId} onResult={onResult} onPick={draw} glow={drawn?.cat ?? null} felt="#4a2370" />
          </Suspense>
          </SceneBoundary>
          <div className="pointer-events-none absolute bottom-4 left-5 flex flex-wrap gap-1.5">
            {CATS.map((c) => (
              <span key={c} className="label rounded-full px-2.5 py-1" style={{ background: DECK[c].color }}>
                {t(DECK[c].name)}
              </span>
            ))}
          </div>
          <AnimatePresence>
            {face === 'comodin' && !drawn && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute bottom-5 left-1/2 flex w-[min(90%,32rem)] -translate-x-1/2 items-center gap-3 rounded-2xl bg-[#0f5f6b] px-4 py-3 text-center"
              >
                <img src={icon('pez')} alt="" className="h-6 w-6" style={{ imageRendering: 'pixelated' }} /> {t(S.wild)}
              </motion.p>
            )}
          </AnimatePresence>
          <AnimatePresence>{drawn && <FlipCard key={drawn.src + rollId} cat={drawn.cat} src={drawn.src} onClose={() => setDrawn(null)} />}</AnimatePresence>
          <AnimatePresence>
            {help && (
              <motion.div className="absolute inset-0 z-30 grid place-items-center bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setHelp(false)}>
                <motion.div initial={{ y: 120, rotate: 8 }} animate={{ y: 0, rotate: -3 }} exit={{ y: 120 }} className="text-center">
                  <img src="/comuni/cards/ayuda-03.webp" alt={t(S.help)} className="mx-auto h-[min(420px,52vh)] rounded-2xl shadow-2xl" />
                  <p className="mt-4">{t(S.helpText)}</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        <p className="label relative z-10 mt-4 text-center text-white/70">{t(f.micro[4])}</p>
      </section>

    </article>
  )
}
