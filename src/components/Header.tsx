import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Logo } from './Logo'
import { THEMES, usePrefs } from '../lib/prefs'
import { UI, useHref, useLang, useSwitchLangPath, useT } from '../lib/i18n'
import { FULL_NAME, ROLES } from '../data/profile'

/** Paper pill so the controls read on every section tone. */
const pill = 'rounded-full bg-paper/85 text-ink ring-1 ring-ink/10 shadow-lg shadow-ink/5 backdrop-blur-md'

function LangSwitch({ compact = false }: { compact?: boolean }) {
  const lang = useLang()
  const other = useSwitchLangPath()
  const { blip } = usePrefs()
  const opts = [
    { id: 'es', label: compact ? 'ES' : 'Español' },
    { id: 'en', label: compact ? 'EN' : 'English' },
  ] as const
  return (
    <div className={`${pill} flex p-1`} role="group" aria-label="Language">
      {opts.map((o) =>
        o.id === lang ? (
          <span key={o.id} aria-current="true" className="label rounded-full bg-ink px-3 py-1.5 text-paper">
            {o.label}
          </span>
        ) : (
          <Link key={o.id} to={other} hrefLang={o.id} onClick={() => blip(1.4)} className="label rounded-full px-3 py-1.5 hover:bg-ink/10">
            {o.label}
          </Link>
        ),
      )}
    </div>
  )
}

function ThemeSound() {
  const t = useT()
  const { theme, setTheme, sound, toggleSound, blip } = usePrefs()
  return (
    <div className={`${pill} flex items-center gap-2 py-1 pr-1 pl-2.5`}>
      <div className="flex items-center gap-1" role="radiogroup" aria-label={t(UI.theme)}>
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
            className={`relative size-5 rounded-[4px] border border-ink/20 transition-transform hover:-translate-y-0.5 ${theme === th.id ? 'ring-2 ring-ink ring-offset-1 ring-offset-paper' : ''}`}
            style={{ background: th.swatch }}
          >
            <span className="absolute right-0.5 bottom-0.5 size-1.5 rounded-full" style={{ background: th.accent }} />
          </button>
        ))}
      </div>
      <button
        onClick={toggleSound}
        aria-pressed={sound}
        className={`label rounded-full px-2.5 py-1.5 transition-colors ${sound ? 'bg-ink text-paper' : 'hover:bg-ink/10'}`}
      >
        {t(UI.sound)} {sound ? 'on' : 'off'}
      </button>
    </div>
  )
}

export function Header() {
  const t = useT()
  const href = useHref()
  const { blip } = usePrefs()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  const nav = [
    { to: '/work', label: t(UI.work) },
    { to: '/play', label: t(UI.play) },
  ]

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="relative flex items-center justify-between gap-3 px-3 py-3 md:px-5">
          {/* left: language + nav */}
          <div className="pointer-events-auto flex items-center gap-2">
            <div className="hidden sm:block">
              <LangSwitch />
            </div>
            <div className="sm:hidden">
              <LangSwitch compact />
            </div>
            <nav className={`${pill} hidden p-1 lg:flex`}>
              {nav.map((n) => (
                <NavLink
                  key={n.to}
                  to={href(n.to)}
                  onMouseEnter={() => blip(1.2)}
                  className={({ isActive }) => `label rounded-full px-3 py-1.5 transition-colors ${isActive ? 'bg-brand text-white' : 'hover:bg-ink/10'}`}
                >
                  {n.label}
                </NavLink>
              ))}
              <a href={`${href('/')}#contact`} className="label rounded-full px-3 py-1.5 hover:bg-ink/10">
                {t(UI.contact)}
              </a>
            </nav>
          </div>

          {/* center: the seal */}
          <Link
            to={href('/')}
            aria-label="EMIACHE, home"
            className={`${pill} group pointer-events-auto absolute top-2.5 left-1/2 grid size-12 -translate-x-1/2 place-items-center md:size-14`}
          >
            <Logo className="size-9 transition-transform duration-700 group-hover:rotate-[360deg] md:size-10" />
          </Link>

          {/* right: theme + sound, then the menu */}
          <div className="pointer-events-auto flex items-center gap-2">
            <div className="hidden md:block">
              <ThemeSound />
            </div>
            <button
              onClick={() => {
                setOpen(true)
                blip(1.1)
              }}
              aria-expanded={open}
              aria-controls="side-menu"
              className={`${pill} label flex items-center gap-2 px-3.5 py-2.5 hover:bg-ink hover:text-paper`}
            >
              <span className="flex flex-col gap-[3px]" aria-hidden>
                <span className="block h-px w-4 bg-current" />
                <span className="block h-px w-4 bg-current" />
              </span>
              Menu
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              aria-label={t(UI.close)}
              className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              id="side-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="tone-paper fixed top-2 right-2 bottom-2 z-[61] flex w-[min(30rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-3xl shadow-2xl"
              initial={{ x: '105%' }}
              animate={{ x: 0 }}
              exit={{ x: '105%' }}
              transition={{ type: 'spring', stiffness: 260, damping: 32 }}
            >
              <div className="flex items-center justify-between p-5">
                <Logo className="size-9 text-brand" />
                <button onClick={() => setOpen(false)} className="label rounded-full border border-line px-3 py-2 hover:bg-fg hover:text-bg">
                  {t(UI.close)} ✕
                </button>
              </div>
              <div className="flex-1 px-6 pb-6">
                <p className="label text-brand">Player 01 · EMIACHE</p>
                <h2 className="mt-2 text-5xl leading-[0.9] font-semibold tracking-tighter md:text-6xl">{FULL_NAME}</h2>
                <ul className="mt-6 flex flex-wrap gap-1.5">
                  {ROLES.map((r, i) => (
                    <motion.li
                      key={r.en}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.04 }}
                      className="chip"
                    >
                      {t(r)}
                    </motion.li>
                  ))}
                </ul>
                <nav className="mt-10 border-t border-line">
                  {[
                    { to: href('/'), label: 'Home', n: '00' },
                    { to: href('/work'), label: t(UI.work), n: '01' },
                    { to: href('/play'), label: t(UI.play), n: '02' },
                    { to: `${href('/')}#about`, label: t(UI.about), n: '03' },
                    { to: `${href('/')}#contact`, label: t(UI.contact), n: '04' },
                  ].map((l) => (
                    <Link
                      key={l.n}
                      to={l.to}
                      onClick={() => setOpen(false)}
                      onMouseEnter={() => blip(1.3)}
                      className="group flex items-baseline gap-4 border-b border-line py-3"
                    >
                      <span className="label text-muted">{l.n}</span>
                      <span className="text-3xl font-semibold tracking-tight transition-transform group-hover:translate-x-2 group-hover:text-brand">{l.label}</span>
                    </Link>
                  ))}
                </nav>
              </div>
              <div className="border-t border-line p-5 md:hidden">
                <ThemeSound />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
