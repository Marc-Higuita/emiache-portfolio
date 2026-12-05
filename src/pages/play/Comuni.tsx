import { lazy, Suspense, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PlayShell, Stage } from './PlayShell'
import { Lightbox } from '../../components/Lightbox'
import type { Face } from '../../three/Dice'
import { SIZES } from '../../data/sizes'
import { useT, type L } from '../../lib/i18n'
import { usePrefs } from '../../lib/prefs'

const DiceScene = lazy(() => import('../../three/Dice'))

type Cat = Exclude<Face, 'comodin'>
const DECK: Record<Cat, { count: number; name: L; color: string }> = {
  actuar: { count: 12, name: { en: 'Act', es: 'Actuar' }, color: '#f59e0b' },
  dibujar: { count: 12, name: { en: 'Draw', es: 'Dibujar' }, color: '#22c55e' },
  escribir: { count: 12, name: { en: 'Write', es: 'Escribir' }, color: '#6366f1' },
  reto: { count: 6, name: { en: 'Challenge', es: 'Reto' }, color: '#ef4444' },
}
const card = (c: Cat, n: number) => `/comuni/cards/${c}-${String(n).padStart(2, '0')}.webp`
const BACKS = [1, 2, 3, 4, 5].map((n) => `/comuni/cards/back-0${n}.webp`)

const S = {
  roll: { en: 'Roll the die', es: 'Lanzar el dado' },
  rolling: { en: 'Rolling…', es: 'Rodando…' },
  again: { en: 'Roll again', es: 'Lanzar otra vez' },
  landed: { en: 'It landed on', es: 'Cayó en' },
  wild: { en: 'Wildcard! Leo the fish lets you choose:', es: '¡Comodín! Leo el pez te deja elegir:' },
  help: { en: 'Need help?', es: '¿Necesitas ayuda?' },
  hint: { en: 'Click the die or the button. Then do what the card says.', es: 'Haz clic en el dado o en el botón. Luego haz lo que dice la carta.' },
  deck: { en: 'The deck', es: 'El mazo' },
  context: { en: 'Context', es: 'Contexto' },
  faces: {
    en: 'Die faces: Act, Draw, Write and Challenge once each, plus two wildcard faces with Leo the fish.',
    es: 'Caras del dado: Actuar, Dibujar, Escribir y Reto una vez cada una, más dos caras de comodín con Leo el pez.',
  },
}

