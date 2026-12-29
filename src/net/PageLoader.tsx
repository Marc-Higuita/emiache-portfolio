import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { useT } from '../lib/i18n'
import { useReducedMotion } from '../lib/prefs'
import { Curtain } from './Curtain'

/** Just enough to cover the change; a page that is still on its way keeps the curtain down at 99. */
const TIME = 1150
const WAIT = 8000
const pending = () => !!document.querySelector('.pwait')

/** Curtain between pages: language, opening a case, the way back. */
export function PageLoader() {
  const { pathname } = useLocation()
  const t = useT()
  const reduced = useReducedMotion()
  const was = useRef(pathname)
  const from = useRef(0)
  const shown = useRef(false)
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (was.current === pathname) return
    was.current = pathname
    from.current = performance.now()
    shown.current = false
    setOn(true)
    const id = setInterval(() => {
      const ms = performance.now() - from.current
      if (ms < (reduced ? 400 : TIME) || (pending() && ms < WAIT)) return
      clearInterval(id)
      setOn(false)
    }, 40)
    return () => clearInterval(id)
  }, [pathname, reduced])
  const go = useCallback(() => {
    // count from the first frame that is really on screen
    if (!shown.current) {
      shown.current = true
      from.current = performance.now()
    }
    const p = (performance.now() - from.current) / (TIME * 0.92)
    return pending() ? Math.min(0.99, p) : p
  }, [])
  return (
    <AnimatePresence>
      {on && (
        <motion.div
          key="curtain"
          className="pload"
          role="status"
          aria-label={t({ en: 'Loading', es: 'Cargando' })}
          initial={reduced ? { opacity: 0 } : { clipPath: 'inset(100% 0 0 0)' }}
          animate={reduced ? { opacity: 1 } : { clipPath: 'inset(0% 0 0 0)' }}
          exit={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.32, ease: [0.7, 0, 0.2, 1] }}
        >
          <Curtain go={go} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
