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
import { Boot } from '../components/Boot'
import '../portfolio.css'
import '../os.css'
import '../signal.css'
import { ChairStory } from '../components/ChairStory'
import { PlayerDesk } from '../components/PlayerDesk'
import '../network.css'

const HeroScene = lazy(() => import('../three/HeroScene'))
export default function Home() {
  const es = useLang() === 'es',
    reduced = useReducedMotion()
  const [boot,setBoot]=useState(()=>!sessionStorage.getItem("emiache-os-start") && !location.hash)
  const { theme,blip } = usePrefs()
  const stage = useRef<HTMLElement>(null),
    progress = useRef(0)
  const [step, setStep] = useState(-1),
    [turns, setTurns] = useState(0),
    [gesture, setGesture] = useState(0)
  const { scrollYProgress } = useScroll({
    target: stage,
    offset: ['start start', 'end end'],
  })
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    progress.current = reduced ? (p < 0.035 ? 0 : 0.4) : p
    setStep(p < 0.035 ? -1 : 0)
  })
  const ink = useTransform(
    scrollYProgress,
    [0, 0.04, 0.12],
    ['#f2f1eb', '#dadbe1', ({blue:'#233ac4',purple:'#5b21d6',white:'#353531',night:'#421c35'})[theme]],
  )
  const pose = () => { setGesture(value => value + 1); blip(1.2) }
  return (
    <>
      {boot&&<Boot onStart={()=>{setBoot(false);sessionStorage.setItem('emiache-os-start','1');blip(1.5)}}/>}
      <section ref={stage} className="intro-track">
        <span id="about" className="about-anchor" />
        <motion.div className={'intro-pin network-pin'+(step>=0?' in-story':'')} style={{ backgroundColor: ink }}>
          {step < 0 && <PlayerDesk es={es}/>}
          {step >= 0 && <ChairStory progress={scrollYProgress} es={es} reduced={reduced}/>}
          <motion.div className={'hero-object' + (step >= 0 ? ' working' : '')} style={{x:useTransform(scrollYProgress,[0,.035,.34,.61,1],reduced?[0,0,0,0,0]:[0,0,-16,18,-10])}}>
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
                angle={turns*Math.PI/6}
                pose={pose}
                reduced={reduced}
                
              />
            </SceneSlot>
          </motion.div>
          {step < 0 && <div className="turntable-controls" role="group" aria-label={es?'Girar el personaje':'Rotate character'}>
            <button aria-label={es?'Girar a la izquierda':'Turn left'} onClick={()=>setTurns(t=>t-1)}>←</button>
            <output>{((turns*30)%360+360)%360}°</output>
            <button aria-label={es?'Girar a la derecha':'Turn right'} onClick={()=>setTurns(t=>t+1)}>→</button>
          </div>}
          {step < 0 && <button className="avatar-key" onClick={pose}>{es?'Animar el avatar':'Animate avatar'}</button>}
          {step>=0 && <div className={'intro-base' + (step >= 0 ? ' inverse' : '')}>
            <span className="micro">
              {step < 0 ? (es ? 'Toca el avatar para animarlo' : 'Touch the avatar to animate') : (es ? 'Diseño interactivo' : 'Interactive design')}

            </span>
            <a href="#gallery" className="scroll-link">
              {es ? 'Explorar obra' : 'Explore work'} <span>↓</span>
            </a>
          </div>}
        </motion.div>
      </section>
      <Gallery />
    </>
  )
}
