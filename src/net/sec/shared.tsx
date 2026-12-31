import { useEffect, useState, type ReactNode, type RefObject } from 'react'
import { useT, type L } from '../../lib/i18n'

/** true while the element is within one screen of the viewport (pauses WebGL off-screen). */
export function useNear(ref: RefObject<HTMLElement | null>, margin = '60% 0px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return near
}

const TALL = '(max-width: 1100px) and (orientation: portrait)'
/** Phones and tablets held upright: the same query as the style sheets. */
export function useTall(query = TALL) {
  const [tall, setTall] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(query).matches)
  useEffect(() => {
    const m = matchMedia(query)
    const on = () => setTall(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [query])
  return tall
}

/** Windows pop in with a short CRT-ish scale, once. */
export const pop = (reduced: boolean, delay = 0) =>
  reduced
    ? {}
    : {
        initial: { opacity: 0, scale: 0.94, y: 24 },
        whileInView: { opacity: 1, scale: 1, y: 0 },
        viewport: { once: true, margin: '-12% 0px' },
        transition: { duration: 0.5, delay, ease: [0.2, 0.9, 0.2, 1.05] as const },
      }

export function SectionHead({ n, kicker, title, children, className = '' }: { n: string; kicker: L | string; title: L | string; children?: ReactNode; className?: string }) {
  const t = useT()
  return (
    <header className={'sec-head ' + className}>
      <p className="px sec-kicker">
        <span className="sec-n">{n}</span> {t(kicker)}
      </p>
      <h2 className="sec-title">{t(title)}</h2>
      {children}
    </header>
  )
}

/** Cycles through a list every `ms`. */
export function useCycle(n: number, ms: number, off = false) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (off || n < 2) return
    const id = setInterval(() => setI((v) => (v + 1) % n), ms)
    return () => clearInterval(id)
  }, [n, ms, off])
  return i
}
