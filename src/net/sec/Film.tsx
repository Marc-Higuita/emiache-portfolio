import { useEffect, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { again } from '../../lib/again'
import { TOUCH } from '../../lib/gpu'
import { useT } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { CLOSING } from '../copy'
import { context } from '../sound'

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

  // The picture is always mute and the sound travels apart, through the audio of the site: tablets and
  // phones refuse to start a film that has sound, and then nothing would be seen either.
  useEffect(() => {
    const v = vid.current!
    let here = false
    const run = () => {
      if (here && v.paused) v.play().catch(() => {})
    }
    const io = new IntersectionObserver(([e]) => {
      here = e.isIntersecting && !reduced
      if (here) run()
      else {
        // whoever comes back sees it from the start, through to the face at the end
        v.pause()
        v.currentTime = 0
      }
    }, { threshold: 0.15 })
    // one screen before, start bringing it
    const early = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || reduced) return
      v.preload = 'auto'
      early.disconnect()
    }, { rootMargin: '120% 0px' })
    io.observe(v)
    early.observe(v)
    // on low battery even a mute film waits for a touch
    addEventListener('click', run)
    addEventListener('touchend', run, { passive: true })
    v.addEventListener('canplay', run)
    return () => {
      io.disconnect()
      early.disconnect()
      removeEventListener('click', run)
      removeEventListener('touchend', run)
      v.removeEventListener('canplay', run)
    }
  }, [reduced])
  useEffect(() => {
    if (!sound) return
    const v = vid.current!
    let track: AudioBuffer | null = null
    let asked = false
    let now: { src: AudioBufferSourceNode; gain: GainNode; zero: number } | null = null
    const hush = () => {
      delete v.dataset.talk
      if (!now) return
      const t = context().currentTime
      now.gain.gain.setTargetAtTime(0, t, 0.05)
      now.src.stop(t + 0.3)
      now = null
    }
    const follow = async () => {
      if (v.paused) return hush()
      v.dataset.talk = '1'
      if (!track) {
        if (asked) return
        asked = true
        track = await again(async () => context().decodeAudioData(await (await fetch('/studio/metro-2.m4a')).arrayBuffer())).catch(() => null)
        if (!track || v.paused) return
      }
      const c = context()
      if (now && Math.abs(c.currentTime - now.zero - v.currentTime) < 0.2) return
      if (now) hush()
      v.dataset.talk = '1'
      const src = c.createBufferSource()
      const gain = c.createGain()
      src.buffer = track
      gain.gain.value = 0
      gain.gain.setTargetAtTime(1, c.currentTime, 0.03)
      src.connect(gain).connect(c.destination)
      src.start(0, Math.min(v.currentTime, track.duration))
      now = { src, gain, zero: c.currentTime - v.currentTime }
    }
    const on = () => void follow()
    for (const n of ['playing', 'pause', 'timeupdate', 'seeked']) v.addEventListener(n, on)
    on()
    return () => {
      for (const n of ['playing', 'pause', 'timeupdate', 'seeked']) v.removeEventListener(n, on)
      hush()
    }
  }, [sound])

  const [title, ...rest] = t(CLOSING.thanks).split('! ')
  return (
    <footer className="film" ref={ref}>
      <motion.div className="film-gate" style={reduced || TOUCH ? undefined : { scale: zoom }}>
        <video
          onClick={(e) => e.currentTarget.play().catch(() => {})}
          ref={vid} src="/studio/metro-2.mp4" poster="/studio/metro-2.webp" muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true" />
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
