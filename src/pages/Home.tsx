import { lazy, useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion'
import { useLang } from '../lib/i18n'
import { usePrefs, useReducedMotion } from '../lib/prefs'
import { SceneSlot } from '../components/SceneSlot'
import { Gallery } from '../components/Gallery'
import '../portfolio.css'

const HeroScene = lazy(() => import('../three/HeroScene'))
const copy = [
  [
    'Diseño para gente que se mueve.',
    'I design for people in motion.',
    'Del Giro d’Italia Women al hockey subacuático de Colombia.',
    'From the Giro d’Italia Women to Colombia’s underwater hockey team.',
  ],
  [
    'Del papel a la cancha.',
    'From print to the pitch.',
    'En Nexos, una idea puede terminar impresa en un periódico o en una camiseta.',
    'At Nexos, an idea can end up on a newspaper page or on a jersey.',
  ],
  [
    'Hay historias en las que puedes entrar.',
    'Some stories let you step inside.',
    'En Barro Ancestral diseñé cómo explorar un territorio tairona en realidad virtual.',
    'For Barro Ancestral, I designed ways to explore Tairona territory in VR.',
  ],
]
export default function Home() {
  const es = useLang() === 'es',
    reduced = useReducedMotion()
  const { blip } = usePrefs()
  const stage = useRef<HTMLElement>(null),
    progress = useRef(0)
  const [step, setStep] = useState(-1),
    [wire, setWire] = useState(false),
    [gesture, setGesture] = useState(0)
  const { scrollYProgress } = useScroll({
    target: stage,
    offset: ['start start', 'end end'],
  })
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    progress.current = reduced ? (p < 0.36 ? 0 : 0.36) : p
    setStep(p < 0.36 ? -1 : Math.min(2, Math.floor((p - 0.36) / 0.22)))
  })
  const ink = useTransform(
    scrollYProgress,
    [0, 0.18, 0.35],
    ['#f2f1eb', '#dadbe1', '#233ac4'],
  )
  const fade = useTransform(scrollYProgress, [0, 0.14], [1, 0])
  const toggle = () => {
    setWire((v) => !v)
    blip()
  }
  return (
    <>
      <section ref={stage} className="intro-track">
        <span id="about" className="about-anchor" />
        <motion.div className="intro-pin" style={{ backgroundColor: ink }}>
          <motion.div
            className="intro-grid"
            style={{ opacity: fade }}
            aria-hidden="true"
          >
            <i />
            <b />
          </motion.div>
          <motion.div className="intro-name" style={{ opacity: fade }}>
            <span className="micro">Medellín, Colombia</span>
            <h1>
              Marco
              <br />
              <em>Higuita</em>
            </h1>
          </motion.div>
          {step >= 0 && (
            <div className="intro-story" key={step}>
              <p className="micro">{es ? 'Sobre mí' : 'About me'}</p>
              <h2>{copy[step][es ? 0 : 1]}</h2>
              <p>{copy[step][es ? 2 : 3]}</p>
            </div>
          )}
          <div className={'hero-object' + (step >= 0 ? ' working' : '')}>
            <SceneSlot
              fallback={
                <img
                  className="avatar-poster"
                  src="/brand/avatar.webp"
                  alt="Marco Higuita"
                />
              }
            >
              <HeroScene
                gesture={gesture}
                progress={progress}
                wire={wire}
                toggle={toggle}
                reduced={reduced}
                onImpact={() => blip(0.55)}
              />
            </SceneSlot>
          </div>
          <motion.div
            className="hero-tools"
            style={{
              opacity: fade,
              visibility: step >= 0 ? 'hidden' : 'visible',
            }}
          >
            <span className="micro">
              {es ? 'Vista del personaje' : 'Character view'}
            </span>
            <button aria-pressed={wire} onClick={toggle}>
              <span aria-hidden="true">◇</span>
              {wire
                ? es
                  ? 'Ver textura'
                  : 'Show texture'
                : es
                  ? 'Ver malla'
                  : 'Wireframe'}
            </button>
            <button
              onClick={() => {
                setGesture((v) => v + 1)
                blip(1.2)
              }}
            >
              <span aria-hidden="true">↻</span>
              {es ? 'Otra pose' : 'Next pose'}
            </button>
          </motion.div>
          <div className={'intro-base' + (step >= 0 ? ' inverse' : '')}>
            <span className="micro">
              {es ? 'Diseño interactivo' : 'Interactive design'}
              <br />
              3D · Motion · VR
            </span>
            <a href="#gallery" className="scroll-link">
              {es ? 'Explorar obra' : 'Explore work'} <span>↓</span>
            </a>
          </div>
        </motion.div>
      </section>
      <Gallery />
    </>
  )
}
