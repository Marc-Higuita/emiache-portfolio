import { useEffect, useRef } from 'react'
import type { Img } from '../data/work'
import { useLang } from '../lib/i18n'

type Props = { images: Img[]; index: number | null; onChange: (i: number | null) => void; title: string; video?: string; saved?: boolean; onSave?: () => void }
export function Lightbox({images,index,onChange,title,video,saved,onSave}:Props){
  const dialog=useRef<HTMLDialogElement>(null)
  const start=useRef<number|null>(null)
  const es=useLang()==='es'
  const open=index!==null && !!images[index]
  useEffect(()=>{
    const element=dialog.current
    if(!open || !element)return
    const old=document.body.style.overflow
    element.showModal()
    document.body.style.overflow='hidden'
    return ()=>{element.close();document.body.style.overflow=old}
  },[open])
  if(!open || index===null)return null
  const turn=(delta:number)=>onChange((index+delta+images.length)%images.length)
  return <dialog className="art-viewer" ref={dialog} aria-label={title} onCancel={e=>{e.preventDefault();onChange(null)}} onKeyDown={e=>{
    if(e.key==='ArrowLeft')turn(-1)
    if(e.key==='ArrowRight')turn(1)
  }}>
    <header><span>{title}</span><button autoFocus onClick={()=>onChange(null)} aria-label={es?'Cerrar':'Close'}>×</button></header>
    <div className="viewer-frame" onTouchStart={e=>{start.current=e.touches[0].clientX}} onTouchEnd={e=>{
      if(start.current!==null){const dx=e.changedTouches[0].clientX-start.current;if(Math.abs(dx)>60)turn(dx<0?1:-1)}
      start.current=null
    }}>{video ? <video key={video} src={video} poster={images[index].src} controls playsInline autoPlay/> : <img src={images[index].src} alt={title+' · '+(index+1)}/>}</div>
    <footer>{onSave&&<button aria-label={es?'Guardar obra':'Save work'} aria-pressed={saved} onClick={onSave}>{saved?'♥':'♡'}</button>}<button disabled={images.length<2} onClick={()=>turn(-1)} aria-label={es?'Anterior':'Previous'}>←</button><output>{index+1} / {images.length}</output><button disabled={images.length<2} onClick={()=>turn(1)} aria-label={es?'Siguiente':'Next'}>→</button></footer>
  </dialog>
}
