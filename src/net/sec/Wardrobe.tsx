import { useRef, useState } from 'react'
import { lazyPage } from '../../lib/lazyPage'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useLang, useT } from '../../lib/i18n'
import { TOUCH } from '../../lib/gpu'
import { twice } from '../../lib/point'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { Heat } from '../../components/Heat'
import { SceneSlot } from '../../components/SceneSlot'
import { BACK, FRONT, GARMENTS, GARMENT_TITLE, LOOKS, type WardCtl } from '../../data/rack'
import { WARDROBE } from '../copy'
import { Glyph } from '../Glyph'
import { useNear } from './shared'
import { WardrobeCover } from './WardrobeCover'

const WardrobeScene = lazyPage(() => import('../../three/WardrobeScene'))

/** The user's own photos and product picks, baked as pixel duotones (never shown as is). */
// /ropa is cached for a year: replacing a photo needs a new folder name, or old visitors keep the old one
const LIFE = Array.from({ length: 13 }, (_, i) => `/ropa/life-2/l${String(i + 1).padStart(2, '0')}.webp`)


/** A word of the closing text: lights up with the scroll, and dims again when scrolling back up. */
function OutroWord({ w, p, a, pic }: { w: string; p: MotionValue<number>; a: number; pic: string | null }) {
  const d = 0.04
  const opacity = useTransform(p, [a - d, a], [0.12, 1])
  const scale = useTransform(p, [a - d * 1.5, a], [0.2, 1])
  const rotate = useTransform(p, [a - d * 1.5, a], [-14, 0])
  return (
    <span>
      {pic && <motion.img className="ward2-pic" src={pic} alt="" loading="lazy" style={{ scale, rotate, opacity }} />}
      <motion.span className="ward2-word" style={{ opacity }}>
        {w}
      </motion.span>{' '}
    </span>
  )
}

/** Closing block after the rack: big title sliding in, then the text written by the scroll, both ways. */
function Outro() {
  const t = useT()
  const lang = useLang()
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 80%', 'end 30%'] })
  const words = t(WARDROBE.outro).split(' ')
  const n = words.length
  const endO = useTransform(p, [0.9, 1], [0, 1])
  return (
    <div ref={ref} className="ward2-outro" aria-label={`${WARDROBE.outroTitle[lang].join(' ')} ${t(WARDROBE.outro)} ${t(WARDROBE.outroEnd)}`}>
      {/* the same heat, inverted: the blue of the cover takes over */}
      <Heat light={0.26} className="ward2-cold" />
      <div className="ward2-melt">
        <Heat lines={WARDROBE.outroTitle[lang]} light={0.16} melt={0.07} from={0.55} wave={1} />
      </div>
      <p className="ward2-story" aria-hidden="true">
        {words.map((w, k) => {
          const pic = k > 0 && k % 7 === 3 && k < n - 2 ? (LIFE[Math.floor(k / 7)] ?? null) : null
          const a = reduced ? 0 : 0.2 + (k / n) * 0.68
          return <OutroWord key={k} w={w} p={p} a={a} pic={pic} />
        })}
      </p>
      <motion.p className="px ward2-soon" aria-hidden="true" style={reduced ? undefined : { opacity: endO }}>
        {t(WARDROBE.outroEnd)}
      </motion.p>
    </div>
  )
}

/** One line of the intro: fades and slides in for its slice of the scroll, then leaves. */
function Line({ text, p, a, b, k }: { text: string; p: MotionValue<number>; a: number; b: number; k: number }) {
  const f = 0.035
  const opacity = useTransform(p, [a - f, a, b, b + f], [0, 1, 1, 0])
  const y = useTransform(p, [a - f, b + f], [60, -60])
  const blur = useTransform(p, [a - f, a, b, b + f], ['blur(10px)', 'blur(0px)', 'blur(0px)', 'blur(10px)'])
  return (
    <motion.p className={'ward2-line' + (k % 2 ? ' r' : '')} style={{ opacity, y, filter: blur }}>
      {text}
    </motion.p>
  )
}

/** The rack keeps its own names; English shows them in English. */
const IN_EN: Record<string, string> = { Ciclismo: 'Cycling', Rosa: 'Pink', Lila: 'Lilac', Tigre: 'Tiger' }

