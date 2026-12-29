import { useLayoutEffect, useRef, type CSSProperties } from 'react'

/** One line of display type that always fills the width of its parent. */
export function FitLine({ children, className = '', style, soft = false }: { children: string; className?: string; style?: CSSProperties; /** melts into heat on the right, like the project covers */ soft?: boolean }) {
  const box = useRef<HTMLSpanElement>(null)
  const txt = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = box.current!
    const fit = () => {
      const w = txt.current?.offsetWidth
      if (!w) return
      const now = parseFloat(getComputedStyle(el).fontSize)
      const next = (now * el.clientWidth) / w
      if (Math.abs(next - now) > 0.4) el.style.fontSize = `${next}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    document.fonts?.ready.then(fit)
    return () => ro.disconnect()
  }, [children])
  return (
    <span ref={box} className={'fit ' + (soft ? 'soft ' : '') + className} style={style}>
      <span ref={txt} className="fit-t">
        {children}
      </span>
      {soft && (
        <span className="fit-t fit-blur" aria-hidden="true">
          {children}
        </span>
      )}
    </span>
  )
}
