import OrbitImages from './OrbitImages'
import { Link,useNavigate,useParams } from 'react-router-dom'
import { Toolshelf } from './Toolshelf'
import NotFound from '../pages/NotFound'
import { lazy, useEffect, useRef, useState } from 'react'
import { useScroll } from 'framer-motion'
import { DomeGallery } from './DomeGallery'
import { useLang, useHref } from '../lib/i18n'
import { SceneSlot } from './SceneSlot'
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
            ? 'Diseñamos Comuni con estudiantes de décimo y once en mente. Una misma idea se puede actuar, escribir o dibujar. El dado elige por dónde empezar.'
            : 'Designed for tenth and eleventh graders at Jesús Amigo school in Medellín, Comuni lets students with different learning needs explore communication together. A die assigns the task and illustrated cards turn concepts into scenes, drawings and stories.'}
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
          <h2>{es?'Perchero':'Clothing rack'}</h2>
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
              alt="Camiseta"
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
function WebProjects({site}:{site:number}) {
 const es=useLang()==='es'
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
        <a href={sites[site][1]} target="_blank" rel="noreferrer">
          {es ? 'Abrir web' : 'Open site'} ↗
        </a>
      </div>
    </article>
  )
}
const orbitProjects = [
  {slug:'comuni', alt:'Comuni', src:'/comuni/guides/leo.webp'},
  {slug:'abraxas', alt:'Museo Abraxas', src:'/kit/pixel-terminal.png'},
  {slug:'barro-ancestral', alt:'Barro Ancestral', src:'/barro/unity-media.webp'},
  {slug:'pelotonsync', alt:'PelotonSync', src:'/stickers/bici.webp'},
]
function BottleSpread(){
 const track=useRef<HTMLDivElement>(null)
 const es=useLang()==='es'
 const {scrollYProgress}=useScroll({target:track,offset:['start end','end start']})
 return <div className="bottle-spread" ref={track}>
   <div className="bottle-print" aria-hidden="true"/>
   <div className="bottle-caption"><span className="micro">{es?'Diseño de etiqueta':'Label design'}</span><h3>3<br/>Cordilleras</h3></div>
   <div className="bottle-glass"><SceneSlot><Bottle progress={scrollYProgress}/></SceneSlot></div>
 </div>
}
function BottlePage(){
 const ref=useRef<HTMLDivElement>(null)
 const {scrollYProgress}=useScroll({target:ref})
 const es=useLang()==='es'
 return <div ref={ref} className="bottle-case"><div><h1>3 Cordilleras</h1><p>{es?'Una etiqueta cambia de composición a cada giro. Arrastra la botella para recorrer su ilustración.':'Drag the bottle to follow the illustration around the label.'}</p><SceneSlot><Bottle progress={scrollYProgress}/></SceneSlot></div></div>
}
export function Project(){
 const {slug}=useParams(),href=useHref(),es=useLang()==='es'
 const views:Record<string,React.ReactNode>={comuni:<Comuni/>,abraxas:<WebProjects site={0}/>,pelotonsync:<WebProjects site={1}/>,'barro-ancestral':<Barro/>,'tres-cordilleras':<BottlePage/>,'nexos-fc':<Wardrobe/>}
 if(!slug||!views[slug])return <NotFound/>
 return <div className="case-view"><Link className="back-profile" to={href('/')+'#projects'}>← @emiache / {es?'proyectos':'projects'}</Link>{views[slug]}</div>
}
export function Gallery(){
 const navigate=useNavigate()
 const es=useLang()==='es',href=useHref()
 return <div className="os-feed"><Toolshelf/>
 <div id="marcas"/><DomeGallery/><BottleSpread/>
 <section id="projects" className="project-orbit" aria-labelledby="project-orbit-title">
   <OrbitImages images={orbitProjects} radiusX={340} radiusY={140} rotation={-8}
     itemSize={172} duration={38} depth={0.35} hoverSpeed={0} intro={false}
     showPath pathColor="currentColor" clickToFront={false}
     centerContent={<h2 id="project-orbit-title">{es?'Proyectos':'Projects'}</h2>}
     onItemClick={index=>navigate(href('/play/'+orbitProjects[index].slug))}/>
 </section><Wardrobe/></div>
}
