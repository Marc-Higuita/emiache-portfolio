import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useT } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { CLOSING } from '../copy'

/**
 * End credits over the user's own metro film (EMIACHE_Siete_Noches_Voz.blend with the graffiti of
 * EMIACHE_Verde.blend). The black bars open like a cinema screen; it only sounds if the site's sound is on.
 */
export function Film() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sound } = usePrefs()
  const ref = useRef<HTMLElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const bar = useTransform(p, [0.25, 0.95], ['50%', '0%'])
  const zoom = useTransform(p, [0.1, 1], [1.16, 1])
  const rise = useTransform(p, [0.55, 1], ['40%', '0%'])

  useEffect(() => {
    const v = vid.current!
    if (reduced) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {})
      else v.pause()
    }, { threshold: 0.15 })
    io.observe(v)
    return () => io.disconnect()
  }, [reduced])
  useEffect(() => {
    const v = vid.current!
    v.muted = !sound
    // a browser may refuse to play with sound: go on in silence
    if (sound && v.paused === false) v.play().catch(() => ((v.muted = true), v.play().catch(() => {})))
  }, [sound])

  const [title, ...rest] = t(CLOSING.thanks).split('! ')
  return (
    <footer className="film" ref={ref}>
      <motion.div className="film-gate" style={reduced ? undefined : { scale: zoom }}>
        <video ref={vid} src="/studio/metro.mp4" poster="/studio/metro.webp" muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" />
        <i className="film-leak" />
        <i className="film-dust" />
        <i className="film-grain" />
      </motion.div>
      {!reduced && (
        <>
          <motion.i className="film-bar" style={{ height: bar }} />
          <motion.i className="film-bar low" style={{ height: bar }} />
        </>
      )}
      <motion.div className="film-txt" style={reduced ? undefined : { y: rise }}>
        <p className="film-title">{title}!</p>
        <p className="film-sub slant">{rest.join('! ')}</p>
        <ul className="film-roll">
          <li>{t({ en: 'Design', es: 'Diseño' })}</li>
          <li>3D</li>
          <li>{t({ en: 'Code', es: 'Código' })}</li>
          <li>Marco Emilio Higuita</li>
          <li>{new Date().getFullYear()}</li>
        </ul>
      </motion.div>
    </footer>
  )
}
