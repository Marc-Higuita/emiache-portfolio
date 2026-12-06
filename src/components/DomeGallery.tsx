import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { WORK } from '../data/work'
import { useLang } from '../lib/i18n'
import { useReducedMotion } from '../lib/prefs'
import { Lightbox } from './Lightbox'
import './DomeGallery.css'

const entries = WORK.flatMap(work => {
  const stills = work.images.map((image, i) => ({...image, title: work.title, order:i, video:''}))
  if (work.video) stills.unshift({src:work.video.poster, thumb:work.video.poster, title:work.title,
    video:work.video.preview, w:1280, h:Math.round(1280/work.video.ratio), order:0})
  return stills
}).sort((a,b)=>a.order-b.order)
const rows=5
const columns=Math.ceil(entries.length/rows)
const step=360/columns

export function DomeGallery(){
  const es=useLang()==='es', reduced=useReducedMotion()
  const stage=useRef<HTMLDivElement>(null)
  const globe=useRef<HTMLDivElement>(null)
  const angle=useRef({yaw:0,pitch:0})
  const drag=useRef<{id:number;x:number;y:number;yaw:number;pitch:number;last:number;time:number;speed:number;moved:boolean}|null>(null)
  const frame=useRef(0), suppressClick=useRef(false)
  const [active,open]=useState<number|null>(null)
  const [saved,save]=useState<string[]>(()=>{try{const data=JSON.parse(localStorage.getItem('emiache-saved')||'[]');return Array.isArray(data)?data:[]}catch{return []}})
  const paint=(yaw:number,pitch:number)=>{
    angle.current={yaw:yaw%360,pitch:Math.max(-2.6*step,Math.min(2.6*step,pitch))}
    if(globe.current)globe.current.style.transform='translateZ(calc(-1 * var(--radius))) rotateX('+angle.current.pitch+'deg) rotateY('+angle.current.yaw+'deg)'
  }
  useEffect(()=>{
    const el=stage.current!
    const observer=new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect
      el.style.setProperty('--radius',Math.round(Math.max(340, Math.min(width*.78,height*1.5)))+'px')
    })
    observer.observe(el)
    return ()=>{observer.disconnect();cancelAnimationFrame(frame.current)}
  },[])
  const finish=(cancelled:boolean)=>{
    const d=drag.current
    drag.current=null
    if(!d)return
    suppressClick.current=d.moved
    if(!d.moved || reduced || cancelled || performance.now()-d.time>100)return
    let speed=d.speed, last=performance.now()
    const glide=(now:number)=>{
      const dt=Math.min(40,now-last);last=now
      speed*=Math.exp(-dt/165)
      paint(angle.current.yaw+speed*dt,angle.current.pitch)
      if(Math.abs(speed)>.002)frame.current=requestAnimationFrame(glide)
    }
    frame.current=requestAnimationFrame(glide)
  }
  const turn=(direction:number)=>{cancelAnimationFrame(frame.current);paint(angle.current.yaw+direction*step,angle.current.pitch)}
  return <section id="gallery" className="archive-window" aria-label={es?'Archivo de obras':'Work archive'}>
    <header className="archive-chrome"><img src="/kit/pixel-web.png" alt=""/><h2>Emiache.net</h2><span className="archive-address">emiache.net / {es?'archivo':'archive'}</span></header>
    <div ref={stage} className="dome-stage" style={{'--tile-frac':2*Math.tan(Math.PI/columns)} as CSSProperties}
      tabIndex={0} role="group" aria-label={es?'Girar con las flechas. Intro para abrir una obra.':'Use arrow keys to rotate. Enter to open an artwork.'}
      onKeyDown={e=>{
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.key))return
        e.preventDefault()
        cancelAnimationFrame(frame.current)
        if(e.key==='Enter'){
          const col=((Math.round(-angle.current.yaw/step)%columns)+columns)%columns
          const row=Math.max(0,Math.min(rows-1,Math.round(-angle.current.pitch/step+2-(col%2)*.35)))
          open((col*rows+row)%entries.length)
        } else if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn(e.key==='ArrowLeft'?1:-1)
        else paint(angle.current.yaw,angle.current.pitch+(e.key==='ArrowUp'?1:-1)*step)
      }}
      onPointerDown={e=>{
        if(!e.isPrimary || e.button!==0)return
        cancelAnimationFrame(frame.current);suppressClick.current=false
        drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:angle.current.yaw,pitch:angle.current.pitch,last:e.clientX,time:performance.now(),speed:0,moved:false}
      }}
      onPointerMove={e=>{
        const d=drag.current
        if(!d||d.id!==e.pointerId)return
        const dx=e.clientX-d.x,dy=e.clientY-d.y
        if(!d.moved && Math.hypot(dx,dy)<6)return
        if(!d.moved)e.currentTarget.setPointerCapture(e.pointerId)
        d.moved=true
        const now=performance.now()
        d.speed=Math.max(-.6,Math.min(.6,(e.clientX-d.last)*.15/Math.max(1,now-d.time)))
        d.last=e.clientX;d.time=now
        paint(d.yaw+dx*.15,d.pitch-dy*.11)
      }}
      onPointerLeave={()=>{if(!drag.current?.moved)finish(true)}}
      onPointerUp={()=>finish(false)} onPointerCancel={()=>finish(true)}>
      <div ref={globe} className="dome-globe">{Array.from({length:columns*rows},(_,slot)=>{
        const index=slot%entries.length, entry=entries[index], col=Math.floor(slot/rows)
        return <button key={slot} type="button" tabIndex={-1} className="dome-tile" aria-label={entry.title}
          style={{transform:'translate(-50%,-50%) rotateY('+col*step+'deg) rotateX('+((slot%rows-2+(col%2)*.35)*step)+'deg) translateZ(var(--radius))'}}
          onClick={()=>{if(!suppressClick.current){cancelAnimationFrame(frame.current);open(index)}}}>
          <img src={entry.thumb} alt="" draggable={false} loading="lazy"/>{entry.video&&<span aria-hidden="true">▶</span>}
        </button>
      })}</div>
    </div>
    <footer className="archive-status"><span>{es?'Arrastra para girar · Toca para abrir':'Drag to rotate · Tap to open'}</span>
      <div>{[-1,1].map(d=><button key={d} aria-label={d<0?(es?'Girar a la izquierda':'Rotate left'):(es?'Girar a la derecha':'Rotate right')} onClick={()=>turn(-d)}>{d<0?'←':'→'}</button>)}</div>
    </footer>
    {active!==null&&<Lightbox title={entries[active].title} images={entries} index={active} onChange={open} video={entries[active].video}
      saved={saved.includes(entries[active].src)} onSave={()=>{
        const src=entries[active].src
        const next=saved.includes(src)?saved.filter(s=>s!==src):[...saved,src]
        save(next);localStorage.setItem('emiache-saved',JSON.stringify(next))
      }}/>}
  </section>
}
