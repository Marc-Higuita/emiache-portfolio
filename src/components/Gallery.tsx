import { lazy, useEffect, useRef, useState } from 'react'
import { useScroll } from 'framer-motion'
import { WORK, cover, type WorkProject } from '../data/work'
import { useLang, useT } from '../lib/i18n'
import { Lightbox } from './Lightbox'
import { SceneSlot } from './SceneSlot'
import { Sticker } from './Sticker'
import type { Cat } from '../three/CardTable'
import type { Face } from '../three/Dice'

const Bottle = lazy(() => import('../three/BottleStage'))
const Table = lazy(() => import('../three/CardTable'))
const Rack = lazy(() =>
  import('../three/StudioObjects').then((m) => ({ default: m.Rack })),
)
const Terminal = lazy(() =>
  import('../three/StudioObjects').then((m) => ({ default: m.Terminal })),
)
const stickers: Record<string, string[]> = {
  'lau-duque': [
    'lau-pegaso.svg',
    'lau-big-apple.svg',
    'lau-firma.svg',
    'lau-trebol.svg',
    'lau-ala.svg',
    'lau-llave.svg',
    'lau-sello.svg',
    'lau-by-lau.svg',
    'lau-torre.svg',
  ],
  cycling: [
    'monster.webp',
    'dogs.webp',
    'trio.webp',
    'face.webp',
    'rider.webp',
    'snoopy.webp',
    'badge.webp',
    'lion.webp',
  ],
  uwh: ['jaguar.webp'],
  'leo-rutas': ['bici.webp', 'runner.webp', 'leo.webp'],
}

function WorkPiece({ work }: { work: WorkProject }) {
  const [index, open] = useState<number | null>(null)
  const [expanded, expand] = useState(false)
  const t = useT(),
    es = useLang() === 'es'
  const img = cover(work)
  return (
    <article className="work-piece" id={work.slug}>
      <div className="work-art">
        {work.video ? (
          <video
            controls
            playsInline
            preload="none"
            poster={work.video.poster}
            src={work.video.preview}
          />
        ) : (
          img && (
            <button
              className="cover"
              onClick={() => open(0)}
              aria-label={(es ? 'Ampliar ' : 'Enlarge ') + work.title}
            >
              <img
                src={img.src}
                width={img.w}
                height={img.h}
                loading="lazy"
                alt={work.title}
              />
            </button>
          )
        )}
        {stickers[work.slug] && (
          <div className="sticker-edge">
            {stickers[work.slug].map((file, i) => (
              <Sticker
                loose={i === 0}
                key={file}
                file={file}
                name={file.split('.')[0]}
              />
            ))}
          </div>
        )}
      </div>
      <div className="caption">
        <div>
          <p className="micro">
            {t(work.role)} · {work.year}
          </p>
          <h3>{work.title}</h3>
        </div>
        {work.images.length > 1 && (
          <button
            className="count"
            onClick={() => expand(!expanded)}
            aria-expanded={expanded}
            aria-label={(es ? 'Piezas de ' : 'Pieces from ') + work.title}
          >
            {expanded ? '−' : '+'} {work.images.length}
          </button>
        )}
      </div>
      {expanded && (
        <div className="contact-sheet">
          {work.images.map((img, i) => (
            <button key={img.src} onClick={() => open(i)}>
              <img
                loading="lazy"
                src={img.thumb}
                alt={work.title + ' ' + (i + 1)}
              />
            </button>
          ))}
        </div>
      )}
      {index !== null && (
        <Lightbox
          images={work.images}
          index={index}
          onChange={open}
          title={work.title}
        />
      )}
    </article>
  )
}

