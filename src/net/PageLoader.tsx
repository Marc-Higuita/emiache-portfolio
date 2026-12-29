import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { Heat } from '../components/Heat'
import { useT, type L } from '../lib/i18n'
import { useReducedMotion } from '../lib/prefs'

const isEs = (path: string) => /^\/es(\/|$)/.test(path)
const isCase = (path: string) => /\/play\//.test(path)

/** What the marker writes under the name: where the visitor is going. */
function note(from: string, to: string): L {
  if (isEs(from) !== isEs(to)) return isEs(to) ? { en: 'en español', es: 'en español' } : { en: 'in English', es: 'in English' }
  return isCase(to) ? { en: 'opening the case', es: 'abriendo el caso' } : { en: 'back to the start', es: 'de vuelta al inicio' }
}

/**
 * Curtain between pages (language, a case, the way back): the wall of heat rises, the name
 * melts on it and the same marker of the sofa says where we are going.
 */
export function PageLoader() {
  const { pathname } = useLocation()
  const t = useT()
  const reduced = useReducedMotion()
  const was = useRef(pathname)
  const [go, setGo] = useState<{ n: number; say: L } | null>(null)
  useEffect(() => {
    if (was.current === pathname) return
    const say = note(was.current, pathname)
    was.current = pathname
    setGo((g) => ({ n: (g?.n ?? 0) + 1, say }))
    const id = setTimeout(() => setGo(null), reduced ? 450 : 1500)
    return () => clearTimeout(id)
  }, [pathname, reduced])
  return (
    <AnimatePresence>
      {go && (
        <motion.div
          key="curtain"
          className="pload"
          role="status"
          aria-label={t({ en: 'Loading', es: 'Cargando' })}
          initial={reduced ? { opacity: 0 } : { clipPath: 'inset(100% 0 0 0)' }}
          animate={reduced ? { opacity: 1 } : { clipPath: 'inset(0% 0 0 0)' }}
          exit={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.5, ease: [0.7, 0, 0.2, 1] }}
        >
          <Heat light={0.26} />
          {/* plain SVG: the curtain is gone before a slow machine would have its shader ready */}
          <motion.svg className="pload-name" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true" initial={reduced ? false : { x: '-7vw' }} animate={{ x: 0 }} transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}>
            <defs>
              <linearGradient id="pl-g" x1="0" x2="1">
                <stop offset="0.52" stopColor="#fff" />
                <stop offset="0.72" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="pl-h" x1="0" x2="1">
                <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.56" stopColor="#fff" />
              </linearGradient>
              <mask id="pl-a"><rect width="1000" height="300" fill="url(#pl-g)" /></mask>
              <mask id="pl-b"><rect width="1000" height="300" fill="url(#pl-h)" /></mask>
              <filter id="pl-w" x="-5%" y="-10%" width="110%" height="120%">
                <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.016" numOctaves="1" seed="4" result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="A" />
              </filter>
              <filter id="pl-s" x="-5%" y="-10%" width="110%" height="120%"><feGaussianBlur stdDeviation="13 9" /></filter>
            </defs>
            <g filter="url(#pl-w)" fill="#0d0807">
              <g mask="url(#pl-a)"><text x="6" y="276" textLength="985" lengthAdjust="spacingAndGlyphs">EMIACHE</text></g>
              <g mask="url(#pl-b)"><text x="6" y="276" textLength="985" lengthAdjust="spacingAndGlyphs" filter="url(#pl-s)">EMIACHE</text></g>
            </g>
          </motion.svg>
          <motion.p className="slant pload-note" initial={reduced ? false : { opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35, duration: 0.35 }}>
            {t(go.say)}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
