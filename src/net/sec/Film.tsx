import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useT } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { CLOSING } from '../copy'

/**
 * End credits over the user's own metro film (EMIACHE_Siete_Noches_Voz.blend with the graffiti of
 * EMIACHE_Verde.blend). Widescreen, untouched, rising out of the links; it only sounds if the site's sound is on.
 */
export function Film() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sound } = usePrefs()
  const ref = useRef<HTMLElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const zoom = useTransform(p, [0.1, 1], [1.08, 1])

  useEffect(() => {
    const v = vid.current!
    if (reduced) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {})
      else {
        // whoever comes back sees it from the start, through to the face at the end
        v.pause()
        v.currentTime = 0
      }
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
        <video ref={vid} src="/studio/metro-2.mp4" poster="/studio/metro-2.webp" muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" />
      </motion.div>
      <p className="film-end">
        {title}!<span>{rest.join('! ')}</span>
      </p>
      <ul className="film-roll">
        <li>{t({ en: 'Design', es: 'Diseño' })}</li>
        <li>3D</li>
        <li>{t({ en: 'Code', es: 'Código' })}</li>
        <li>{new Date().getFullYear()}</li>
      </ul>
    </footer>
  )
}
