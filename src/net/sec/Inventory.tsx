import { useEffect, useMemo, useRef, useState } from 'react'
import Matter from 'matter-js'
import { motion, useInView } from 'framer-motion'
import { useT, type L } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { icon } from '../Window'
import { useNear } from './shared'
import { AsciiField } from '../AsciiField'
import OptionWheel from '../../vendor/OptionWheel'

/** The 20 skills from round 2, in the user's order. */
const SKILLS: Record<string, L> = {
  art: { es: 'Dirección de arte', en: 'Art direction' },
  identity: { es: 'Identidad visual', en: 'Visual identity' },
  illu: { es: 'Ilustración digital', en: 'Digital illustration' },
  editorial: { es: 'Diseño editorial', en: 'Editorial design' },
  interactive: { es: 'Diseño interactivo', en: 'Interactive design' },
  uiux: { es: 'Diseño UI/UX', en: 'UI/UX design' },
  motion: { es: 'Motion graphics', en: 'Motion graphics' },
  model: { es: 'Modelado 3D', en: '3D modeling' },
  anim: { es: 'Animación', en: 'Animation' },
  immersive: { es: 'Experiencias inmersivas', en: 'Immersive experiences' },
  vr: { es: 'Realidad virtual', en: 'Virtual reality' },
  front: { es: 'Programación frontend', en: 'Frontend development' },
  visualprog: { es: 'Programación visual', en: 'Visual programming' },
  cc: { es: 'Programación creativa', en: 'Creative coding' },
  story: { es: 'Narrativa visual', en: 'Visual storytelling' },
  garment: { es: 'Diseño de prendas', en: 'Garment design' },
  styling: { es: 'Fashion styling', en: 'Fashion styling' },
  comm: { es: 'Comunicación visual', en: 'Visual communication' },
  culture: { es: 'Cultura digital', en: 'Digital culture' },
  concept: { es: 'Conceptualización creativa', en: 'Creative concepting' },
}

type Tool = { id: string; name: string; ico: string; adobe?: boolean; skills: string[]; extra: L[] }
/** Tool -> related skills. Extras come from the guide's family texts (and the user's After Effects example). */
const TOOLS: Tool[] = [
  { id: 'photoshop', name: 'Photoshop', ico: 'app-retro-photoshop', adobe: true, skills: ['illu', 'art', 'comm', 'identity'], extra: [{ es: 'Composición', en: 'Composition' }] },
  { id: 'illustrator', name: 'Illustrator', ico: 'app-retro-illustrator', adobe: true, skills: ['identity', 'illu', 'editorial', 'garment'], extra: [{ es: 'Branding', en: 'Branding' }] },
  { id: 'after-effects', name: 'After Effects', ico: 'app-retro-after-effects', adobe: true, skills: ['motion', 'anim'], extra: [{ es: 'Compositing', en: 'Compositing' }, { es: 'Efectos visuales', en: 'Visual effects' }] },
  { id: 'premiere', name: 'Premiere Pro', ico: 'app-retro-premiere', adobe: true, skills: ['story', 'motion'], extra: [{ es: 'Narrativa audiovisual', en: 'Audiovisual storytelling' }] },
  { id: 'maya', name: 'Maya', ico: 'app-retro-maya', skills: ['model', 'anim'], extra: [] },
  { id: 'blender', name: 'Blender', ico: 'app-retro-blender', skills: ['model', 'anim', 'immersive'], extra: [] },
  { id: 'unity', name: 'Unity', ico: 'app-retro-unity', skills: ['vr', 'immersive', 'interactive'], extra: [] },
  { id: 'touchdesigner', name: 'TouchDesigner', ico: 'app-retro-touchdesigner', skills: ['visualprog', 'cc', 'immersive'], extra: [] },
  { id: 'code', name: 'HTML · CSS · JS', ico: 'app-retro-code', skills: ['front', 'cc', 'interactive'], extra: [] },
  { id: 'figma', name: 'Figma', ico: 'app-retro-figma', skills: ['uiux', 'interactive'], extra: [{ es: 'Prototipado', en: 'Prototyping' }] },
  { id: 'culture', name: 'Culture.exe', ico: 'camiseta', skills: ['styling', 'garment', 'culture', 'concept'], extra: [{ es: 'Tendencias', en: 'Trends' }, { es: 'Experimentación', en: 'Experimentation' }] },
]

