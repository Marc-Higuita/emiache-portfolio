import { useEffect, useRef } from 'react'

// A tilted wire torus, sampled into ink dots. Pointer impulses travel along its surface.
export function SignalField({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const stage = canvas.parentElement!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let width = 0, height = 0, frame = 0, visible = true, last = 0
    const pointer = { x: -2000, y: -2000 }
    let pulse: { x: number, y: number, at: number } | null = null
    const place = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
    }
    const leave = () => { pointer.x = pointer.y = -2000 }
    const hit = (e: PointerEvent) => { place(e); pulse = { ...pointer, at: performance.now() } }
    const samples = Array.from({length: 64 * 23}, (_, i) => {
      const a = (i % 64) * Math.PI / 32, b = Math.floor(i / 64) * Math.PI * 2 / 23
      const r = .76 + .25 * Math.cos(b)
      return [r * Math.cos(a), r * Math.sin(a), .25 * Math.sin(b), a]
    })
    function draw(now: number) {
      if (!ctx) return
      ctx.clearRect(0, 0, width, height)
      const t = reduced ? .65 : (now % 360000) * .00016
      const radius = Math.min(width * .53, height * .52)
      const cx = width * (width < 680 ? .52 : .57), cy = height * .54
      const tilt = .49 + .11 * Math.sin(t)
      ctx.fillStyle = getComputedStyle(stage).getPropertyValue('--signal-ink').trim() || '#3331a8'
      for (const [x,y,z,a] of samples) {
        const u = x * Math.cos(t) - y * Math.sin(t), v = x * Math.sin(t) + y * Math.cos(t)
        let px = (u + .28 * v) * radius + cx, py = (v * tilt + z - .22 * u) * radius + cy
        const dx = px - pointer.x, dy = py - pointer.y, dist = Math.hypot(dx,dy)
        if (!reduced && dist < 125 && dist > 0) {
          const repel = (1-dist/125) ** 2 * 34 / dist
          px += dx * repel; py += dy * repel
        }
        if (pulse && !reduced) {
          const d = Math.hypot(px-pulse.x,py-pulse.y), age = (now-pulse.at)/1000
          py -= Math.exp(-((d-age*620)**2)/1300) * (1-age) * 36
        }
        const size = Math.max(.8, (1.65 + v * .86) * Math.min(1.4,width/750))
        ctx.globalAlpha = .38 + .4 * (.5 + .5 * Math.sin(a+t))
        ctx.fillRect(px,py,size,size)
      }
      if (pulse && now-pulse.at > 1000) pulse = null
      ctx.globalAlpha = 1
    }
    const tick = (t: number) => {
      if (t-last >= 32) { draw(t); last=t }
      frame=requestAnimationFrame(tick)
    }
    const resize = () => {
      width=canvas.clientWidth; height=canvas.clientHeight
      const dpr=Math.min(devicePixelRatio,1.5)
      canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr)
      ctx.setTransform(dpr,0,0,dpr,0,0); draw(performance.now())
    }
    const ro=new ResizeObserver(resize); ro.observe(canvas)
    const io=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      cancelAnimationFrame(frame)
      if (visible && !reduced) frame=requestAnimationFrame(tick)
    }); io.observe(canvas)
    stage.addEventListener('pointermove',place); stage.addEventListener('pointerleave',leave); stage.addEventListener('pointerdown',hit)
    return ()=>{ cancelAnimationFrame(frame);ro.disconnect();io.disconnect();stage.removeEventListener('pointermove',place);stage.removeEventListener('pointerleave',leave);stage.removeEventListener('pointerdown',hit) }
  },[reduced])
  return <canvas ref={ref} className="signal-field" aria-hidden="true"/>
}
