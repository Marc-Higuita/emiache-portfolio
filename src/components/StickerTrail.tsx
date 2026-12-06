import { useEffect, useRef } from 'react'

const stickers=['runner.webp','jaguar.webp','lau-trebol.svg','dogs.webp','lau-llave.svg','bici.webp']

export function StickerTrail({reduced}:{reduced:boolean}){
  const layer=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const surface=layer.current?.closest('section')
    if(!surface || reduced)return
    let lastX=0,lastY=0,lastTime=0,index=0
    const stamp=(e:PointerEvent)=>{
      const now=performance.now()
      if(e.pointerType==='touch' && e.type==='pointermove')return
      if(e.type==='pointermove' && (now-lastTime<85 || Math.hypot(e.clientX-lastX,e.clientY-lastY)<75))return
      const root=layer.current!
      const rect=root.getBoundingClientRect()
      const img=root.children[index % stickers.length] as HTMLImageElement
      img.getAnimations().forEach(a=>a.cancel())
      img.style.left=(e.clientX-rect.left)+'px';img.style.top=(e.clientY-rect.top)+'px'
      const turn=(index%5-2)*13
      img.animate([
        {opacity:0,transform:'translate(-50%,-30%) scale(.4)'},
        {opacity:1,offset:.2,transform:'translate(-50%,-65%) rotate('+turn+'deg) scale(1)'},
        {opacity:0,transform:'translate(-50%,24%) rotate('+(turn+16)+'deg) scale(.68)'}
      ],{duration:760,easing:'ease-out'})
      lastX=e.clientX;lastY=e.clientY;lastTime=now;index++
    }
    surface.addEventListener('pointermove',stamp);surface.addEventListener('pointerdown',stamp)
    return ()=>{surface.removeEventListener('pointermove',stamp);surface.removeEventListener('pointerdown',stamp)}
  },[reduced])
  return <div aria-hidden="true" className="sticker-wake" ref={layer}>{stickers.map(s=><img key={s} src={'/stickers/'+s} alt=""/>)}</div>
}
