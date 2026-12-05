import { useEffect, useRef } from 'react'
import Matter from 'matter-js'

/**
 * Pill tags that drop in with physics and pile up at the bottom of the parent.
 * Draggable. With reduced motion they are laid out statically.
 */
export function FallingTags({ tags, active, reduced }: { tags: string[]; active: boolean; reduced: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const els = useRef<(HTMLSpanElement | null)[]>([])

  useEffect(() => {
    const container = box.current
    if (!active || !container || reduced) return
    const W = container.clientWidth
    const H = container.clientHeight
    const engine = Matter.Engine.create({ gravity: { x: 0, y: 1.1 } })
    const wall = { isStatic: true, render: { visible: false } }
    Matter.Composite.add(engine.world, [
      Matter.Bodies.rectangle(W / 2, H + 50, W * 2, 100, wall),
      Matter.Bodies.rectangle(-50, H / 2, 100, H * 3, wall),
      Matter.Bodies.rectangle(W + 50, H / 2, 100, H * 3, wall),
    ])
    const bodies = els.current.map((el, i) => {
      const w = el?.offsetWidth ?? 120
      const h = el?.offsetHeight ?? 44
      const b = Matter.Bodies.rectangle(
        W * 0.15 + Math.random() * W * 0.7,
        -80 - i * 70,
        w,
        h,
        { chamfer: { radius: h / 2 }, restitution: 0.45, friction: 0.3, angle: (Math.random() - 0.5) * 0.8 },
      )
      return b
    })
    Matter.Composite.add(engine.world, bodies)

    // Drag with a mouse only: on touch screens Matter would block page scrolling.
    const fine = matchMedia('(pointer: fine)').matches
    const mouse = fine ? Matter.Mouse.create(container) : null
    if (mouse) {
      const m = mouse as unknown as { element: HTMLElement; mousewheel: EventListener }
      m.element.removeEventListener('wheel', m.mousewheel)
      m.element.removeEventListener('DOMMouseScroll', m.mousewheel)
      const mc = Matter.MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } })
      Matter.Composite.add(engine.world, mc)
    }

    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      Matter.Engine.update(engine, Math.min(32, now - last))
      last = now
      bodies.forEach((b, i) => {
        const el = els.current[i]
        if (!el) return
        el.style.transform = `translate(${b.position.x - el.offsetWidth / 2}px, ${b.position.y - el.offsetHeight / 2}px) rotate(${b.angle}rad)`
        el.style.opacity = '1'
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      if (mouse) Matter.Mouse.clearSourceEvents(mouse)
      Matter.Engine.clear(engine)
      els.current.forEach((el) => el && (el.style.opacity = '0'))
    }
  }, [active, reduced, tags.length])

  if (reduced) {
    return (
      <div className={`absolute inset-x-0 bottom-6 flex flex-wrap justify-center gap-2 px-4 transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`}>
        {tags.map((t) => (
          <span key={t} className="rounded-full bg-accent px-5 py-2.5 text-lg font-semibold text-on-accent">
            {t}
          </span>
        ))}
      </div>
    )
  }

  return (
    <div ref={box} className={`absolute inset-0 ${active ? '' : 'pointer-events-none'}`}>
      {tags.map((t, i) => (
        <span
          key={t}
          ref={(el) => {
            els.current[i] = el
          }}
          className="absolute top-0 left-0 cursor-grab touch-none rounded-full bg-accent px-5 py-2.5 text-base font-semibold whitespace-nowrap text-on-accent opacity-0 shadow-lg select-none active:cursor-grabbing md:text-xl"
        >
          {t}
        </span>
      ))}
    </div>
  )
}
