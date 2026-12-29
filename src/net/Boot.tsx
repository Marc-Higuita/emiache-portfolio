import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Heat } from '../components/Heat'
import { useT } from '../lib/i18n'
import { usePrefs, useReducedMotion } from '../lib/prefs'
import { TOUCH } from '../lib/gpu'
import { Glyph } from './Glyph'
import './studio.css'

/** What the first screen needs before the visitor can come in. Progress counts real files. */
const ESSENTIAL = ['/studio/sofa.webp', '/studio/lamp.webp', '/studio/human.webp', '/studio/head-16.webp', '/studio/bear-00.webp']

function useEssentialLoad() {
  const [n, setN] = useState(0)
  useEffect(() => {
    let alive = true
    const tick = () => alive && setN((v) => v + 1)
    // a file that fails still counts: the page works without it
    ESSENTIAL.forEach((u) => fetch(u).then((r) => r.blob()).then(tick, tick))
    document.fonts.load('400 100px "EMI Wide"').then(tick, tick)
    return () => {
      alive = false
    }
  }, [])
  return Math.min(1, n / (ESSENTIAL.length + 1))
}

/** The door: the wall of the studio and the name filling with colour. It never opens by itself. */
export function Boot({ onDone }: { onDone: () => void }) {
  const t = useT()
  const reduced = useReducedMotion()
  const { sound, setSound } = usePrefs()
  const p = useEssentialLoad()
  const done = p >= 1
  const [leaving, setLeaving] = useState(false)

  const enter = useCallback(() => {
    if (leaving) return
    if (sound) import('./sound').then((m) => m.play('boot'))
    setLeaving(true)
    setTimeout(onDone, reduced ? 50 : 900)
  }, [leaving, onDone, reduced, sound])

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' && done) || e.key === 'Escape') enter()
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [done, enter])

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  return (
    <motion.div
      className="door"
      role="dialog"
      aria-modal="true"
      aria-label="EMIACHE"
      initial={false}
      animate={leaving ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.8, ease: 'easeInOut' }}
      onClick={() => done && enter()}
      style={{ cursor: done ? 'pointer' : 'progress' }}
    >
      <div className="stu-type stu-behind door-type" style={{ ['--p' as string]: p }} aria-hidden="true">
        <Heat lines={['EMIACHE']} ink={[0.73, 0.77, 0.81]} melt={0.02} />
        <div className="door-fill">
          <Heat lines={['EMIACHE']} melt={0.09} from={0.5} />
        </div>
      </div>
      <div className="sr-only" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)} aria-label={t({ en: 'Loading', es: 'Cargando' })} />
      <div className="door-foot">
        <button
          type="button"
          className="door-go"
          disabled={!done}
          autoFocus
          onClick={(e) => {
            e.stopPropagation()
            enter()
          }}
        >
          {done && <small className="door-hint">{TOUCH ? t({ en: 'Tap to enter', es: 'Entra con un toque' }) : t({ en: 'Click to enter', es: 'Entra con un clic' })}</small>}
          {done ? t({ en: 'Come in', es: 'Entrar' }) : `${Math.round(p * 100)}%`}
        </button>
        <button
          type="button"
          className="door-snd"
          aria-pressed={sound}
          onClick={(e) => {
            e.stopPropagation()
            setSound(!sound)
          }}
        >
          <Glyph name={sound ? 'sound' : 'mute'} size={14} /> {sound ? t({ en: 'Sound on', es: 'Con sonido' }) : t({ en: 'Sound off', es: 'Sin sonido' })}
        </button>
      </div>
    </motion.div>
  )
}
