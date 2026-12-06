import { useEffect, useRef } from 'react'

const RAMP = ' .:-=+*#%@'

/** Living ASCII background: a slow interference pattern drawn at ~15 fps, paused off-screen. */
export function AsciiField({ color = '#d7ff3a', opacity = 0.32, cell = 14, reduced = false, className = '' }: { color?: string; opacity?: number; cell?: number; reduced?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const g = c.getContext('2d')!
    let raf = 0
    let last = 0
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(c)
    const fit = () => {
      const dpr = Math.min(devicePixelRatio, 1.5)
      c.width = c.clientWidth * dpr
      c.height = c.clientHeight * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.font = `${cell}px "Geist Mono Variable", monospace`
      g.textBaseline = 'top'
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(c)
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (!visible || now - last < 66) return
      last = now
      const t = reduced ? 0 : now / 1000
      const w = c.clientWidth
      const h = c.clientHeight
      g.clearRect(0, 0, w, h)
      g.fillStyle = color
      const cols = Math.ceil(w / (cell * 0.62))
      const rows = Math.ceil(h / cell)
      for (let y = 0; y < rows; y++) {
        let line = ''
        for (let x = 0; x < cols; x++) {
          const v = Math.sin(x * 0.11 + t * 0.7) + Math.sin(y * 0.17 - t * 0.5) + Math.sin((x + y) * 0.06 + t * 0.3)
          const k = Math.max(0, Math.min(RAMP.length - 1, Math.floor(((v + 3) / 6) * RAMP.length)))
          line += RAMP[k]
        }
        g.fillText(line, 0, y * cell)
      }
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
  }, [color, cell, reduced])
  return <canvas ref={ref} className={'ascii-field ' + className} style={{ opacity }} aria-hidden="true" />
}
