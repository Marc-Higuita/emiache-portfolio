import { lazy, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LLink, useT } from '../lib/i18n'
import { usePrefs, useReducedMotion } from '../lib/prefs'
import { SceneSlot } from '../components/SceneSlot'
import { DISCIPLINES, WORK, cover, type WorkProject } from '../data/work'
import { CONTACT_EMAIL } from '../data/play'
import { KITS } from '../pages/play/NexosFC'
import type { PlaygroundApi, StickerDef, Stuck } from '../three/BottlePlayground'
import { LOOKS } from '../three/PasarelaScene'
import { CLOSING, FILES, TOOLBOX, WARDROBE } from './copy'
import { Glyph } from './Glyph'
import { icon, Window } from './Window'

const BottlePlayground = lazy(() => import('../three/BottlePlayground'))
const PasarelaScene = lazy(() => import('../three/PasarelaScene'))
const RackScene = lazy(() => import('../three/RackScene'))

/** true while the element is within one screen of the viewport (pauses WebGL off-screen). */
function useNear(ref: RefObject<HTMLElement | null>, margin = '60% 0px') {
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

/** Windows pop in with a short CRT-ish scale, once. */
const pop = (reduced: boolean, delay = 0) =>
  reduced
    ? {}
    : {
        initial: { opacity: 0, scale: 0.94, y: 24 },
        whileInView: { opacity: 1, scale: 1, y: 0 },
        viewport: { once: true, margin: '-12% 0px' },
        transition: { duration: 0.5, delay, ease: [0.2, 0.9, 0.2, 1.05] as const },
      }

function SectionHead({ n, kicker, title, children }: { n: string; kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="sec-head">
      <p className="px sec-kicker">
        <span className="sec-n">{n}</span> {kicker}
      </p>
      <h2 className="sec-title">{title}</h2>
      {children}
    </header>
  )
}

/* ───────────────────────── Creative Inventory ───────────────────────── */
function Inventory() {
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const [sel, setSel] = useState<string>('photoshop')
  const fam = TOOLBOX.families.find((f) => f.tools.includes(sel)) ?? TOOLBOX.families.find((f) => f.id === sel) ?? TOOLBOX.families[0]
  const examples = useMemo(() => {
    const name = TOOLBOX.toolNames[sel]
    if (!name) return []
    return WORK.filter((w) => w.tools.some((t) => t.toLowerCase().includes(name.split(' ')[0].toLowerCase()))).slice(0, 3)
  }, [sel])
  return (
    <section id="inventory" className="net-sec inv">
      <SectionHead n="02" kicker={TOOLBOX.kicker} title={TOOLBOX.title}>
        <p className="sec-body">{TOOLBOX.body}</p>
      </SectionHead>
      <div className="inv-grid">
        <motion.div {...pop(reduced)}>
          <Window title="C:\EMIACHE\Installed Software" icon={icon('memory-card')} sunken bodyClass="inv-body" status={[`${Object.keys(TOOLBOX.toolNames).length} items`, TOOLBOX.expandable]}>
            {TOOLBOX.families.map((f) => (
              <div key={f.id} className={'inv-fam' + (fam.id === f.id ? ' on' : '')}>
                <p className="px inv-fam-name">
                  <img src={icon('carpeta')} alt="" /> {f.n} / {f.name}
                </p>
                <div className="inv-apps" role="group" aria-label={f.name}>
                  {(f.tools.length ? f.tools : ['culture']).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={'inv-app' + (sel === t || (t === 'culture' && sel === 'culture') ? ' on' : '')}
                      aria-pressed={sel === t}
                      onClick={() => {
                        setSel(t === 'culture' ? 'culture' : t)
                        sfx('select')
                      }}
                    >
                      <img src={t === 'culture' ? icon('camiseta') : icon('app-retro-' + t)} alt="" />
                      <span>{t === 'culture' ? 'Culture.exe' : TOOLBOX.toolNames[t]}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </Window>
        </motion.div>
        <motion.div {...pop(reduced, 0.12)} className="inv-side">
          <Window title={`Properties — ${fam.name}`} icon={icon('terminal')} tone="lime" bodyClass="inv-props">
            <p className="px inv-prop-k">{fam.n} / {fam.name}</p>
            <AnimatePresence mode="wait">
              <motion.p key={fam.id} className="inv-prop-t" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                {fam.text}
              </motion.p>
            </AnimatePresence>
            {examples.length > 0 && (
              <div className="inv-ex">
                <p className="px">Made with it</p>
                <div className="inv-ex-row">
                  {examples.map((w) => {
                    const c = cover(w)
                    return c ? (
                      <LLink key={w.slug} to={`/work/${w.slug}`} className="inv-ex-item" title={w.title}>
                        <img src={c.thumb} alt={w.title} loading="lazy" />
                      </LLink>
                    ) : null
                  })}
                </div>
              </div>
            )}
          </Window>
          <div className="win night inv-install" role="status">
            <p className="px">{TOOLBOX.installing}</p>
            <div className="inv-bar" aria-hidden="true">
              <i />
            </div>
            <p className="px dim">Creativity has no file extension.</p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ───────────────────────── Creative World (album) ───────────────────────── */
function Album({ w, i, onOpen }: { w: WorkProject; i: number; onOpen: (w: WorkProject, k: number) => void }) {
  const reduced = useReducedMotion()
  const pics = (w.images.length ? w.images : cover(w) ? [cover(w)!] : []).slice(0, 3)
  if (!pics.length) return null
  return (
    <motion.button
      type="button"
      className={`album a${i % 5}`}
      onClick={() => onOpen(w, 0)}
      initial={reduced ? false : { opacity: 0, y: 40, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, margin: '-8% 0px -8% 0px', amount: 0.3 }}
      transition={{ duration: 0.55, ease: [0.2, 0.9, 0.2, 1] }}
    >
      <span className="album-stack">
        {pics
          .slice()
          .reverse()
          .map((p, k) => (
            <img key={p.thumb} src={p.thumb} alt="" loading="lazy" style={{ ['--k' as string]: pics.length - 1 - k }} />
          ))}
      </span>
      <span className="album-cap">
        <b>{w.title}</b>
        <span className="px">
          {w.year} · {w.images.length || 1} {w.images.length === 1 ? 'file' : 'files'}
        </span>
      </span>
    </motion.button>
  )
}

function Detail({ open, onClose }: { open: { w: WorkProject; k: number } | null; onClose: () => void }) {
  const t = useT()
  const [k, setK] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    setK(open.k)
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setK((v) => v + 1)
      if (e.key === 'ArrowLeft') setK((v) => v - 1)
    }
    addEventListener('keydown', key)
    return () => {
      removeEventListener('keydown', key)
      prev?.focus()
    }
  }, [open, onClose])
  const imgs = open ? (open.w.images.length ? open.w.images : cover(open.w) ? [cover(open.w)!] : []) : []
  const n = imgs.length
  const cur = n ? imgs[((k % n) + n) % n] : null
  return (
    <AnimatePresence>
      {open && cur && (
        <motion.div className="detail-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            ref={ref}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={open.w.title}
            className="detail-wrap"
            initial={{ scale: 0.9, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0.9, 0.2, 1.05] }}
            onClick={(e) => e.stopPropagation()}
          >
            <Window title={`${open.w.title} — ${((k % n) + n) % n + 1}/${n}`} icon={icon('foto')} onClose={onClose} bodyClass="detail-body" status={[open.w.year, ...open.w.tools.slice(0, 3)]}>
              <div className="detail-img">
                <img src={cur.src} alt={`${open.w.title} ${((k % n) + n) % n + 1}`} width={cur.w} height={cur.h} />
                {n > 1 && (
                  <>
                    <button type="button" className="key detail-nav l" onClick={() => setK(k - 1)} aria-label="Previous image">
                      <Glyph name="left" size={14} />
                    </button>
                    <button type="button" className="key detail-nav r" onClick={() => setK(k + 1)} aria-label="Next image">
                      <Glyph name="right" size={14} />
                    </button>
                  </>
                )}
              </div>
              <div className="detail-info">
                <p className="px">{t(DISCIPLINES.find((d) => d.id === open.w.discipline)!.name)}</p>
                <h3>{open.w.title}</h3>
                {open.w.client && <p className="px dim">{open.w.client}</p>}
                <p>{t(open.w.summary)}</p>
                <p className="px dim">{t(open.w.role)}</p>
                <LLink className="gel sm" to={`/work/${open.w.slug}`}>
                  Open album <Glyph name="right" size={10} />
                </LLink>
              </div>
            </Window>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function World() {
  const t = useT()
  const { sfx } = usePrefs()
  const [tab, setTab] = useState<string>('all')
  const [open, setOpen] = useState<{ w: WorkProject; k: number } | null>(null)
  const list = WORK.filter((w) => tab === 'all' || w.discipline === tab)
  return (
    <section id="world" className="net-sec world">
      <SectionHead n="03" kicker="CREATIVE WORLD" title="My Creative World">
        <p className="sec-body">Diseños gráficos, ilustraciones, marcas, 3D y motion. Abre un álbum para verlo de cerca.</p>
      </SectionHead>
      <div className="world-tabs" role="tablist" aria-label="Albums">
        {[{ id: 'all', level: '00', name: { en: 'All albums', es: 'Todos los álbumes' } }, ...DISCIPLINES].map((d) => (
          <button
            key={d.id}
            type="button"
            role="tab"
            aria-selected={tab === d.id}
            className={'world-tab' + (tab === d.id ? ' on' : '')}
            onClick={() => {
              setTab(d.id)
              sfx('select')
            }}
          >
            <img src={icon('carpeta')} alt="" />
            {t(d.name)}
          </button>
        ))}
      </div>
      <div className="world-wall">
        {list.map((w, i) => (
          <Album
            key={w.slug}
            w={w}
            i={i}
            onOpen={(w, k) => {
              setOpen({ w, k })
              sfx('open')
            }}
          />
        ))}
      </div>
      <Detail
        open={open}
        onClose={() => {
          setOpen(null)
          sfx('close')
        }}
      />
    </section>
  )
}

/* ───────────────────────── Sticker Playground ───────────────────────── */
const STICKERS: (StickerDef & { name: string })[] = [
  { id: 'monster', src: '/stickers/monster.webp', aspect: 1, name: 'Digital Monster' },
  { id: 'jaguar', src: '/stickers/jaguar.webp', aspect: 1, name: 'Jaguar' },
  { id: 'leo', src: '/stickers/leo.webp', aspect: 1, name: 'Leo' },
  { id: 'bici', src: '/stickers/bici.webp', aspect: 1, name: 'Bici' },
  { id: 'runner', src: '/stickers/runner.webp', aspect: 1, name: 'Runner' },
  { id: 'lion', src: '/stickers/lion.webp', aspect: 1, name: 'Lion' },
  { id: 'face', src: '/stickers/face.webp', aspect: 1, name: 'Face' },
  { id: 'badge', src: '/stickers/badge.webp', aspect: 1, name: 'Badge' },
  { id: 'trio', src: '/stickers/trio.webp', aspect: 1, name: 'Trio' },
  { id: 'pegaso', src: '/stickers/lau-pegaso.svg', aspect: 1, name: 'Pegaso' },
]
const MAX_STUCK = 14

function useAspects(list: typeof STICKERS) {
  const [defs, setDefs] = useState(list)
  useEffect(() => {
    let live = true
    Promise.all(
      list.map(
        (s) =>
          new Promise<typeof s>((ok) => {
            const im = new Image()
            im.onload = () => ok({ ...s, aspect: im.naturalWidth / im.naturalHeight || 1 })
            im.onerror = () => ok(s)
            im.src = s.src
          }),
      ),
    ).then((d) => live && setDefs(d))
    return () => {
      live = false
    }
  }, [list])
  return defs
}

function Stickers() {
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const defs = useAspects(STICKERS)
  const [stuck, setStuck] = useState<Stuck[]>([])
  const [sel, setSel] = useState<string | null>(null)
  const [msg, setMsg] = useState('Drag. Drop. Stick. Repeat.')
  const [ghost, setGhost] = useState<{ id: string; x: number; y: number } | null>(null)
  const api = useRef<PlaygroundApi>(null)
  const nKey = useRef(1)
  const slot = useRef(0)
  const wrap = useRef<HTMLElement>(null)
  const near = useNear(wrap)

  const stick = (s: Omit<Stuck, 'key'>) => {
    setStuck((list) => [...list, { ...s, key: nKey.current++ }].slice(-MAX_STUCK))
    sfx('slap')
    setMsg('Stick something cool')
  }
  const startDrag = (e: React.PointerEvent, id: string) => {
    if (e.pointerType !== 'mouse') return // touch / pen: select, then tap the bottle
    e.preventDefault()
    setGhost({ id, x: e.clientX, y: e.clientY })
    const move = (ev: PointerEvent) => setGhost({ id, x: ev.clientX, y: ev.clientY })
    const up = (ev: PointerEvent) => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      setGhost(null)
      const moved = Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 8
      if (!moved) {
        setSel(id)
        sfx('select')
        setMsg('Now click the bottle.')
        return
      }
      if (!api.current?.dropAt(ev.clientX, ev.clientY, id)) {
        setMsg('This bottle needs more pixels')
        sfx('error')
      }
    }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
  }
  const def = defs.find((d) => d.id === sel)

  return (
    <section id="stickers" ref={wrap} className="net-sec stick">
      <SectionHead n="04" kicker="MAKE IT YOURS" title="Sticker Playground">
        <p className="sec-body">Drag. Drop. Stick. Repeat.</p>
      </SectionHead>
      <div className="stick-grid">
        <motion.div {...pop(reduced)} className="stick-stage-win">
          <Window title="3cordilleras_bottle.obj" icon={icon('botella')} bodyClass="stick-stage" status={[`${stuck.length}/${MAX_STUCK} stickers`, msg]}>
            <SceneSlot fallback={<img className="stick-poster" src="/models/beer-uv.webp" alt="" />}>
              <BottlePlayground ref={api} stickers={defs} stuck={stuck} onStick={stick} onPeel={(k) => { setStuck((l) => l.filter((s) => s.key !== k)); sfx('peel') }} selected={sel} active={near} reduced={reduced} />
            </SceneSlot>
            <div className="stick-rot">
              <button type="button" className="key" onClick={() => api.current?.rotate(-0.8)} aria-label="Rotate bottle left">
                <Glyph name="left" size={12} />
              </button>
              <span className="px">
                <Glyph name="rotate" size={10} /> rotate
              </span>
              <button type="button" className="key" onClick={() => api.current?.rotate(0.8)} aria-label="Rotate bottle right">
                <Glyph name="right" size={12} />
              </button>
            </div>
          </Window>
        </motion.div>
        <motion.div {...pop(reduced, 0.12)} className="stick-side">
          <Window title="stickers/" icon={icon('carpeta')} tone="lime" sunken bodyClass="stick-tray">
            <div className="stick-list" role="listbox" aria-label="Stickers">
              {defs.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="option"
                  aria-selected={sel === s.id}
                  className={'stick-item' + (sel === s.id ? ' on' : '')}
                  onPointerDown={(e) => startDrag(e, s.id)}
                  onClick={(e) => {
                    if ((e.nativeEvent as PointerEvent).pointerType === 'mouse') return
                    setSel(s.id)
                    sfx('select')
                    setMsg('Now tap the bottle.')
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSel(s.id)
                      api.current?.stickPreset(s.id, slot.current++)
                    }
                  }}
                  title={s.name}
                >
                  <img src={s.src} alt={s.name} draggable={false} />
                </button>
              ))}
            </div>
          </Window>
          {def && (
            <div className="win paper stick-card">
              <img src={def.src} alt="" />
              <p className="px">{def.name} · Designed by EMIACHE</p>
            </div>
          )}
          <div className="stick-actions">
            <button type="button" className="gel sm" onClick={() => api.current?.stickPreset(sel ?? defs[Math.floor(Math.random() * defs.length)].id, slot.current++)}>
              Stick something cool
            </button>
            <button type="button" className="key" disabled={!stuck.length} onClick={() => { setStuck((l) => l.slice(0, -1)); sfx('peel') }}>
              <Glyph name="undo" size={10} /> Undo
            </button>
            <button type="button" className="key" disabled={!stuck.length} onClick={() => { setStuck([]); sfx('close'); setMsg('Drag. Drop. Stick. Repeat.') }}>
              Reset bottle
            </button>
          </div>
          <p className="px dim stick-hint">Mouse: drag a sticker onto the bottle. Touch: pick one, then tap the bottle. Keyboard: Enter sticks it on the front. Click a sticker on the bottle to peel it.</p>
        </motion.div>
      </div>
      {ghost && <img className="stick-ghost" src={defs.find((d) => d.id === ghost.id)!.src} alt="" style={{ left: ghost.x, top: ghost.y }} />}
    </section>
  )
}

/* ───────────────────────── My Creative Files (feed) ───────────────────────── */
function PostArt({ slug }: { slug: string }) {
  switch (slug) {
    case 'comuni':
      return (
        <div className="art art-comuni" aria-hidden="true">
          {['actuar-01', 'dibujar-02', 'escribir-01', 'ayuda-01'].map((c, i) => (
            <img key={c} src={`/comuni/cards/${c}.webp`} alt="" loading="lazy" style={{ ['--i' as string]: i }} />
          ))}
        </div>
      )
    case 'abraxas':
      return (
        <div className="art art-abraxas" aria-hidden="true">
          <span className="cut c1">SALA</span>
          <span className="cut c2">04</span>
          <span className="cut c3">recortar</span>
          <span className="cut c4">reflejar</span>
          <span className="cut c5">ordenar</span>
          <span className="mirror" />
        </div>
      )
    case 'pelotonsync':
      return (
        <div className="art art-peloton" aria-hidden="true">
          <svg viewBox="0 0 300 160" preserveAspectRatio="none">
            <polyline points="0,120 30,110 55,124 80,90 110,96 140,60 170,74 200,40 230,58 260,30 300,44" />
          </svg>
          <span className="px">LESS ADMIN. MORE RIDING.</span>
        </div>
      )
    case 'barro-ancestral':
      return (
        <div className="art art-barro" aria-hidden="true">
          <img src="/barro/unity-media.webp" alt="" loading="lazy" />
          <img src="/barro/icon-1.svg" alt="" className="glyph-b" />
        </div>
      )
    default:
      return null
  }
}

function Files() {
  const reduced = useReducedMotion()
  const posts = FILES.filter((f) => f.slug !== 'nexos-fc')
  return (
    <section id="files" className="net-sec files">
      <SectionHead n="05" kicker="PROJECT FEED" title="My Creative Files" />
      <ol className="feed">
        {posts.map((f, i) => (
          <motion.li key={f.slug} className={`post post-${f.slug}`} {...pop(reduced, 0.05)}>
            <div className="post-top">
              <img src="/os/poses/pixel/head.png" alt="" className="post-av" />
              <div>
                <p className="post-who">
                  <b>EMIACHE</b> <span className="dim">@emiache</span> <span className="px">uploaded {f.file}</span>
                </p>
                <p className="px dim">{f.type}</p>
              </div>
              <span className="px post-n">{String(i + 1).padStart(2, '0')}/04</span>
            </div>
            <LLink to={`/play/${f.slug}`} className="post-link">
              <PostArt slug={f.slug} />
              <div className="post-copy">
                <p className="px post-tags">{f.tags}</p>
                <h3 className="post-hook">{f.hook}</h3>
                <p className="post-short">{f.short}</p>
                <span className="gel sm post-open">
                  Open creative file <Glyph name="right" size={10} />
                </span>
              </div>
            </LLink>
            <div className="post-bar px">
              {f.micro.slice(0, 3).map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}

/* ───────────────────────── My Wardrobe ───────────────────────── */
function Wardrobe() {
  const reduced = useReducedMotion()
  const t = useT()
  const { sfx } = usePrefs()
  const wrap = useRef<HTMLElement>(null)
  const near = useNear(wrap)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [flipped, setFlipped] = useState(false)
  const [look, setLook] = useState(0)
  const [jump, setJump] = useState<{ i: number; n: number } | null>(null)
  const kit = KITS[index]
  const wf = FILES.find((f) => f.slug === 'nexos-fc')!
  const go = (i: number) => {
    const n = (i + KITS.length) % KITS.length
    setIndex(n)
    setFlipped(false)
    if (selected !== null) setSelected(n)
    sfx('hover')
  }
  return (
    <section id="wardrobe" ref={wrap} className="net-sec ward">
      <SectionHead n="06" kicker={WARDROBE.kicker} title="My Wardrobe">
        <p className="sec-body">{WARDROBE.body}</p>
      </SectionHead>
      <div className="ward-grid">
        <motion.div {...pop(reduced)} className="ward-run">
          <Window title="runway.avi" icon={icon('video')} tone="night" bodyClass="ward-run-body" status={[`Look ${look + 1}/4 · ${LOOKS[look]}`, 'Fashion is another interface']}>
            <SceneSlot fallback={<img className="ward-poster" src="/os/poses/pixel/yeah.png" alt="" />}>
              <PasarelaScene active={near} reduced={reduced} jump={jump} onLook={setLook} />
            </SceneSlot>
            <div className="ward-looks" role="group" aria-label="Looks">
              {LOOKS.map((l, i) => (
                <button key={l} type="button" className={'key' + (look === i ? ' on' : '')} aria-pressed={look === i} onClick={() => { setJump({ i, n: Date.now() }); sfx('select') }}>
                  {l}
                </button>
              ))}
            </div>
          </Window>
        </motion.div>
        <motion.div {...pop(reduced, 0.1)} className="ward-rack">
          <Window title="WARDROBE.zip — Wearable graphics" icon={icon('camiseta')} tone="paper" bodyClass="ward-rack-body" status={['Designed by EMIACHE', WARDROBE.soon]}>
            <div className="ward-canvas">
              <SceneSlot fallback={<img className="ward-poster" src={kit.front} alt="" />}>
                <RackScene items={KITS} index={index} setIndex={go} selected={selected} setSelected={(i) => { setSelected(i); setFlipped(false); if (i !== null) sfx('open') }} flipped={flipped} reduced={reduced} />
              </SceneSlot>
            </div>
            <div className="ward-tag">
              <p className="px">
                {String(index + 1).padStart(2, '0')}/{String(KITS.length).padStart(2, '0')} · Select your outfit
              </p>
              <h3>{t(kit.name)}</h3>
              <p className="ward-note">{t(kit.note)}</p>
              <div className="ward-ctl">
                <button type="button" className="key" onClick={() => go(index - 1)} aria-label="Previous garment">
                  <Glyph name="left" size={12} />
                </button>
                <button type="button" className="key" onClick={() => go(index + 1)} aria-label="Next garment">
                  <Glyph name="right" size={12} />
                </button>
                <button type="button" className={'key' + (selected !== null ? ' on' : '')} onClick={() => { setSelected(selected === null ? index : null); setFlipped(false) }}>
                  {selected === null ? 'Inspect garment' : 'Close wardrobe'}
                </button>
                <button type="button" className="key" disabled={selected === null} onClick={() => setFlipped((f) => !f)}>
                  {flipped ? 'Front view' : 'Back view'}
                </button>
              </div>
            </div>
          </Window>
        </motion.div>
      </div>
      <p className="ward-story">{wf.story}</p>
      <LLink to="/play/nexos-fc" className="gel sm ward-more">
        Open WARDROBE.zip <Glyph name="right" size={10} />
      </LLink>
    </section>
  )
}

/* ───────────────────────── Send a Message ───────────────────────── */
function Message() {
  const reduced = useReducedMotion()
  return (
    <section id="message" className="net-sec msg">
      <motion.div {...pop(reduced)} className="msg-win">
        <Window title="New message — EMIACHE Messenger" icon={icon('chat')} tone="lime" bodyClass="msg-body">
          <p className="px">To: EMIACHE</p>
          <h2 className="msg-title">{CLOSING.title}</h2>
          <p className="msg-text">{CLOSING.body}</p>
          <div className="msg-actions">
            <a className="gel" href={`mailto:${CONTACT_EMAIL}`}>
              <img src={icon('mail')} alt="" /> {CLOSING.hi}
            </a>
          </div>
          <p className="px dim msg-typing">EMIACHE is typing<span className="dots">...</span></p>
        </Window>
      </motion.div>
      <p className="msg-end px">{CLOSING.end}</p>
      <p className="msg-thanks">{CLOSING.thanks}</p>
    </section>
  )
}

export function NetworkSections() {
  return (
    <>
      <Inventory />
      <World />
      <Stickers />
      <Files />
      <Wardrobe />
      <Message />
    </>
  )
}