export function Wardrobe() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const wrap = useRef<HTMLElement>(null)
  const pair = useRef(twice())
  const near = useNear(wrap, '10% 0px')
  const [i, setI] = useState(0)
  const [side, setSide] = useState<'front' | 'back'>('front')
  const [zoom, setZoom] = useState(false)
  const [look, setLook] = useState(0)
  const [jump, setJump] = useState<{ i: number; n: number } | null>(null)
  const ctl = useRef<WardCtl>({ i: 0, phase: FRONT, zoom: 0, busy: false, intro: reduced ? 1 : 0 })
  const lang = useLang()
  const named = (g: string) => (lang === 'en' ? (IN_EN[g] ?? g) : g)
  const track = useRef<HTMLDivElement>(null)
  const { scrollYProgress: p } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const lines = WARDROBE.body[lang].match(/[^.]+[.]+(\s|$)/g)?.map((x) => x.trim()) ?? [WARDROBE.body[lang]]
  const END = 0.66
  const [arrived, setArrived] = useState(reduced)
  useMotionValueEvent(p, 'change', (v) => {
    if (reduced) return
    ctl.current.intro = Math.min(1, Math.max(0, (v - 0.04) / (END - 0.04)))
    setArrived(v > END)
  })
  // first the plain orange, then its texture, and only then the runway
  const skin = useTransform(p, [0, 0.05], [0, 1])
  const figure = useTransform(p, [0.035, 0.09], [0, 1])
  const stageO = useTransform(p, [END - 0.06, END + 0.04], [0, 1])
  const drag = useRef<{ x: number; phase: number; t: number } | null>(null)

  const go = (n: number) => {
    const k = (n + GARMENTS.length) % GARMENTS.length
    setI(k)
    setSide('front')
    ctl.current.i = k
    ctl.current.phase = FRONT
    sfx('hanger')
  }
  const turn = (s: 'front' | 'back') => {
    setSide(s)
    ctl.current.phase = s === 'front' ? FRONT : BACK
    sfx('cloth')
  }
  const inspect = (on: boolean) => {
    setZoom(on)
    ctl.current.zoom = on ? 1 : 0
    sfx('cloth')
  }
  const phrase = t(WARDROBE.phrases[(i * 2 + (side === 'back' ? 1 : 0)) % WARDROBE.phrases.length])

  return (
    <section id="wardrobe" ref={wrap} className={'net-sec ward2' + (reduced ? ' still' : '')}>
      <WardrobeCover />
      <div ref={track} className="ward2-track">
      <motion.div className="ward2-sticky" style={reduced ? undefined : { ['--in' as string]: figure }}>
      <motion.div className="ward2-skin" style={reduced ? undefined : { opacity: skin }} aria-hidden="true">
        <Heat light={0.24} className="ward2-heat" />
      </motion.div>
      <div className="grain" aria-hidden="true" />
      {reduced ? (
        <p className="sec-body ward2-body">{t(WARDROBE.body)}</p>
      ) : (
        <div className="ward2-lines" aria-label={t(WARDROBE.body)}>
          {lines.map((l, k) => {
            const span = (END - 0.1) / lines.length
            const a = 0.08 + k * span
            return <Line key={k} k={k} text={l} p={p} a={a} b={a + span * 0.7} />
          })}
        </div>
      )}

      <div className={'ward2-stage' + (zoom ? ' zoomed' : '') + (arrived ? ' arrived' : '')}>
        {/* editorial type that changes as the rack is explored */}
        <motion.div className="ward2-hot" aria-hidden="true" style={{ opacity: reduced ? 1 : stageO, ['--len' as string]: named(GARMENT_TITLE[i]).length }}>
          <motion.div key={GARMENTS[i]} initial={reduced ? false : { y: '18%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, ease: [0.2, 0.9, 0.1, 1] }}>
            <Heat lines={[named(GARMENT_TITLE[i]).toUpperCase()]} light={0.12} melt={0.07} from={0.5} wave={1} />
          </motion.div>
        </motion.div>
        <motion.div className="ward2-type" aria-hidden="true" style={{ opacity: reduced ? 1 : stageO }}>
          <AnimatePresence mode="wait">
            <motion.p key={phrase} className="ward2-phrase" initial={reduced ? false : { opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35 }}>
              {phrase}
            </motion.p>
          </AnimatePresence>
          <p className="ward2-n game">
            {String(i + 1).padStart(2, '0')}
            <span>/{String(GARMENTS.length).padStart(2, '0')}</span>
          </p>
          <p className="ward2-side px">{side === 'front' ? t({ en: 'FRONT VIEW', es: 'VISTA FRONTAL' }) : t({ en: 'BACK VIEW', es: 'VISTA TRASERA' })} · {zoom ? 'ZOOM 2X' : t({ en: 'Designed to be worn.', es: 'Diseñado para usarse.' })}</p>
          <p className="ward2-run px">
            {t({ en: 'RUNWAY', es: 'PASARELA' })} · LOOK {look + 1}/{LOOKS.length} · {LOOKS[look]}
          </p>
        </motion.div>

        <div
          className="ward2-canvas"
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, phase: ctl.current.phase, t: performance.now() }
            ctl.current.busy = true
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d || (e.pointerType !== 'mouse' && Math.abs(e.clientX - d.x) < 10)) return
            ctl.current.phase = Math.max(0.5, Math.min(4.5, d.phase + ((e.clientX - d.x) / 260) * 1.75))
          }}
          onPointerUp={(e) => {
            const d = drag.current
            drag.current = null
            ctl.current.busy = false
            if (!d) return
            const dx = e.clientX - d.x
            const fast = Math.abs(dx) / Math.max(1, performance.now() - d.t) > (e.pointerType === 'mouse' ? 0.9 : 0.5)
            if (fast && Math.abs(dx) > 60) go(i + (dx < 0 ? 1 : -1)) // flick: next garment
            else if (Math.abs(dx) > 10) setSide(Math.abs(ctl.current.phase - BACK) < Math.abs(ctl.current.phase - FRONT) ? 'back' : 'front')
          }}
          // the finger turned out to be scrolling: the garment goes back to how it was
          onPointerCancel={() => {
            if (drag.current) ctl.current.phase = drag.current.phase
            drag.current = null
            ctl.current.busy = false
          }}
          onClick={(e) => pair.current(e) && inspect(!zoom)}
        >
          <SceneSlot poster={<img src="/studio/poster-rack.webp" alt="" />}>
            <WardrobeScene active={near} reduced={reduced} ctl={ctl} look={jump} onLook={setLook} />
          </SceneSlot>
        </div>

        <motion.div className="ward2-ctl" style={{ opacity: reduced ? 1 : stageO }}>
          <div className="ward2-rail" role="group" aria-label={t({ en: 'Garments', es: 'Prendas' })}>
            <button type="button" className="key" onClick={() => go(i - 1)} aria-label={t({ en: 'Previous garment', es: 'Prenda anterior' })}>
              <Glyph name="left" size={12} />
            </button>
            {GARMENTS.map((g, k) => (
              <button key={g} type="button" className={'ward2-chip px' + (k === i ? ' on' : '')} aria-pressed={k === i} onClick={() => go(k)}>
                {String(k + 1).padStart(2, '0')} {k > 1 ? `${GARMENT_TITLE[k]} ${named(g)}` : named(g)}
              </button>
            ))}
            <button type="button" className="key" onClick={() => go(i + 1)} aria-label={t({ en: 'Next garment', es: 'Prenda siguiente' })}>
              <Glyph name="right" size={12} />
            </button>
          </div>
          <div className="ward2-rail">
            <button type="button" className={'key' + (side === 'front' ? ' on' : '')} aria-pressed={side === 'front'} onClick={() => turn('front')}>
              {t({ en: 'Front', es: 'Frente' })}
            </button>
            <button type="button" className={'key' + (side === 'back' ? ' on' : '')} aria-pressed={side === 'back'} onClick={() => turn('back')}>
              {t({ en: 'Back', es: 'Espalda' })}
            </button>
            <button type="button" className={'key' + (zoom ? ' on' : '')} aria-pressed={zoom} onClick={() => inspect(!zoom)}>
              <Glyph name={zoom ? 'minus' : 'plus'} size={10} /> {zoom ? t({ en: 'Back to the room', es: 'Volver al cuarto' }) : t({ en: 'Inspect garment', es: 'Inspeccionar prenda' })}
            </button>
            <span className="ward2-sep" />
            {LOOKS.map((l, k) => (
              <button key={l} type="button" className={'key' + (look === k ? ' on' : '')} aria-pressed={look === k} onClick={() => { setJump({ i: k, n: Date.now() }); sfx('cloth') }}>
                {l}
              </button>
            ))}
          </div>
          <p className="px dim ward2-tip">
            {TOUCH
              ? t({ en: 'Drag to turn the garment. Flick to change it. Double-tap to zoom.', es: 'Arrastra para girar la prenda. Desliza rápido para cambiarla. Toca dos veces para acercar.' })
              : t({ en: 'Drag to turn the garment. Flick to change it. Double-click to zoom.', es: 'Arrastra para girar la prenda. Desliza rápido para cambiarla. Doble clic para acercar.' })}
          </p>
        </motion.div>
      </div>
      </motion.div>
      </div>
      <Outro />
    </section>
  )
}
