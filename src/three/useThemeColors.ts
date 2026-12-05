import { useEffect, useState } from 'react'
import { usePrefs } from '../lib/prefs'

export type Tone = 'paper' | 'paper2' | 'brand' | 'deep' | 'pop'

/** Reads a tone's CSS variables (for the current palette) so 3D materials follow the theme. */
export function useThemeColors(tone: Tone = 'paper') {
  const { theme } = usePrefs()
  const read = () => {
    const probe = document.createElement('div')
    probe.className = `tone-${tone}`
    probe.style.display = 'none'
    document.body.appendChild(probe)
    const s = getComputedStyle(probe)
    const v = (n: string) => s.getPropertyValue(n).trim()
    const out = { bg: v('--bg'), fg: v('--fg'), surface: v('--surface'), accent: v('--accent'), brand: v('--brand'), pop: v('--pop') }
    probe.remove()
    return out
  }
  const [c, setC] = useState(read)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setC(read()), [theme, tone])
  return c
}
