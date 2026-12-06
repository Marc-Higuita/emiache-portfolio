import { useEffect, useRef, useState, type RefObject } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { RenderMode } from '../three/PlayerScene'
import { usePrefs } from '../lib/prefs'
import { Glyph, type GlyphName } from './Glyph'
import { icon } from './Window'

const BUDDY = ['hola', 'floss', 'dab', 'yeah', 'take-the-l', 'spin']
const MINI = ['pixel-hola', 'pixel-floss', 'pixel-dab', 'pixel-spin', 'pixel-take-the-l']

/** A small OS window that can be dragged around the hero. */
function MiniWin({ title, ico, tone = '', className = '', bounds, children, z, onFront }: { title: string; ico: string; tone?: string; className?: string; bounds: RefObject<HTMLElement | null>; children: React.ReactNode; z: number; onFront: () => void }) {
  const { sfx } = usePrefs()
  return (
    <motion.div
      className={`win mini ${tone} ${className}`}
      drag
      dragConstraints={bounds}
      dragElastic={0.08}
      dragMomentum={false}
      onPointerDown={onFront}
      onDragStart={() => sfx('hover')}
      whileDrag={{ scale: 1.03, rotate: 0 }}
      style={{ zIndex: z }}
    >
      <div className="win-title">
        <img className="ico" src={icon(ico)} alt="" />
        <span className="t">{title}</span>
        <span className="win-btn" aria-hidden="true">
          <Glyph name="close" size={8} />
        </span>
      </div>
      <div className="win-body">{children}</div>
    </motion.div>
  )
}

function AsciiBuddy({ reduced, mode }: { reduced: boolean; mode: RenderMode }) {
  const [frames, setFrames] = useState<string[]>([])
  const [k, setK] = useState(0)
  useEffect(() => {
    let live = true
    Promise.all(BUDDY.map((b) => fetch(`/os/poses/ascii/${b}.txt`).then((r) => (r.ok ? r.text() : '')))).then((f) => live && setFrames(f.filter(Boolean)))
    return () => {
      live = false
    }
  }, [])
  useEffect(() => {
    if (reduced || !frames.length) return
    const t = setInterval(() => setK((v) => (v + 1) % frames.length), mode === 'ascii' ? 900 : 2200)
    return () => clearInterval(t)
  }, [frames.length, reduced, mode])
  return <pre className="buddy" aria-hidden="true">{frames[k] ?? ''}</pre>
}

/** Pixel marks that drift away from the cursor and spring back; their look follows the render mode. */
const MARKS: { g: GlyphName; ch: string; x: number; y: number; s: number }[] = [
  { g: 'star', ch: '*', x: 0.36, y: 0.2, s: 16 },
  { g: 'plus', ch: '+', x: 0.62, y: 0.16, s: 12 },
  { g: 'heart', ch: '<3', x: 0.68, y: 0.58, s: 14 },
  { g: 'dot', ch: '.', x: 0.3, y: 0.64, s: 10 },
  { g: 'star', ch: '@', x: 0.57, y: 0.78, s: 12 },
  { g: 'fish', ch: '><>', x: 0.42, y: 0.86, s: 14 },
  { g: 'plus', ch: '#', x: 0.74, y: 0.36, s: 10 },
]

