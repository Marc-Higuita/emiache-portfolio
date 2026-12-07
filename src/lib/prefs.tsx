import { play as playSfx, setKitEnabled, type Sfx } from '../net/sound'
import { createContext, useCallback, useRef, useContext, useEffect, useState, type ReactNode } from 'react'

export const THEMES = [
  { id: 'blue', swatch: '#1F2BFF', accent: '#D7FF3A' },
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
  blip: (pitch?: number) => void
  sfx: (s: Sfx) => void
  setSound: (on: boolean) => void
}
const PrefsContext = createContext<Prefs | null>(null)

let ctx: AudioContext | null = null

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
  const specificSound = useRef(0)
  useEffect(() => {
    setKitEnabled(sound)
    try {
      localStorage.setItem('emiache-sound', sound ? '1' : '0')
    } catch {
      /* private mode */
    }
  }, [sound])
  const sfx = useCallback((s: Sfx) => {
    if (sound) { specificSound.current++; playSfx(s) }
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

  const blip = useCallback(
    (pitch = 1) => {
      if (!sound) return
      ctx ??= new AudioContext()
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'square'
      o.frequency.value = 440 * pitch
      o.frequency.exponentialRampToValueAtTime(880 * pitch, ctx.currentTime + 0.06)
      g.gain.value = 0.04
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12)
      o.connect(g).connect(ctx.destination)
      o.start()
      o.stop(ctx.currentTime + 0.13)
    },
    [sound],
  )

  useEffect(()=>{
    if(!sound)return
    let beforeClick = specificSound.current
    const capture = () => { beforeClick = specificSound.current }
    const feedback=(event:MouseEvent)=>{
      const control=event.target instanceof Element && event.target.closest('button,a,summary')
      if(control && !control.hasAttribute('data-sound-toggle') && beforeClick === specificSound.current)playSfx('select')
    }
    document.addEventListener('click',capture,true)
    document.addEventListener('click',feedback)
    return ()=>{document.removeEventListener('click',capture,true);document.removeEventListener('click',feedback)}
  },[sound,blip])

  return (
    <PrefsContext.Provider
      value={{ theme, setTheme: setThemeState, sound, setSound, toggleSound: () => setSound((s) => !s), blip, sfx }}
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