type Tag = { key: string; label: string; extra?: boolean }

/** Skill tags with physics: they fall, bounce, pile up and (with a mouse) can be dragged. */
function SkillPile({ tags, hot, active, reduced, kick }: { tags: Tag[]; hot: Set<string>; active: boolean; reduced: boolean; kick: number }) {
  const box = useRef<HTMLDivElement>(null)
  const els = useRef(new Map<string, HTMLSpanElement>())
  const world = useRef<{ engine: Matter.Engine; bodies: Map<string, Matter.Body>; W: number } | null>(null)

  // engine lifetime
  useEffect(() => {
    const el = box.current
    if (!active || !el || reduced) return
    const W = el.clientWidth
    const H = el.clientHeight
    const engine = Matter.Engine.create({ gravity: { x: 0, y: 1.2 } })
    const wall = { isStatic: true }
    Matter.Composite.add(engine.world, [
      Matter.Bodies.rectangle(W / 2, H + 50, W * 3, 100, wall),
      Matter.Bodies.rectangle(-50, H / 2, 100, H * 4, wall),
      Matter.Bodies.rectangle(W + 50, H / 2, 100, H * 4, wall),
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
    return () => {
      cancelAnimationFrame(raf)
      if (mouse) Matter.Mouse.clearSourceEvents(mouse)
      Matter.Engine.clear(engine)
      world.current = null
    }
  }, [active, reduced])

  // keep bodies in sync with tags (new ones drop from the top)
  useEffect(() => {
    const w = world.current
    if (!w) return
    let i = 0
    for (const t of tags) {
      if (w.bodies.has(t.key)) continue
      const s = els.current.get(t.key)
      const bw = s?.offsetWidth ?? 120
      const bh = s?.offsetHeight ?? 32
      const b = Matter.Bodies.rectangle(bw / 2 + Math.random() * Math.max(10, w.W - bw), -60 - i++ * 46, bw, bh, {
        chamfer: { radius: 6 },
        restitution: 0.5,
        friction: 0.35,
        angle: (Math.random() - 0.5) * 0.9,
      })
      w.bodies.set(t.key, b)
      Matter.Composite.add(w.engine.world, b)
    }
    for (const [k, b] of w.bodies) {
      if (!tags.some((t) => t.key === k)) {
        Matter.Composite.remove(w.engine.world, b)
        w.bodies.delete(k)
      }
    }
  }, [tags, active, reduced])

  // the selected tool's skills drop in from the top, one after another
  useEffect(() => {
    const w = world.current
    const el = box.current
    if (!w || !kick || !el) return
    const W = el.clientWidth
    let k = 0
    hot.forEach((key) => {
      const b = w.bodies.get(key)
      if (!b) return
      const x = W * (0.5 + Math.random() * 0.42)
      const y = -40 - k * 70
      k++
      Matter.Body.setPosition(b, { x, y })
      Matter.Body.setAngle(b, (Math.random() - 0.5) * 0.8)
      Matter.Body.setVelocity(b, { x: (Math.random() - 0.5) * 2, y: 4 })
    })
  }, [kick, hot])

  return (
    <div ref={box} className={'pile' + (reduced ? ' static' : '')}>
      {tags.map((t) => (
        <span
          key={t.key}
          ref={(el) => {
            if (el) els.current.set(t.key, el)
            else els.current.delete(t.key)
          }}
          className={'skill' + (hot.has(t.key) ? ' hot' : '') + (t.extra ? ' extra' : '')}
        >
          {t.label}
        </span>
      ))}
    </div>
  )
}

/** Section head: kicker, two-line title that types in, one short line under it. */
function ToolsHead() {
  const t = useT()
  const reduced = useReducedMotion()
  const hRef = useRef<HTMLHeadingElement>(null)
  const inView = useInView(hRef, { amount: 0.3 })
  const lines = [t({ en: 'SERIOUS TOOLS.', es: 'HERRAMIENTAS SERIAS.' }), t({ en: 'UNSERIOUS HUMAN.', es: 'HUMANO NADA SERIO.' })]
  return (
    <header className="inv5-head">
      <p className="px sec-kicker">
        <span className="sec-n">02</span> {t({ en: 'MY CREATIVE INVENTORY — ALWAYS EXPANDING', es: 'MI INVENTARIO CREATIVO — SIEMPRE EN EXPANSIÓN' })}
      </p>
      <h2 ref={hRef} className="inv6-title" aria-label={lines.join(' ')}>
        {lines.map((l, li) => (
          <span key={li} className={'inv6-line game l' + li} aria-hidden="true">
            {[...l].map((c, i) => (
              <motion.span
                key={i}
                className="inv6-ch"
                initial={reduced ? false : { y: '110%', opacity: 0 }}
                animate={inView || reduced ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
                transition={{ duration: 0.45, delay: li * 0.35 + i * 0.03, ease: [0.2, 1.2, 0.3, 1] }}
              >
                {c === ' ' ? '\u00a0' : c}
              </motion.span>
            ))}
          </span>
        ))}
      </h2>
      <p className="mono inv6-sub">
        {t({ en: '8+ years of making computers do cool stuff.', es: '8+ años haciendo que los computadores hagan cosas cool.' })}
        <span className="inv6-caret" aria-hidden="true" />
      </p>
    </header>
  )
}

export function Inventory() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const wrap = useRef<HTMLElement>(null)
  const near = useNear(wrap, '20% 0px')
  const [sel, setSel] = useState<string>('photoshop')
  const [kick, setKick] = useState(0)
  const tool = TOOLS.find((x) => x.id === sel)
  // skills pile up as you spin: every program visited adds its own to the floor
  const [seen, setSeen] = useState<string[]>(['photoshop'])
  useEffect(() => setSeen((v) => (v.includes(sel) ? v : [...v, sel])), [sel])
  const tags = useMemo<Tag[]>(() => {
    const out: Tag[] = []
    const keys = new Set<string>()
    for (const id of seen) {
      const tl = TOOLS.find((x) => x.id === id)
      if (!tl) continue
      for (const k of tl.skills) if (!keys.has(k) && k in SKILLS) { keys.add(k); out.push({ key: k, label: t(SKILLS[k as keyof typeof SKILLS]) }) }
      for (const e of tl.extra) { const k = `${tl.id}:${e.en}`; if (!keys.has(k)) { keys.add(k); out.push({ key: k, label: t(e), extra: true }) } }
    }
    return out
  }, [t, seen])
  const hot = useMemo(() => new Set(tool ? [...tool.skills, ...tool.extra.map((e) => `${tool.id}:${e.en}`)] : []), [tool])
  const pick = (id: string) => {
    setSel(id)
    setKick((k) => k + 1)
    sfx('select')
  }
  const idx = Math.max(0, TOOLS.findIndex((x) => x.id === sel))
  const narrow = typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches
  return (
    <section id="inventory" ref={wrap} className="net-sec inv4">
      <AsciiField className="inv4-ascii" color="#8ea4ff" opacity={0.08} cell={18} reduced={reduced} />
      <div className="inv4-pile">
        <SkillPile tags={tags} hot={hot} active={near} reduced={reduced} kick={kick} />
      </div>
      <div className="inv4-grid">
        <div className="inv4-wheel">
          <OptionWheel
            items={TOOLS}
            selected={idx}
            defaultSelected={0}
            label={t({ en: 'Tools', es: 'Herramientas' })}
            onChange={(i) => pick(TOOLS[i].id)}
            renderItem={(x: Tool, _i: number, on: boolean) => (
              <span className={'inv3-opt' + (on ? ' on' : '')}>
                <img src={icon(x.ico)} alt="" />
                {x.name}
              </span>
            )}
            textColor="#8b90d8"
            activeColor="#d7ff3a"
            fontSize={narrow ? 1.7 : 3.6}
            spacing={1.5}
            tilt={9}
            blur={1.2}
            fade={0.16}
            minOpacity={0.12}
            inset={28}
            smoothing={170}
            loop
          />
        </div>
        <div className="inv4-side">
          <ToolsHead />
          {tool && (
            <div className="inv4-card" aria-live="polite">
              <img className="inv3-big" src={icon(tool.ico)} alt="" key={tool.id} />
              <p className="inv3-name">{tool.name}</p>
              {tool.adobe && <p className="inv3-badge mono">ADOBE · 8+ {t({ en: 'YEARS', es: 'AÑOS' })}</p>}
              <p className="inv3-count mono">
                {idx + 1} / {TOOLS.length} · {t({ en: 'spin the list: its skills fall in', es: 'gira la lista: sus habilidades caen' })}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