function Marks({ host, mode, reduced }: { host: RefObject<HTMLElement | null>; mode: RenderMode; reduced: boolean }) {
  const refs = useRef<(HTMLSpanElement | null)[]>([])
  const fish = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current
    if (!el || reduced) return
    const pos = MARKS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }))
    const f = { x: 0.15, y: 0.45, dir: 1 }
    let px = -9999,
      py = -9999,
      raf = 0,
      last = performance.now()
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      px = e.clientX - r.left
      py = e.clientY - r.top
    }
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const r = el.getBoundingClientRect()
      MARKS.forEach((m, i) => {
        const p = pos[i]
        const bx = m.x * r.width,
          by = m.y * r.height
        const dx = bx + p.x - px,
          dy = by + p.y - py
        const d = Math.hypot(dx, dy)
        if (d < 140) {
          const push = ((140 - d) / 140) * 900
          p.vx += (dx / (d || 1)) * push * dt
          p.vy += (dy / (d || 1)) * push * dt
        }
        p.vx += -p.x * 14 * dt
        p.vy += -p.y * 14 * dt
        p.vx *= 1 - 4 * dt
        p.vy *= 1 - 4 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        const node = refs.current[i]
        if (node) node.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.x * 0.4}deg)`
      })
      // the fish swims after the cursor, lazily, and turns around
      if (px > -999) {
        const tx = px / r.width,
          ty = py / r.height
        const nx = f.x + (tx - f.x) * Math.min(1, dt * 0.9)
        if (Math.abs(nx - f.x) > 0.0006) f.dir = nx > f.x ? 1 : -1
        f.x = nx
        f.y += (ty + 0.06 - f.y) * Math.min(1, dt * 0.9)
      }
      const fy = f.y + Math.sin(now / 520) * 0.008
      if (fish.current) fish.current.style.transform = `translate(${f.x * r.width}px, ${fy * r.height}px) scaleX(${-f.dir})`
      raf = requestAnimationFrame(tick)
    }
    el.addEventListener('pointermove', move)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', move)
    }
  }, [host, reduced])
  return (
    <div className={`marks m-${mode}`} aria-hidden="true">
      {MARKS.map((m, i) => (
        <span key={i} ref={(n) => void (refs.current[i] = n)} className="mark" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}>
          {mode === 'ascii' ? <b className="mono">{m.ch}</b> : <Glyph name={m.g} size={m.s} />}
        </span>
      ))}
      <div ref={fish} className="swimmer">
        <img src={icon('pez', 'gel')} alt="" />
        <i className="bub b1" />
        <i className="bub b2" />
      </div>
    </div>
  )
}

function BrainActivity({ reduced }: { reduced: boolean }) {
  const [n, setN] = useState(47)
  useEffect(() => {
    if (reduced) return
    const t = setInterval(() => setN((v) => (v === 47 ? 48 : 47)), 2600)
    return () => clearInterval(t)
  }, [reduced])
  return (
    <div className="brain">
      <b className="game">{n}</b>
      <span>Mental tabs open</span>
      <span className="dim mono">0 plans to close them.</span>
    </div>
  )
}

/** Pop-up windows that take turns appearing near the character. */
const POPS = [
  { id: 'warn', title: 'system_warning.exe', ico: 'alerta', body: ['Unexpected creativity detected.', 'No action required.'], ok: 'OK' },
  { id: 'fashion', title: 'fashion_driver.exe', ico: 'camiseta', body: ['Good outfit detected.', 'Taste drivers up to date.'], ok: 'Nice' },
  { id: 'readme', title: 'readme.txt', ico: 'lapiz', body: ['This human makes art, designs things, writes code and occasionally dresses like the main character.'], ok: 'Got it' },
]

function Popups({ reduced }: { reduced: boolean }) {
  const { sfx } = usePrefs()
  const [i, setI] = useState(-1)
  useEffect(() => {
    if (reduced) return
    let k = 0
    const first = setTimeout(() => setI(0), 6000)
    const t = setInterval(() => {
      k = (k + 1) % (POPS.length * 2)
      setI(k % 2 === 0 ? k / 2 : -1) // pop, rest, pop, rest...
    }, 7000)
    return () => {
      clearTimeout(first)
      clearInterval(t)
    }
  }, [reduced])
  useEffect(() => {
    if (i >= 0) sfx('open')
  }, [i, sfx])
  const p = POPS[i]
  return (
    <AnimatePresence>
      {p && (
        <motion.div
          key={p.id}
          role="status"
          className={`win popup pop-${p.id}`}
          initial={{ opacity: 0, scale: 0.6, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.15 } }}
          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
        >
          <div className="win-title">
            <img className="ico" src={icon(p.ico)} alt="" />
            <span className="t">{p.title}</span>
            <button type="button" className="win-btn" aria-label="Close" onClick={() => setI(-1)}>
              <Glyph name="close" size={8} />
            </button>
          </div>
          <div className="win-body">
            <img src={icon(p.ico, 'gel')} alt="" className="pop-ico" />
            <div>
              {p.body.map((b) => (
                <p key={b}>{b}</p>
              ))}
              <button type="button" className="key" onClick={() => setI(-1)}>
                {p.ok}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function HeroAmbient({ host, mode, reduced }: { host: RefObject<HTMLElement | null>; mode: RenderMode; reduced: boolean }) {
  const [front, setFront] = useState(['brain', 'specs', 'obsessed', 'mini', 'buddy'])
  const z = (id: string) => 3 + front.indexOf(id)
  const toFront = (id: string) => () => setFront((f) => [...f.filter((x) => x !== id), id])
  const [mini, setMini] = useState(0)
  useEffect(() => {
    if (reduced) return
    const t = setInterval(() => setMini((v) => (v + 1) % MINI.length), 4200)
    return () => clearInterval(t)
  }, [reduced])
  return (
    <>
      <Marks host={host} mode={mode} reduced={reduced} />
      <div className="ambient">
        <MiniWin title="brain_activity.exe" ico="terminal" tone="night" className="aw-brain" bounds={host} z={z('brain')} onFront={toFront('brain')}>
          <BrainActivity reduced={reduced} />
        </MiniWin>
        <MiniWin title="human_specs.txt" ico="lapiz" className="aw-specs" bounds={host} z={z('specs')} onFront={toFront('specs')}>
          <dl className="specs mono">
            <dt>Hardware:</dt><dd>Human</dd>
            <dt>Software:</dt><dd>Creative</dd>
            <dt>Updates:</dt><dd>Constant</dd>
            <dt>Manual:</dt><dd className="blinkx">Missing</dd>
          </dl>
        </MiniWin>
        <MiniWin title="currently_obsessed.txt" ico="corazon" tone="lime" className="aw-obsessed" bounds={host} z={z('obsessed')} onFront={toFront('obsessed')}>
          <ol className="obsessed mono">
            <li>Old internet</li>
            <li>Good typography</li>
            <li>Digital fashion</li>
            <li>Making weird stuff</li>
          </ol>
        </MiniWin>
        <MiniWin title="mini_me.gif" ico="camara" tone="lime" className="aw-mini" bounds={host} z={z('mini')} onFront={toFront('mini')}>
          <img src={reduced ? '/os/poses/pixel/idle.png' : `/os/anim/${MINI[mini]}.gif`} alt="" className={mode === 'wire' ? 'wired' : ''} />
        </MiniWin>
      </div>
      <MiniWin title={mode === 'ascii' ? 'buddy.txt · live' : 'buddy.txt'} ico="pez" tone="night" className="aw-buddy" bounds={host} z={z('buddy')} onFront={toFront('buddy')}>
        <AsciiBuddy reduced={reduced} mode={mode} />
      </MiniWin>
      <Popups reduced={reduced} />
    </>
  )
}
