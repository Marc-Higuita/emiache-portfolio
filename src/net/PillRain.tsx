import { useEffect, useRef } from 'react'
import Matter from 'matter-js'

export type Pill = { key: string; label: string; tone: 'lime' | 'blue' | 'pink' | 'white' | 'ink'; icon?: string }

/**
 * Words that fall and pile up at the bottom of the stage, like stickers in a box.
 * New pills drop in from the top; pills that leave the list are removed. Drag them around with a mouse.
 */
export function PillRain({ pills, active, reduced }: { pills: Pill[]; active: boolean; reduced: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const els = useRef(new Map<string, HTMLSpanElement>())
  const world = useRef<{ engine: Matter.Engine; bodies: Map<string, Matter.Body>; W: number } | null>(null)
  const sync = useRef<() => void>(() => {})

  useEffect(() => {
    const el = box.current
    if (!active || !el || reduced) return
    const W = el.clientWidth
    const H = el.clientHeight
    const engine = Matter.Engine.create({ gravity: { x: 0, y: 1.1 } })
    const wall = { isStatic: true }
    Matter.Composite.add(engine.world, [
      Matter.Bodies.rectangle(W / 2, H + 50, W * 3, 100, wall),
      Matter.Bodies.rectangle(-50, H / 2, 100, H * 6, wall),
      Matter.Bodies.rectangle(W + 50, H / 2, 100, H * 6, wall),
    ])
    world.current = { engine, bodies: new Map(), W }
    const fine = matchMedia('(pointer: fine)').matches
    const mouse = fine ? Matter.Mouse.create(el) : null
    if (mouse) {
      const m = mouse as unknown as { element: HTMLElement; mousewheel: EventListener }
      m.element.removeEventListener('wheel', m.mousewheel)
      m.element.removeEventListener('DOMMouseScroll', m.mousewheel)
      Matter.Composite.add(engine.world, Matter.MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } }))
    }
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      Matter.Engine.update(engine, Math.min(32, now - last))
      last = now
      world.current?.bodies.forEach((b, k) => {
        const s = els.current.get(k)
        if (!s) return
        s.style.transform = `translate(${b.position.x - s.offsetWidth / 2}px, ${b.position.y - s.offsetHeight / 2}px) rotate(${b.angle}rad)`
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    sync.current()
    return () => {
      cancelAnimationFrame(raf)
      if (mouse) Matter.Mouse.clearSourceEvents(mouse)
      Matter.Engine.clear(engine)
      world.current = null
    }
  }, [active, reduced])

  sync.current = () => {
    const w = world.current
    if (!w) return
    let i = 0
    for (const p of pills) {
      if (w.bodies.has(p.key)) continue
      const s = els.current.get(p.key)
      const bw = s?.offsetWidth ?? 140
      const bh = s?.offsetHeight ?? 44
      const b = Matter.Bodies.rectangle(bw / 2 + Math.random() * Math.max(10, w.W - bw), -80 - i++ * 60, bw, bh, {
        chamfer: { radius: bh / 2 - 1 },
        restitution: 0.45,
        friction: 0.4,
        angle: (Math.random() - 0.5) * 1.1,
      })
      w.bodies.set(p.key, b)
      Matter.Composite.add(w.engine.world, b)
    }
    for (const [k, b] of w.bodies) {
      if (!pills.some((p) => p.key === k)) {
        Matter.Composite.remove(w.engine.world, b)
        w.bodies.delete(k)
      }
    }
  }
  useEffect(() => sync.current(), [pills])

  return (
    <div ref={box} className={'pillrain' + (reduced ? ' static' : '')} aria-hidden="true">
      {pills.map((p) => (
        <span
          key={p.key}
          ref={(el) => {
            if (el) els.current.set(p.key, el)
            else els.current.delete(p.key)
          }}
          className={p.icon ? 'pill pill-icon' : 'pill pill-' + p.tone}
        >
          {p.icon ? <img src={p.icon} alt="" width={52} height={52} draggable={false} /> : p.label}
        </span>
      ))}
    </div>
  )
}
