import { Link, NavLink } from 'react-router-dom'
import { Logo } from './Logo'
import { THEMES, usePrefs } from '../lib/prefs'
import { UI, useHref, useLang, useSwitchLangPath, useT } from '../lib/i18n'

export function Header() {
  const t = useT()
  const href = useHref()
  const lang = useLang()
  const other = useSwitchLangPath()
  const { theme, setTheme, sound, toggleSound, blip } = usePrefs()

  const nav = [
    { to: '/work', label: t(UI.work) },
    { to: '/play', label: t(UI.play) },
  ]

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-bg via-bg/80 to-transparent">
      <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-6">
        <Link to={href('/')} className="group flex items-center gap-2" aria-label="EMIACHE, home">
          <Logo className="size-8 transition-transform duration-500 group-hover:rotate-[360deg]" />
          <span className="hidden font-semibold tracking-tight sm:inline">EMIACHE</span>
        </Link>

        <nav className="flex items-center gap-1 rounded-full border border-line bg-bg/70 p-1 backdrop-blur">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={href(n.to)}
              onMouseEnter={() => blip(1.2)}
              className={({ isActive }) =>
                `label rounded-full px-3 py-1.5 transition-colors ${isActive ? 'bg-fg text-bg' : 'hover:bg-surface'}`
              }
            >
              {n.label}
            </NavLink>
          ))}
          <a href={`${href('/')}#contact`} className="label rounded-full px-3 py-1.5 hover:bg-surface">
            {t(UI.contact)}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex" role="radiogroup" aria-label={t(UI.theme)}>
            {THEMES.map((th) => (
              <button
                key={th.id}
                role="radio"
                aria-checked={theme === th.id}
                aria-label={th.id}
                title={th.id}
                onClick={() => {
                  setTheme(th.id)
                  blip(0.8)
                }}
                className={`relative size-5 rounded-[3px] border border-line transition-transform hover:-translate-y-0.5 ${theme === th.id ? 'ring-2 ring-fg ring-offset-2 ring-offset-bg' : ''}`}
                style={{ background: th.swatch }}
              >
                <span className="absolute right-0.5 bottom-0.5 size-1.5 rounded-full" style={{ background: th.accent }} />
              </button>
            ))}
          </div>
          <button onClick={toggleSound} className="label hidden rounded-full border border-line px-2.5 py-1.5 md:inline" aria-pressed={sound}>
            {t(UI.sound)} {sound ? 'on' : 'off'}
          </button>
          <Link to={other} className="label rounded-full border border-line px-2.5 py-1.5 hover:bg-fg hover:text-bg" hrefLang={lang === 'en' ? 'es' : 'en'}>
            {lang === 'en' ? 'ES' : 'EN'}
          </Link>
        </div>
      </div>
    </header>
  )
}