export default function Comuni() {
  const t = useT()
  const { blip } = usePrefs()
  const [rollId, setRollId] = useState(0)
  const [rolling, setRolling] = useState(false)
  const [face, setFace] = useState<Face | null>(null)
  const [drawn, setDrawn] = useState<{ cat: Cat; src: string } | null>(null)
  const [help, setHelp] = useState(false)
  const [tab, setTab] = useState<Cat>('actuar')
  const [ctxOpen, setCtxOpen] = useState<number | null>(null)

  const roll = () => {
    if (rolling) return
    setRolling(true)
    setFace(null)
    setDrawn(null)
    setHelp(false)
    setRollId((r) => r + 1)
    blip(0.7)
  }
  const draw = (cat: Cat) => {
    setDrawn({ cat, src: card(cat, 1 + Math.floor(Math.random() * DECK[cat].count)) })
    blip(1.4)
  }
  const onResult = (f: Face) => {
    setRolling(false)
    setFace(f)
    if (f !== 'comodin') draw(f)
  }

  const contextImgs = (SIZES['comuni'] ?? []).map(([s, w, h]) => ({ src: `/work/comuni/${s}.webp`, thumb: `/work/comuni/${s}-sm.webp`, w, h }))

  return (
    <PlayShell
      slug="comuni"
      context={[
        {
          title: { en: 'Problem', es: 'Problema' },
          body: {
            en: 'At the Jesús Amigo school, students with special educational needs had no tool to learn alongside their classmates, so they fell behind on the program’s topics.',
            es: 'En la Institución Educativa y Cultural Jesús Amigo no existía una herramienta para que los estudiantes con NEE aprendieran a la par de sus compañeros, y su proceso se veía afectado.',
          },
        },
        {
          title: { en: 'Goal', es: 'Meta' },
          body: {
            en: 'A tool that brings students with special needs, their classmates and the teacher into the same learning process.',
            es: 'Una herramienta que integre a los estudiantes con NEE, al profesor y a los demás estudiantes en el mismo proceso de aprendizaje.',
          },
        },
        {
          title: { en: 'Solution', es: 'Solución' },
          body: {
            en: 'An analog card game for 10th and 11th graders in Social Communication. Al, Sam, Max and Leo, animals from the parallel universe Neo, guide players through explanations, activities and challenges. A help card lets anyone ask the teacher for a hand.',
            es: 'Un juego de cartas análogo para los grados 10 y 11 de la Media Técnica en Comunicación Social. Al, Sam, Max y Leo, animales del universo paralelo Neo, guían a los jugadores por explicaciones, actividades y retos. La carta-ayuda permite pedir apoyo al docente.',
          },
        },
      ]}
    >
      <Stage className="grid min-h-[34rem] md:grid-cols-[1.1fr_1fr]">
        <div className="relative h-[22rem] md:h-auto">
          <Suspense fallback={null}>
            <DiceScene rollId={rollId} onResult={onResult} onClick={roll} />
          </Suspense>
          <p className="label pointer-events-none absolute bottom-4 left-4 max-w-xs text-muted">{t(S.hint)}</p>
        </div>

        <div className="flex flex-col items-center justify-center gap-5 border-t border-line p-6 md:border-t-0 md:border-l">
          <div className="relative h-[397px] w-[227px]" style={{ perspective: 900 }}>
            <AnimatePresence mode="wait">
              <motion.img
                key={drawn?.src ?? (help ? 'help' : 'back')}
                src={help ? '/comuni/cards/ayuda-01.webp' : (drawn?.src ?? BACKS[1])}
                alt={drawn ? t(DECK[drawn.cat].name) : 'Comuni card'}
                width={227}
                height={397}
                className="absolute inset-0 rounded-xl shadow-2xl"
                initial={{ rotateY: 90, y: 20 }}
                animate={{ rotateY: 0, y: 0 }}
                exit={{ rotateY: -90 }}
                transition={{ duration: 0.35 }}
              />
            </AnimatePresence>
          </div>

          <div className="min-h-[5.5rem] text-center" aria-live="polite">
            {face === 'comodin' && !drawn ? (
              <>
                <p className="mb-3">{t(S.wild)}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {(Object.keys(DECK) as Cat[]).map((c) => (
                    <button key={c} onClick={() => draw(c)} className="chip text-white" style={{ background: DECK[c].color, borderColor: 'transparent' }}>
                      {t(DECK[c].name)}
                    </button>
                  ))}
                </div>
              </>
            ) : drawn ? (
              <p className="text-lg">
                {t(S.landed)}{' '}
                <span className="rounded-full px-3 py-1 font-semibold text-white" style={{ background: DECK[drawn.cat].color }}>
                  {face === 'comodin' ? '★ ' : ''}
                  {t(DECK[drawn.cat].name)}
                </span>
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <button onClick={roll} disabled={rolling} className="rounded-full bg-accent px-6 py-3 font-semibold text-on-accent disabled:opacity-60">
              🎲 {t(rolling ? S.rolling : face ? S.again : S.roll)}
            </button>
            <button onClick={() => setHelp((h) => !h)} className="rounded-full border border-line px-5 py-3 hover:bg-fg hover:text-bg">
              {t(S.help)}
            </button>
          </div>
          <p className="label max-w-sm text-center text-muted">{t(S.faces)}</p>
        </div>
      </Stage>

      <section className="mt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">{t(S.deck)}</h2>
          <div className="flex gap-1.5" role="tablist">
            {(Object.keys(DECK) as Cat[]).map((c) => (
              <button key={c} role="tab" aria-selected={tab === c} onClick={() => setTab(c)} className={`chip ${tab === c ? 'bg-fg text-bg' : ''}`}>
                {t(DECK[c].name)} · {DECK[c].count}
              </button>
            ))}
          </div>
        </div>
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-4">
          {Array.from({ length: DECK[tab].count }, (_, k) => (
            <motion.img
              key={tab + k}
              src={card(tab, k + 1)}
              alt={`${t(DECK[tab].name)} ${k + 1}`}
              width={227}
              height={397}
              loading="lazy"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: k * 0.03 }}
              whileHover={{ y: -12, rotate: -2 }}
              className="w-[170px] shrink-0 rounded-lg shadow-lg md:w-[200px]"
            />
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="label mb-4 text-muted">{t(S.context)}</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {contextImgs.map((img, k) => (
            <button key={img.src} onClick={() => setCtxOpen(k)} className="cursor-zoom-in overflow-hidden rounded-xl bg-bg">
              <img src={img.thumb} alt={`Comuni poster ${k + 1}`} loading="lazy" className="h-auto w-full" />
            </button>
          ))}
        </div>
        <Lightbox images={contextImgs} index={ctxOpen} onChange={setCtxOpen} title="Comuni" />
      </section>
    </PlayShell>
  )
}
