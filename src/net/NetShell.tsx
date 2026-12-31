import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { useHref, useLang, useSwitchLangPath, useT } from '../lib/i18n'
import { usePrefs, useReducedMotion } from '../lib/prefs'
import { play } from './sound'
import { SECTIONS, UIX } from './copy'
import { Glyph } from './Glyph'

/** Ink or paper letters for the bar, depending on what is passing underneath it. */
function toneBelow(): 'ink' | 'paper' {
  const pile = document.elementsFromPoint(innerWidth / 2, 28)
  const el = pile.find((e) => !e.closest('.bar, .sheet, .ff-bar'))
  if (!el || el.closest('.sheet')) return 'ink'
  if (el.closest('.world4-head, .proj, .recap, .film') || pile.some((e) => e.closest('.stu.dark'))) return 'paper'
  if (el.closest('.intro, .ward2, .bye-hot')) return 'ink'
  for (let e: Element | null = el; e; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g)?.map(Number)
    if (!c || c.length < 3 || (c.length > 3 && c[3] < 0.5)) continue
    return c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114 > 120 ? 'ink' : 'paper'
  }
  return 'ink'
}

/** Which section is on screen, and whether the bar should step aside (it hides going down, returns going up). */
function useScrollState() {
  const [here, setHere] = useState('')
  const [away, setAway] = useState(false)
  const [top, setTop] = useState(true)
  const [tone, setTone] = useState<'ink' | 'paper'>('ink')
  const { pathname } = useLocation()
  useEffect(() => {
    let last = scrollY
    const on = () => {
      const y = scrollY
      setTop(y < innerHeight * 0.6)
      if (Math.abs(y - last) > 6) {
        setAway(y > last && y > innerHeight * 0.6)
        last = y
      }
      let cur = ''
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= innerHeight * 0.45) cur = s.id
      }
      setHere(cur)
      setTone(toneBelow())
    }
    on()
    // the lamp, a late page or a lazy picture can change what is underneath without any scrolling
    const tick = setInterval(() => setTone(toneBelow()), 700)
    addEventListener('scroll', on, { passive: true })
    return () => {
      removeEventListener('scroll', on)
      clearInterval(tick)
    }
  }, [pathname])
  return { here, away, top, tone }
}

export function NetShell() {
  const t = useT()
  const es = useLang() === 'es'
  const href = useHref()
  const other = useSwitchLangPath()
  const reduced = useReducedMotion()
  const { sound, toggleSound } = usePrefs()
  const { here, away, top, tone } = useScrollState()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const inFile = /\/play\//.test(pathname)

  useEffect(() => setMenu(false), [pathname])
  useEffect(() => {
    if (!menu) return
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenu(false)
      btn.current?.focus()
    }
    document.documentElement.style.overflow = 'hidden'
    addEventListener('keydown', key)
    return () => {
      document.documentElement.style.overflow = ''
      removeEventListener('keydown', key)
    }
  }, [menu])

  const go = (id: string) => href('/') + '#' + id
  const lang = (
    <span className="bar-lang" role="group" aria-label={t({ en: 'Language', es: 'Idioma' })}>
      <Link to={es ? other : pathname} aria-current={!es} hrefLang="en">
        English
      </Link>
      <Link to={es ? pathname : other} aria-current={es} hrefLang="es">
        Español
      </Link>
    </span>
  )

  return (
    <>
      <header className={'bar' + (top && !inFile ? ' clear' : '') + (away && !menu && !inFile ? ' away' : '') + (menu ? ' open' : ' on-' + tone)}>
        <Link
          className="bar-brand"
          to={href('/')}
          aria-label="EMIACHE"
          onClick={() => {
            history.replaceState(null, '', location.pathname)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          <img src="/brand/wordmark.svg" alt="emiache" />
        </Link>
        <nav className="bar-nav" aria-label={t({ en: 'Sections', es: 'Secciones' })}>
          {SECTIONS.map((s) => (
            <Link key={s.id} to={go(s.id)} aria-current={here === s.id && !inFile ? 'location' : undefined}>
              {t(s.label)}
            </Link>
          ))}
        </nav>
        <div className="bar-end">
          <button
            type="button"
            className="bar-snd"
            aria-pressed={sound}
            aria-label={sound ? t(UIX.soundOff) : t(UIX.soundOn)}
            onClick={() => {
              toggleSound()
              if (!sound) play('tap')
            }}
          >
            <Glyph name={sound ? 'sound' : 'mute'} size={14} />
          </button>
          {lang}
          <button ref={btn} type="button" className="bar-menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            {menu ? t({ en: 'Close', es: 'Cerrar' }) : t({ en: 'Menu', es: 'Menú' })}
          </button>
        </div>
      </header>
      <AnimatePresence>
        {menu && (
          <motion.div
            className="sheet"
            initial={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            animate={reduced ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
            exit={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.5, ease: [0.7, 0, 0.2, 1] }}
          >
            <nav aria-label={t({ en: 'Menu', es: 'Menú' })}>
              {SECTIONS.map((s) => (
                <Link key={s.id} to={go(s.id)} onClick={() => setMenu(false)}>
                  {t(s.label)}
                </Link>
              ))}
            </nav>
            {lang}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
