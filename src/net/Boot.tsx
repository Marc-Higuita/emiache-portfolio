import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useT } from '../lib/i18n'
import { usePrefs, useReducedMotion } from '../lib/prefs'
import { TOUCH } from '../lib/gpu'
import { play } from './sound'
import { ahead } from '../lib/ahead'
import { Curtain } from './Curtain'
import { Glyph } from './Glyph'
import './studio.css'

/** What the first screen needs before the visitor can come in. Progress counts real files. */
const ESSENTIAL = ['/studio/fish.webp', '/studio/sofa.webp', '/studio/lamp.webp', '/studio/human.webp', '/studio/head-16.webp', '/studio/bear-00.webp']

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

/** The door: the same curtain of the whole site, counting real files. It never opens by itself. */
export function Boot({ onDone }: { onDone: () => void }) {
  const t = useT()
  const reduced = useReducedMotion()
  const { sound, setSound, sfx } = usePrefs()
  const p = useEssentialLoad()
  const [done, setDone] = useState(false)
  const real = useRef(0)
  const at = useRef({ p: 0, t: 0, born: 0 })
  useEffect(() => {
    real.current = p
  }, [p])
  // files arrive in jumps, the number climbs evenly and never ahead of them
  const go = useCallback(() => {
    const now = performance.now()
    const a = at.current
    // on a very slow machine the door opens anyway
    if (!a.born) a.born = now
    if (now - a.born > 7000 && real.current >= 1) a.p = 1
    a.p = Math.min(real.current, a.p + (a.t ? Math.min(0.06, (now - a.t) / 2600) : 0))
    a.t = now
    if (a.p >= 1) setDone(true)
    return a.p
  }, [])
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    if (done) ahead()
  }, [done])

  const enter = useCallback(() => {
    if (leaving) return
    sfx('door')
    setLeaving(true)
    setTimeout(onDone, reduced ? 50 : 900)
  }, [leaving, onDone, reduced, sfx])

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
      animate={leaving ? (reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }) : { clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: reduced ? 0 : 0.7, ease: [0.7, 0, 0.2, 1] }}
      onClick={() => done && enter()}
      style={{ cursor: done ? 'pointer' : 'progress' }}
    >
      <Curtain go={go} />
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
          {done && (TOUCH ? t({ en: 'Tap to enter', es: 'Toca para entrar' }) : t({ en: 'Click to enter', es: 'Clic para entrar' }))}
        </button>
        <button
          type="button"
          className="door-snd"
          aria-pressed={sound}
          onClick={(e) => {
            e.stopPropagation()
            setSound(!sound)
            if (!sound) play('tap')
          }}
        >
          <Glyph name={sound ? 'sound' : 'mute'} size={14} /> {sound ? t({ en: 'Sound on', es: 'Con sonido' }) : t({ en: 'Sound off', es: 'Sin sonido' })}
        </button>
      </div>
    </motion.div>
  )
}
