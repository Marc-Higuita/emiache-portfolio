import { answered, play as playSfx, type Sfx } from '../net/sound'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

export const THEMES = [
  { id: 'blue', swatch: '#1B1B19', accent: '#E8431A' },
  { id: 'purple', swatch: '#5B21D6', accent: '#FF8A1F' },
  { id: 'white', swatch: '#F4F4F1', accent: '#1F2BFF' },
  { id: 'night', swatch: '#16161A', accent: '#FF2E4D' },
] as const
export type ThemeId = (typeof THEMES)[number]['id']

type Prefs = {
  theme: ThemeId
  setTheme: (t: ThemeId) => void
  sound: boolean
  toggleSound: () => void
  sfx: (s: Sfx) => void
  setSound: (on: boolean) => void
}
const PrefsContext = createContext<Prefs | null>(null)

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(
    () => (document.documentElement.dataset.theme as ThemeId) || 'blue',
  )
  const [sound, setSound] = useState(() => {
    try {
      return localStorage.getItem('emiache-sound') === '1'
    } catch {
      return false
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem('emiache-sound', sound ? '1' : '0')
    } catch {
      /* private mode */
    }
  }, [sound])
  const sfx = useCallback((s: Sfx) => {
    if (sound) playSfx(s)
  }, [sound])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', THEMES.find((t) => t.id === theme)!.swatch)
    try {
      localStorage.setItem('emiache-theme', theme)
    } catch {
      /* private mode */
    }
  }, [theme])

  // anything that has no sound of its own answers with a plain tap
  useEffect(() => {
    if (!sound) return
    const feedback = (e: MouseEvent) => {
      if (!answered() && e.target instanceof Element && e.target.closest('button,a,summary')) playSfx('tap')
    }
    document.addEventListener('click', feedback)
    return () => document.removeEventListener('click', feedback)
  }, [sound])

  return (
    <PrefsContext.Provider
      value={{ theme, setTheme: setThemeState, sound, setSound, toggleSound: () => setSound((s) => !s), sfx }}
    >
      {children}
    </PrefsContext.Provider>
  )
}

export function usePrefs() {
  const p = useContext(PrefsContext)
  if (!p) throw new Error('usePrefs outside provider')
  return p
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return reduced
}
