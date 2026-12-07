import { useEffect, useMemo, useRef, useState } from 'react'
import { lazyPage } from '../../lib/lazyPage'
import { AnimatePresence, motion } from 'framer-motion'
import { useT, type L } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { SceneSlot } from '../../components/SceneSlot'
import type { PlaygroundApi, StickerDef, Stuck, Tool } from '../../three/BottlePlayground'
import { Glyph, type GlyphName } from '../Glyph'
import { icon, Window } from '../Window'
import { SectionHead, useNear } from './shared'

const BottlePlayground = lazyPage(() => import('../../three/BottlePlayground'))

type Def = StickerDef & { name: string; group: string }
const s = (group: string, id: string, src: string, name: string): Def => ({ group, id, src, name, aspect: 1 })
const cut = (folder: string, n: string, name: string, group: string) => s(group, `${folder}-${n}`, `/stickers/cut-${folder}-${n}.webp`, name)

/** Every sticker, character and cut-out the user sent. */
const ALL: Def[] = [
  s('stickers', 'monster', '/stickers/monster.webp', 'Digital Monster'),
  s('stickers', 'face', '/stickers/face.webp', 'Higuita Monster'),
  s('stickers', 'badge', '/stickers/badge.webp', 'Badge'),
  s('stickers', 'trio', '/stickers/trio.webp', 'Trio'),
  s('stickers', 'bici', '/stickers/bici.webp', 'Bici'),
  s('stickers', 'rider', '/stickers/rider.webp', 'Rider'),
  s('stickers', 'runner', '/stickers/runner.webp', 'Runner'),
  s('stickers', 'jaguar', '/stickers/jaguar.webp', 'Jaguar'),
  s('stickers', 'lion', '/stickers/lion.webp', 'Lion'),
  s('stickers', 'leo', '/stickers/leo.webp', 'Leo'),
  s('stickers', 'dogs', '/stickers/dogs.webp', 'Dogs'),
  s('stickers', 'snoopy', '/stickers/snoopy.webp', 'Snoopy'),
  cut('characters', 'detective', 'Detective', 'chars'),
  cut('characters', 'dreamer', 'Dreamer', 'chars'),
  cut('characters', 'empanada', 'Empanada', 'chars'),
  cut('characters', 'ice-hero', 'Ice hero', 'chars'),
  cut('characters', 'lardi', 'Lardi', 'chars'),
  cut('characters', 'rap', 'Rap', 'chars'),
  cut('characters', 'scientist', 'Scientist', 'chars'),
  cut('leo-rutas', 'character', 'Leo Rutas', 'chars'),
  cut('leo-rutas', 'bike-sticker', 'Leo Rutas bike', 'chars'),
  cut('leo-rutas', 'runner-sticker', 'Leo Rutas runner', 'chars'),
  cut('nexi', 'profile', 'Nexi', 'nexi'),
  cut('nexi', 'leaning', 'Nexi chill', 'nexi'),
  cut('nexi', 'desk', 'Nexi desk', 'nexi'),
  cut('nexi', 'newspaper', 'Nexi news', 'nexi'),
  cut('nexi', 'footballer', 'Nexi FC', 'nexi'),
  cut('nexi', 'nexi-hearts', 'Nexi hearts', 'nexi'),
  cut('nexi', 'valentine', 'Nexi valentine', 'nexi'),
  cut('uwh', 'jaguar-1', 'Jaguar hockey', 'nexi'),
  cut('uwh', 'jaguar-2', 'Jaguar vueltiao', 'nexi'),
  cut('uwh', 'jaguar-3', 'Jaguar flag', 'nexi'),
  cut('uwh', 'jaguar-4', 'Jaguar swim', 'nexi'),
  cut('uwh', 'jaguar-5', 'Jaguar snorkel', 'nexi'),
  ...['pegaso', 'big-apple', 'ala', 'by-lau', 'firma', 'llave', 'sello', 'torre', 'trebol'].map((n) => s('lau', 'lau-' + n, `/stickers/lau-${n}.svg`, 'By Lau Duque · ' + n.replace('-', ' '))),
]
const GROUPS: { id: string; name: L }[] = [
  { id: 'stickers', name: { en: 'Stickers', es: 'Stickers' } },
  { id: 'chars', name: { en: 'Characters', es: 'Personajes' } },
  { id: 'nexi', name: { en: 'Mascots', es: 'Mascotas' } },
  { id: 'lau', name: { en: 'Lau Duque', es: 'Lau Duque' } },
]
const PHRASES: L[] = [
  { en: 'Your bottle. Your rules.', es: 'Tu botella. Tus reglas.' },
  { en: 'Stick something cool.', es: 'Pega algo cool.' },
  { en: 'Drag. Drop. Stick. Repeat.', es: 'Arrastra. Suelta. Pega. Repite.' },
  { en: "You've unlocked creative freedom.", es: 'Desbloqueaste la libertad creativa.' },
  { en: 'Ctrl + Z is your best friend.', es: 'Ctrl + Z es tu mejor amigo.' },
  { en: 'Make a mess. Make it yours.', es: 'Haz un desastre. Hazlo tuyo.' },
  { en: 'This bottle is your canvas.', es: 'Esta botella es tu lienzo.' },
]
const MAX_STUCK = 30

