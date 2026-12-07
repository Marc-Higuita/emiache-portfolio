import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { useT } from '../lib/i18n'
import { useReducedMotion } from '../lib/prefs'
import raw from './wordmark.svg?raw'

/** The emiache wordmark with every path tagged: the orbit "e" is the last one. */
let n = 0
const TAGGED = raw.replace(/<\?xml[^>]*>/, '').replace(/<path /g, () => `<path class="wm-p" style="--i:${n++}" `)
const E = n - 1
const MARK = TAGGED.replace(`class="wm-p" style="--i:${E}"`, `class="wm-p wm-e" style="--i:${E}"`)

/**
 * Between pages: a blue curtain drops, the old-internet "e" spins in, the
 * letters pop up one by one and a pixel bar fills, then the curtain lifts.
 */
export function PageLoader() {
  const { pathname } = useLocation()
  const t = useT()
  const reduced = useReducedMotion()
  const first = useRef(true)
  const [run, setRun] = useState(0)
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setRun((r) => r + 1)
    setOn(true)
    const id = setTimeout(() => setOn(false), reduced ? 350 : 1250)
    return () => clearTimeout(id)
  }, [pathname, reduced])
  return (
    <AnimatePresence>
      {on && (
        <motion.div
          key={run}
          className="pload"
          role="status"
          aria-label={t({ en: 'Loading', es: 'Cargando' })}
          initial={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          animate={reduced ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
          exit={reduced ? { opacity: 0 } : { clipPath: 'inset(100% 0 0 0)' }}
          transition={{ duration: 0.32, ease: [0.7, 0, 0.2, 1] }}
        >
          <div className="pload-mark" style={{ ['--e' as string]: E }} dangerouslySetInnerHTML={{ __html: MARK }} />
          <div className="pload-bar" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} style={{ ['--i' as string]: i }} />
            ))}
          </div>
          <p className="pload-txt px" aria-hidden="true">
            {t({ en: 'Connecting to the next file...', es: 'Conectando con el siguiente archivo...' })}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