function Barro() {
  const es = useLang() === 'es'
  const [play, setPlay] = useState(false),
    [zone, setZone] = useState(0)
  const zones = ['baja', 'media', 'alta']
  const labels = es
    ? ['Vida cotidiana', 'Artesanía y ceremonia', 'Fiesta del maíz']
    : ['Daily life', 'Craft and ceremony', 'Maize festival']
  return (
    <article id="barro-ancestral" className="barro feature">
      <div className="feature-heading">
        <div>
          <p className="micro">Medilab3 × Ossinissa · VR · 2026</p>
          <h2>
            Barro <em>Ancestral</em>
          </h2>
        </div>
        <p>
          {es
            ? 'Diseñé interacciones para recorrer tres zonas de un territorio tairona. En la Sierra Nevada virtual, las manos exploran, modelan y tocan el tambor.'
            : 'I designed interactions across three zones of a virtual Tairona territory. In the Sierra Nevada, your hands explore, shape clay and play the drums.'}
        </p>
      </div>
      <div className="film">
        {play ? (
          <iframe
            title="Barro Ancestral · Tairona"
            src="https://www.youtube-nocookie.com/embed/26S9rTLD-eY?autoplay=1"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button onClick={() => setPlay(true)}>
            <img
              src={'/barro/unity-' + zones[zone] + '.webp'}
              alt={labels[zone]}
            />
            <span>▶ &nbsp; {es ? 'Ver experiencia' : 'Play experience'}</span>
          </button>
        )}
      </div>
      <div className="zone-nav">
        {labels.map((label, i) => (
          <button
            key={i}
            onClick={() => {
              setZone(i)
              setPlay(false)
            }}
            aria-pressed={zone === i && !play}
          >
            <img src={'/barro/icon-' + (i + 1) + '.svg'} alt="" />
            {label}
          </button>
        ))}
        <a href="https://youtu.be/26S9rTLD-eY" target="_blank" rel="noreferrer">
          YouTube ↗
        </a>
      </div>
    </article>
  )
}
const cats: Cat[] = ['actuar', 'dibujar', 'escribir', 'reto']
function Comuni() {
  const es = useLang() === 'es'
  const [roll, setRoll] = useState(0),
    [busy, setBusy] = useState(false),
    [wild, setWild] = useState(false)
  const [card, setCard] = useState<{ cat: Cat; src: string } | null>(null)
  function draw(cat: Cat) {
    const n = 1 + Math.floor(Math.random() * (cat === 'reto' ? 6 : 12))
    setCard({
      cat,
      src: '/comuni/cards/' + cat + '-' + String(n).padStart(2, '0') + '.webp',
    })
    setWild(false)
  }
  function finish(f: Face) {
    setBusy(false)
    if (f === 'comodin') setWild(true)
    else draw(f)
  }
  const [outcome, setOutcome] = useState<{ index: number; at: number }>()
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  function toss() {
    if (busy) return
    const faces: Face[] = [
      'actuar',
      'dibujar',
      'escribir',
      'reto',
      'comodin',
      'comodin',
    ]
    const index = Math.floor(Math.random() * faces.length)
    setOutcome({ index, at: performance.now() })
    setBusy(true)
    setCard(null)
    setWild(false)
    setRoll((v) => v + 1)
    timer.current = setTimeout(() => finish(faces[index]), 1600)
  }
  return (
    <article id="comuni" className="feature table-feature">
      <div className="feature-heading">
        <div>
          <p className="micro">
            {es
              ? 'Juego de mesa · Diseño inclusivo'
              : 'Board game · Inclusive design'}
          </p>
          <h2>Comuni</h2>
        </div>
        <p>
          {es
            ? 'Una mesa para aprender comunicación en equipo. Lanza el dado y descubre qué toca actuar, escribir o dibujar.'
            : 'A table for learning communication together. Roll the die to discover what to act, write or draw.'}
        </p>
      </div>
      <div className="object-stage">
        <SceneSlot
          fallback={
            <img
              className="object-poster"
              src="/comuni/cards/actuar-01.webp"
              alt="Comuni"
            />
          }
        >
          <Table
            rollId={roll}
            glow={card?.cat ?? null}
            onPick={(c) => {
              if (wild) draw(c)
            }}
            onResult={() => {}}
            outcome={outcome}
          />
        </SceneSlot>
        {card && (
          <button
            className="drawn"
            aria-label={es ? 'Guardar carta' : 'Put card away'}
            onClick={() => setCard(null)}
          >
            <img src={card.src} alt={card.cat} />
            <span>{es ? 'Guardar carta' : 'Put card away'} ×</span>
          </button>
        )}
      </div>
      <div className="object-controls">
        <button disabled={busy} onClick={toss}>
          {busy ? '…' : es ? 'Lanzar dado' : 'Roll die'} ↗
        </button>
        {wild &&
          cats.map((c, i) => (
            <button key={c} onClick={() => draw(c)}>
              {es ? c : ['Act', 'Draw', 'Write', 'Challenge'][i]}
            </button>
          ))}
      </div>
    </article>
  )
}
const kits = ['Rosa', 'Lila', 'Tigre', 'DT', 'Ciclismo']
function Wardrobe() {
  const es = useLang() === 'es'
  const [kit, setKit] = useState(kits[0]),
    [turn, setTurn] = useState(0)
  return (
    <article id="nexos-fc" className="feature wardrobe">
      <div className="feature-heading">
        <div>
          <p className="micro">
            {es ? 'Diseño de indumentaria' : 'Apparel design'} · 2025
          </p>
          <h2>Nexos FC</h2>
        </div>
        <p>
          {es
            ? 'Cinco camisetas en una misma percha. Elige un diseño y dale la vuelta.'
            : 'Five jerseys on one rack. Pick a design and turn it around.'}
        </p>
      </div>
      <div className="object-stage">
        <SceneSlot
          fallback={
            <img
              className="object-poster"
              src={
                '/ropa/kits/' +
                ['gk-pink', 'gk-purple', 'retro', 'dt', 'cyc'][
                  kits.indexOf(kit)
                ] +
                '-' +
                (turn % 2 ? 'back' : 'front') +
                '.webp'
              }
              alt="Nexos FC"
            />
          }
        >
          <Rack name={kit} turn={turn} />
        </SceneSlot>
      </div>
      <div className="object-controls">
        {kits.map((k) => (
          <button
            key={k}
            aria-pressed={k === kit}
            onClick={() => {
              setKit(k)
              setTurn(0)
            }}
          >
            {k}
          </button>
        ))}
        <button onClick={() => setTurn((v) => v + 1)}>
          {es ? 'Voltear' : 'Flip'} ↻
        </button>
      </div>
    </article>
  )
}
const sites = [
  ['Museo Abraxas', 'https://abraxas-cop.vercel.app/salas/sala-4'],
  ['PelotonSync', 'https://pelotonsync.vercel.app/'],
]
function WebProjects() {
  const es = useLang() === 'es',
    [site, select] = useState(() =>
      window.location.hash === '#pelotonsync' ? 1 : 0,
    )
  useEffect(() => {
    const sync = () => {
      if (location.hash === '#pelotonsync') select(1)
      if (location.hash === '#terminal') select(0)
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  return (
    <article id="terminal" className="feature terminal">
      <span id="pelotonsync" className="terminal-anchor" />
      <div className="feature-heading">
        <div>
          <p className="micro">UX/UI · Web</p>
          <h2>{sites[site][0]}</h2>
        </div>
        <p>
          {site === 0
            ? es
              ? 'Mi sala del museo digital de Abraxas Aguilar reconstruye su habitación a partir del archivo del equipo.'
              : 'My room in the digital museum of Abraxas Aguilar reconstructs his bedroom from the team’s archive.'
            : es
              ? 'Identidad e interfaz para una plataforma de equipos de ciclismo.'
              : 'Identity and interface for a cycling team platform.'}
        </p>
      </div>
      <div className="object-stage">
        <SceneSlot>
          <Terminal url={sites[site][1]} title={sites[site][0]} />
        </SceneSlot>
      </div>
      <div className="object-controls">
        {sites.map(([title], i) => (
          <button
            key={title}
            aria-pressed={site === i}
            onClick={() => select(i)}
          >
            {title}
          </button>
        ))}
        <a href={sites[site][1]} target="_blank" rel="noreferrer">
          {es ? 'Abrir web' : 'Open site'} ↗
        </a>
      </div>
    </article>
  )
}
function Prints({
  items,
  bottle = false,
}: {
  items: WorkProject[]
  bottle?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  return (
    <div className="print-run" ref={ref}>
      {bottle && (
        <div id="tres-cordilleras" className="bottle-float">
          <div>
            <SceneSlot>
              <Bottle progress={scrollYProgress} />
            </SceneSlot>
            <span className="micro">3 Cordilleras</span>
          </div>
        </div>
      )}
      <div className="print-grid">
        {items.map((w) => (
          <WorkPiece work={w} key={w.slug} />
        ))}
      </div>
    </div>
  )
}
export function Gallery() {
  const es = useLang() === 'es'
  return (
    <section className="gallery" id="gallery">
      <div className="gallery-title">
        <h2>
          {es ? 'Obra' : 'Work'}
          <em>.</em>
        </h2>
        <span className="micro">2023 — 2026</span>
      </div>
      <Barro />
      <Prints items={WORK.slice(0, 4)} bottle />
      <Comuni />
      <Prints items={WORK.slice(4, 9)} />
      <Wardrobe />
      <Prints items={WORK.slice(9, 13)} />
      <WebProjects />
      <Prints items={WORK.slice(13)} />
    </section>
  )
}
