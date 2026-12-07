import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { useHref, useLang, useSwitchLangPath, useT } from '../lib/i18n'
import { usePrefs } from '../lib/prefs'
import { FILES, SECTIONS, UIX } from './copy'
import { Glyph } from './Glyph'
import { icon, Window } from './Window'

/** Which network section is on screen (by scroll), for the "You are here" indicator. */
function useHere() {
  const [here, setHere] = useState('profile')
  const { pathname } = useLocation()
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[]
    if (!els.length) return
    const on = () => {
      const mid = innerHeight * 0.45
      let cur = els[0].id
      for (const el of els) if (el.getBoundingClientRect().top <= mid) cur = el.id
      setHere(cur)
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [pathname])
  return here
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  return <span className="clock">{now.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })}</span>
}

export function NetShell({ hidden }: { hidden?: boolean }) {
  const t = useT()
  const es = useLang() === 'es'
  const href = useHref()
  const other = useSwitchLangPath()
  const { sound, toggleSound, sfx } = usePrefs()
  const here = useHere()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const slug = pathname.match(/\/play\/([^/]+)/)?.[1]
  const file = FILES.find((f) => f.slug === slug)
  const sec = SECTIONS.find((s) => s.id === (file ? 'files' : here))

  useEffect(() => setMenu(false), [pathname])
  useEffect(() => {
    if (!menu) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    const click = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !(e.target as Element).closest?.('.start')) setMenu(false)
    }
    addEventListener('keydown', key)
    addEventListener('pointerdown', click)
    return () => {
      removeEventListener('keydown', key)
      removeEventListener('pointerdown', click)
    }
  }, [menu])

  const go = (id: string) => href('/') + '#' + id

  return (
    <>
      <header className="netbar">
        <div className="where" aria-live="polite">
          <Glyph name="fish" size={14} />
          <span>{t(UIX.here)}:</span>
          <b>{sec ? t(sec.label) : 'EMIACHE'}</b>
          {file && (
            <>
              <Glyph name="right" size={9} />
              <b>{file.file}</b>
            </>
          )}
        </div>
        <Link
          className="brand"
          to={href('/')}
          aria-label="EMIACHE.NET"
          onClick={() => {
            history.replaceState(null, '', location.pathname)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          <img src="/brand/wordmark.svg" alt="emiache" />
        </Link>
        <div className="right">
          <button className="tog" aria-pressed={sound} onClick={() => { toggleSound(); if (!sound) setTimeout(() => sfx('confirm'), 0) }} title={sound ? t(UIX.soundOff) : t(UIX.soundOn)}>
            <Glyph name={sound ? 'sound' : 'mute'} size={11} />
            <span className="sr-only">{sound ? t(UIX.soundOff) : t(UIX.soundOn)}</span>
            <span aria-hidden="true">{sound ? 'ON' : 'OFF'}</span>
          </button>
          <span className="lang" role="group" aria-label={t({ en: 'Language', es: 'Idioma' })}>
            <Link to={es ? other : pathname} aria-current={!es} hrefLang="en">ENGLISH</Link>
            <Link to={es ? pathname : other} aria-current={es} hrefLang="es">ESPAÑOL</Link>
          </span>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div
            ref={menuRef}
            className="startmenu"
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            transition={{ duration: 0.18, ease: [0.2, 0.9, 0.1, 1] }}
          >
            <Window title="EMIACHE OS" icon={icon('pez')} onClose={() => setMenu(false)} closeLabel={t(UIX.close)}>
              <div className="side" aria-hidden="true">
                <span>EMIACHE</span>
              </div>
              <nav aria-label="EMIACHE Network">
                <ul>
                  {SECTIONS.map((s) => (
                    <li key={s.id}>
                      <a href={go(s.id)} onClick={() => setMenu(false)} aria-current={here === s.id && !file ? 'location' : undefined}>
                        <img src={icon(s.icon, 'gel')} alt="" />
                        {t(s.label)}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </Window>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={'taskbar' + (hidden ? ' hidden' : '')} role="navigation" aria-label={t({ en: 'Taskbar', es: 'Barra de tareas' })}>
        <button className="gel start" aria-expanded={menu} onClick={() => { setMenu((m) => !m); sfx(menu ? 'close' : 'open') }}>
          <span className="fishmark" aria-hidden="true">&gt;&lt;(((°&gt;</span> EMIACHE
        </button>
        <nav aria-label={t({ en: 'Sections', es: 'Secciones' })}>
          {SECTIONS.map((s) => (
            <a key={s.id} className="task" href={go(s.id)} aria-current={here === s.id && !file ? 'location' : undefined}>
              <img src={icon(s.icon)} alt="" />
              <span>{t(s.label)}</span>
            </a>
          ))}
        </nav>
        <div className="tray">
          <span className="led" aria-hidden="true" />
          <span className="sr-only">{t(UIX.guest)}</span>
          <Clock />
        </div>
      </div>
    </>
  )
}