function useAspects(list: Def[]) {
  const [defs, setDefs] = useState(list)
  useEffect(() => {
    let live = true
    Promise.all(
      list.map(
        (d) =>
          new Promise<Def>((ok) => {
            const im = new Image()
            im.onload = () => ok({ ...d, aspect: im.naturalWidth / im.naturalHeight || 1 })
            im.onerror = () => ok(d)
            im.src = d.src
          }),
      ),
    ).then((d) => live && setDefs(d))
    return () => {
      live = false
    }
  }, [list])
  return defs
}

const TOOLS: { id: Tool; glyph: GlyphName; name: L }[] = [
  { id: 'stick', glyph: 'stamp', name: { en: 'Stick', es: 'Pegar' } },
  { id: 'move', glyph: 'move', name: { en: 'Move', es: 'Mover' } },
  { id: 'rotate', glyph: 'rotate', name: { en: 'Rotate', es: 'Rotar' } },
  { id: 'erase', glyph: 'trash', name: { en: 'Peel off', es: 'Despegar' } },
]

type Burst = { id: number; x: number; y: number }

export function Stickers() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const defs = useAspects(ALL)
  const [group, setGroup] = useState('stickers')
  const [stuck, setStuck] = useState<Stuck[]>([])
  const history = useRef<Stuck[][]>([])
  const [sel, setSel] = useState<string | null>(null)
  const [tool, setTool] = useState<Tool | null>(null)
  const [msg, setMsg] = useState<L | string>(PHRASES[2])
  const [ghost, setGhost] = useState<{ id: string; x: number; y: number; hit: boolean } | null>(null)
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null)
  const [bursts, setBursts] = useState<Burst[]>([])
  const api = useRef<PlaygroundApi>(null)
  const nKey = useRef(1)
  const slot = useRef(0)
  const phrase = useRef(0)
  const wrap = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const near = useNear(wrap)
  const inView = useNear(wrap, '-10% 0px')
  const byId = useMemo(() => Object.fromEntries(defs.map((d) => [d.id, d])), [defs])

  const commit = (next: Stuck[]) => {
    history.current = [...history.current.slice(-40), stuck]
    setStuck(next)
  }
  const burst = (x: number, y: number) => {
    if (reduced) return
    const id = Date.now() + Math.random()
    setBursts((b) => [...b, { id, x, y }])
    setTimeout(() => setBursts((b) => b.filter((q) => q.id !== id)), 700)
  }
  const lastPointer = useRef({ x: 0, y: 0 })
  const stick = (st: Omit<Stuck, 'key'>) => {
    commit([...stuck, { ...st, key: nKey.current++ }].slice(-MAX_STUCK))
    sfx('slap')
    phrase.current = (phrase.current + 1) % PHRASES.length
    setMsg(PHRASES[phrase.current])
    burst(lastPointer.current.x, lastPointer.current.y)
    // one sticker per pick: the sticker leaves the cursor once it is on the bottle
    setTool((tl) => (tl === 'stick' ? null : tl))
    setSel(null)
    setCursor(null)
  }
  const edit = (key: number, patch: Partial<Stuck>, done: boolean) => {
    if (!done) {
      setStuck((l) => l.map((x) => (x.key === key ? { ...x, ...patch } : x)))
      return
    }
    if (Object.keys(patch).length) {
      commit(stuck.map((x) => (x.key === key ? { ...x, ...patch } : x)))
      sfx('select')
    } else {
      history.current = [...history.current.slice(-40), stuck]
    }
  }
  const peel = (key: number) => {
    commit(stuck.filter((x) => x.key !== key))
    sfx('peel')
  }
  const undo = () => {
    const prev = history.current.pop()
    if (!prev) return
    setStuck(prev)
    sfx('peel')
    setMsg(PHRASES[4])
  }
  const clear = () => {
    if (!stuck.length) return
    commit([])
    sfx('close')
    setMsg(PHRASES[6])
  }
  const pickSticker = (id: string) => {
    setSel(id)
    setTool('stick')
    sfx('select')
  }

  // leaving the section (or scrolling) drops the tool, so nothing follows the pointer across the site
  useEffect(() => {
    if (!inView) {
      setTool(null)
      setSel(null)
      setCursor(null)
    }
  }, [inView])
  useEffect(() => {
    const off = () => setCursor(null)
    addEventListener('scroll', off, { passive: true })
    return () => removeEventListener('scroll', off)
  }, [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && wrap.current?.contains(document.activeElement)) {
        e.preventDefault()
        undo()
      }
      if (e.key === 'Escape') {
        setTool(null)
        setSel(null)
      }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })

  const startDrag = (e: React.PointerEvent, id: string) => {
    const mouse = e.pointerType === 'mouse'
    // on touch the sticker floats above the finger so you can see where it lands
    const lift = mouse ? 0 : 56
    e.preventDefault()
    ;(e.currentTarget as Element).releasePointerCapture?.(e.pointerId)
    let dragging = false
    const move = (ev: PointerEvent) => {
      if (!dragging && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 8) return
      dragging = true
      ev.preventDefault()
      const y = ev.clientY - lift
      const hit = api.current?.preview(ev.clientX, y, id) ?? false
      setGhost({ id, x: ev.clientX, y, hit })
    }
    const up = (ev: PointerEvent) => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
      setGhost(null)
      api.current?.preview(0, 0, null)
      if (!dragging) {
        if (mouse) {
          pickSticker(id)
          setMsg(t({ en: 'Now click the bottle.', es: 'Ahora haz clic en la botella.' }))
        } else {
          // a plain tap sticks it on the side facing you
          pickSticker(id)
          api.current?.stickPreset(id, slot.current++)
          setMsg(t({ en: 'Stuck! Or drag a sticker onto the bottle.', es: '¡Pegado! También puedes arrastrar un sticker a la botella.' }))
        }
        return
      }
      const y = ev.clientY - lift
      lastPointer.current = { x: ev.clientX, y }
      if (ev.type === 'pointercancel' || !api.current?.dropAt(ev.clientX, y, id)) {
        setMsg(t({ en: 'Missed the bottle. Try again.', es: 'No cayó en la botella. Intenta de nuevo.' }))
        sfx('error')
      } else if (!mouse) setMsg(t({ en: 'Stuck! Swipe the bottle to spin it.', es: '¡Pegado! Desliza la botella para girarla.' }))
    }
    addEventListener('pointermove', move, { passive: false })
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
  }

  const def = sel ? byId[sel] : null
  const toolDef = TOOLS.find((x) => x.id === tool)
  // stick once its bottom reaches the viewport, so the next section slides over the bottle
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const set = () => el.style.setProperty('--stick', Math.min(0, innerHeight - el.offsetHeight) + 'px')
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    addEventListener('resize', set)
    return () => {
      ro.disconnect()
      removeEventListener('resize', set)
    }
  }, [])
  return (
    <section id="stickers" ref={wrap} className="net-sec paint">
      <div className="paint-dots" aria-hidden="true" />
      <SectionHead n="04" kicker={{ en: 'EMIACHE PAINT · STICKER STUDIO', es: 'EMIACHE PAINT · ESTUDIO DE STICKERS' }} title={{ en: 'Sticker Playground', es: 'Zona de stickers' }} className="paint-head">
        <p className="sec-body">{t(PHRASES[0])}</p>
      </SectionHead>

      <div
        ref={stage}
        className={'paint-stage' + (tool ? ' tool-on' : '')}
        onPointerMove={(e) => {
          lastPointer.current = { x: e.clientX, y: e.clientY }
          if (tool && e.pointerType === 'mouse') setCursor({ x: e.clientX, y: e.clientY })
        }}
        onPointerDown={(e) => (lastPointer.current = { x: e.clientX, y: e.clientY })}
        onPointerLeave={() => setCursor(null)}
      >
        <SceneSlot fallback={<img className="paint-poster" src="/models/beer-uv.webp" alt="" />}>
          <BottlePlayground
            ref={api}
            stickers={defs}
            stuck={stuck}
            onStick={stick}
            onPeel={peel}
            onEdit={edit}
            selected={tool === 'stick' ? sel : null}
            tool={tool ?? 'stick'}
            active={near}
            reduced={reduced}
          />
        </SceneSlot>
        <p className="paint-count px" aria-live="polite">
          {stuck.length}/{MAX_STUCK} · {t(msg)}
        </p>
      </div>

      <Window title="EMIACHE Paint" icon={icon('lapiz')} tone="lime" className="paint-tools" bodyClass="paint-tools-body">
        <div role="toolbar" aria-label={t({ en: 'Sticker tools', es: 'Herramientas' })} className="paint-toolgrid">
          {TOOLS.map((x) => (
            <button
              key={x.id}
              type="button"
              className={'key paint-tool' + (tool === x.id ? ' on' : '')}
              aria-pressed={tool === x.id}
              onClick={() => {
                setTool(tool === x.id ? null : x.id)
                sfx('select')
              }}
            >
              <Glyph name={x.glyph} size={16} />
              <span>{t(x.name)}</span>
            </button>
          ))}
        </div>
        <div className="paint-row">
          <button type="button" className="key" disabled={!history.current.length} onClick={undo}>
            <Glyph name="undo" size={11} /> {t({ en: 'Undo', es: 'Deshacer' })}
          </button>
          <button type="button" className="key" disabled={!stuck.length} onClick={clear}>
            <Glyph name="close" size={10} /> {t({ en: 'Clear', es: 'Limpiar' })}
          </button>
        </div>
        <div className="paint-row">
          <button type="button" className="key" onClick={() => api.current?.rotate(-0.8)} aria-label={t({ en: 'Turn bottle left', es: 'Girar botella a la izquierda' })}>
            <Glyph name="left" size={11} />
          </button>
          <span className="px">{t({ en: 'turn', es: 'girar' })}</span>
          <button type="button" className="key" onClick={() => api.current?.rotate(0.8)} aria-label={t({ en: 'Turn bottle right', es: 'Girar botella a la derecha' })}>
            <Glyph name="right" size={11} />
          </button>
        </div>
        <p className="px dim paint-help">
          {tool === 'move'
            ? t({ en: 'Drag a sticker across the bottle.', es: 'Arrastra un sticker sobre la botella.' })
            : tool === 'rotate'
              ? t({ en: 'Click a sticker to rotate it.', es: 'Haz clic en un sticker para rotarlo.' })
              : tool === 'erase'
                ? t({ en: 'Click a sticker to peel it off.', es: 'Haz clic en un sticker para despegarlo.' })
                : t({ en: 'Drag stickers onto the bottle, or pick one and click the bottle. Esc drops the tool.', es: 'Arrastra stickers a la botella, o elige uno y haz clic en ella. Esc suelta la herramienta.' })}
        </p>
      </Window>

      <Window title={t({ en: 'Sticker Studio', es: 'Estudio de stickers' })} icon={icon('carpeta')} className="paint-tray" bodyClass="paint-tray-body" status={[`${defs.length} stickers`, t({ en: 'Designed by EMIACHE', es: 'Diseñado por EMIACHE' })]}>
        <div className="paint-tabs" role="tablist">
          {GROUPS.map((g) => (
            <button key={g.id} type="button" role="tab" aria-selected={group === g.id} className={'paint-tab px' + (group === g.id ? ' on' : '')} onClick={() => setGroup(g.id)}>
              {t(g.name)}
            </button>
          ))}
        </div>
        <div className="paint-list" role="listbox" aria-label="Stickers">
          {defs
            .filter((d) => d.group === group)
            .map((d, i) => (
              <button
                key={d.id}
                type="button"
                role="option"
                aria-selected={sel === d.id}
                className={'paint-item' + (sel === d.id ? ' on' : '')}
                style={{ ['--i' as string]: i }}
                onPointerDown={(e) => startDrag(e, d.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSel(d.id)
                    const r = stage.current?.getBoundingClientRect()
                    if (r) lastPointer.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 }
                    api.current?.stickPreset(d.id, slot.current++)
                  }
                }}
                title={d.name}
              >
                <img src={d.src} alt={d.name} draggable={false} loading="lazy" />
              </button>
            ))}
        </div>
        {def && (
          <p className="px paint-sel">
            <img src={def.src} alt="" /> {def.name}
          </p>
        )}
      </Window>

      {ghost && <img className={'paint-ghost' + (ghost.hit ? ' hit' : '')} src={byId[ghost.id].src} alt="" style={{ left: ghost.x, top: ghost.y }} />}
      {tool && cursor && !ghost && (
        <div className="paint-cursor" style={{ left: cursor.x, top: cursor.y }} aria-hidden="true">
          {tool === 'stick' && def ? <img src={def.src} alt="" /> : toolDef && <Glyph name={toolDef.glyph} size={22} />}
        </div>
      )}
      <AnimatePresence>
        {bursts.map((b) => (
          <motion.div key={b.id} className="paint-burst" style={{ left: b.x, top: b.y }} aria-hidden="true">
            {Array.from({ length: 8 }, (_, k) => (
              <motion.span
                key={k}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ x: Math.cos((k / 8) * Math.PI * 2) * 54, y: Math.sin((k / 8) * Math.PI * 2) * 54, opacity: 0, scale: 0.4 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              >
                <Glyph name={k % 2 ? 'spark' : 'star'} size={14} />
              </motion.span>
            ))}
          </motion.div>
        ))}
      </AnimatePresence>
    </section>
  )
}
