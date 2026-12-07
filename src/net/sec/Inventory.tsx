import { useEffect, useMemo, useRef, useState } from 'react'
import Matter from 'matter-js'
import { useLang, useT, type L } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { TOOLBOX } from '../copy'
import { icon } from '../Window'
import { useNear } from './shared'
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

/** Title and text laid out as a poster: big first line, outlined middle, the "same thing" crossed out. */
function ToolsHead() {
  const t = useT()
  const lang = useLang()
  const title = t(TOOLBOX.title)
  const cut = title.indexOf('. ') + 1
  const first = title.slice(0, cut)
  const rest = title.slice(cut).trim().split(' ')
  const k = lang === 'en' ? 3 : 2
  const mid = rest.slice(0, rest.length - k)
  const strike = rest.slice(rest.length - k).join(' ')
  const sentences = t(TOOLBOX.body).match(/[^.]+\.+/g) ?? [t(TOOLBOX.body)]
  const tail = sentences.slice(-2).join(' ').trim()
  const lead = sentences[0].trim()
  const main = sentences.slice(1, -2).join(' ').trim()
  return (
    <header className="inv5-head">
      <p className="px sec-kicker">
        <span className="sec-n">02</span> {t(TOOLBOX.kicker)}
      </p>
      <h2 className="inv5-title" aria-label={title}>
        <span className="a game" aria-hidden="true">{first}</span>
        <span className="b game" aria-hidden="true">{mid.slice(0, 2).join(' ')}</span>
        <span className="c mono" aria-hidden="true">{mid.slice(2).join(' ')}</span>
        <span className="d game" aria-hidden="true">
          <s>{strike}</s>
        </span>
      </h2>
      <p className="inv5-lead">{lead}</p>
      <p className="inv5-body">{main}</p>
      <p className="px inv5-tail">{tail}</p>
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
  const tags = useMemo<Tag[]>(
    () => [
      ...Object.entries(SKILLS)
        .filter(([k]) => tool?.skills.includes(k))
        .map(([k, v]) => ({ key: k, label: t(v) })),
      ...(tool?.extra ?? []).map((e) => ({ key: `${tool!.id}:${e.en}`, label: t(e), extra: true })),
    ],
    [t, tool],
  )
  const hot = useMemo(() => new Set(tool ? [...tool.skills, ...tool.extra.map((e) => `${tool.id}:${e.en}`)] : []), [tool])
  const pick = (id: string) => {
    setSel(id)
    setKick((k) => k + 1)
    sfx('select')
  }
  const idx = Math.max(0, TOOLS.findIndex((x) => x.id === sel))
  return (
    <section id="inventory" ref={wrap} className="net-sec inv4">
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
            fontSize={3.6}
            spacing={1.5}
            tilt={9}
            blur={1.2}
            fade={0.16}
            minOpacity={0.12}
            inset={28}
            smoothing={170}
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
          <p className="inv4-status mono" aria-hidden="true">
            <span>skills.bin · {tags.length} {t({ en: 'skills', es: 'habilidades' })}</span>
            <span>{t(TOOLBOX.installing)}</span>
          </p>
        </div>
      </div>
    </section>
  )
}
