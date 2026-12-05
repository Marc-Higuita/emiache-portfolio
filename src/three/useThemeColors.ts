import { useEffect, useState } from 'react'
import { usePrefs } from '../lib/prefs'

/** Reads the current theme's CSS variables so 3D materials follow the theme. */
export function useThemeColors() {
  const { theme } = usePrefs()
  const read = () => {
    const s = getComputedStyle(document.documentElement)
    const v = (n: string) => s.getPropertyValue(n).trim()
    return { bg: v('--bg'), fg: v('--fg'), surface: v('--surface'), accent: v('--accent') }
  }
  const [c, setC] = useState(read)
  useEffect(() => setC(read()), [theme])
  return c
}
