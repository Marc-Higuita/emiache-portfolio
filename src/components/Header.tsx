import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useHref, useLang, useSwitchLangPath } from '../lib/i18n'
import { THEMES, usePrefs } from '../lib/prefs'
export function Header() {
  const es = useLang() === 'es',
    href = useHref(),
    other = useSwitchLangPath()
  const { sound, toggleSound, theme, setTheme } = usePrefs()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()
  useEffect(() => {
    dialog.current?.close()
  }, [pathname, hash])
  const links = [
    ['gallery', es ? 'Obra' : 'Work'],
    ['about', es ? 'Sobre mí' : 'About'],
    ['contact', es ? 'Contacto' : 'Contact'],
  ]
  return (
    <header className="site-head">
      <Link to={href('/')} aria-label="EMIACHE">
        <img src="/brand/wordmark.svg" alt="Emiache" />
      </Link>
      <nav aria-label={es ? 'Navegación principal' : 'Main navigation'}>
        {links.map(([id, label]) => (
          <a key={id} href={href('/') + '#' + id}>
            {label}
          </a>
        ))}
      </nav>
      <div className="head-actions">
        <Link to={other} hrefLang={es ? 'en' : 'es'}>
          {es ? 'EN' : 'ES'}
        </Link>
        <button
          aria-expanded={open}
          onClick={() => {
            dialog.current?.showModal()
            setOpen(true)
          }}
        >
          {es ? 'Menú' : 'Menu'} <span aria-hidden="true">☰</span>
        </button>
      </div>
      <dialog ref={dialog} onClose={() => setOpen(false)} className="site-menu">
        <div className="menu-bar">
          <img src="/brand/symbol.svg" alt="Emiache" />
          <button onClick={() => dialog.current?.close()}>
            {es ? 'Cerrar' : 'Close'} ×
          </button>
        </div>
        {links.map(([id, label]) => (
          <a
            key={id}
            href={href('/') + '#' + id}
            onClick={() => dialog.current?.close()}
          >
            {label}
            <span>↗</span>
          </a>
        ))}
        <div className="menu-prefs">
          <button onClick={toggleSound} aria-pressed={sound}>
            {es ? 'Sonido' : 'Sound'} {sound ? '●' : '○'}
          </button>
          <select
            aria-label={es ? 'Paleta' : 'Palette'}
            value={theme}
            onChange={(e) => setTheme(e.target.value as typeof theme)}
          >
            {THEMES.map((x) => (
              <option key={x.id}>{x.id}</option>
            ))}
          </select>
        </div>
      </dialog>
    </header>
  )
}
