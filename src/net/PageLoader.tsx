import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { useT } from '../lib/i18n'
import { useReducedMotion } from '../lib/prefs'
import { Curtain } from './Curtain'

/** Just enough to cover the change; a page that is still on its way keeps the curtain down at 99. */
const TIME = 2000
const WAIT = 8000
const pending = () => !!document.querySelector('.pwait')

/** Curtain between pages: language, opening a case, the way back. */
export function PageLoader() {
  const { pathname } = useLocation()
  const t = useT()
  const reduced = useReducedMotion()
  const was = useRef(pathname)
  const from = useRef(0)
  const swum = useRef({ ms: 0, at: 0 })
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (was.current === pathname) return
    was.current = pathname
    from.current = performance.now()
    swum.current = { ms: 0, at: 0 }
    setOn(true)
    const id = setInterval(() => {
      const ms = performance.now() - from.current
      if (ms < WAIT && ((reduced ? ms < 400 : swum.current.ms < TIME) || pending())) return
      clearInterval(id)
      setOn(false)
    }, 40)
    return () => clearInterval(id)
  }, [pathname, reduced])
  const go = useCallback(() => {
    // only frames that are really drawn count, so a busy moment pauses the fish instead of skipping it
    const s = swum.current
    const now = performance.now()
    s.ms += s.at ? Math.min(130, now - s.at) : 0
    s.at = now
    const p = s.ms / (TIME * 0.92)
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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.15 : 0.45, ease: 'easeInOut' }}
        >
          <Curtain go={go} quiet />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
