import { useEffect, useRef } from 'react'

function DesktopPrint({type,label}:{type:'weave'|'wave';label:string}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current!
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    const w=canvas.width,h=canvas.height
    ctx.fillStyle=type==='weave'?'#e9eead':'#e7d9f2'
    ctx.fillRect(0,0,w,h)
    if(type==='weave'){
      for(let i=0;i<72;i++){
        const t=i/71, y=t*h
        ctx.beginPath()
        ctx.moveTo(0,y)
        ctx.bezierCurveTo(w*.38,h*1.25-y,w*.6,-h*.42+y,w,h-y)
        ctx.lineWidth=2.7
        ctx.strokeStyle=i%6<3?'#203c34':'#507d49'
        ctx.stroke()
      }
    }else{
      ctx.translate(w/2,h/2)
      ctx.rotate(-.21)
      for(let i=0;i<36;i++){
        ctx.beginPath()
        for(let n=0;n<=240;n++){
          const a=n*Math.PI/120
          const r=(12+i*2.1)*(1+.19*Math.cos(3*a+i*.055))
          const x=Math.cos(a)*r*1.47,y=Math.sin(a)*r*.79
          if(!n)ctx.moveTo(x,y);else ctx.lineTo(x,y)
        }
        ctx.closePath()
        ctx.strokeStyle=i%5===0?'#cf6597':'#423069'
        ctx.lineWidth=1.75
        ctx.stroke()
      }
    }
  },[type])
  return <figure className={'desktop-print print-'+type}><figcaption>{label}</figcaption><canvas ref={ref} width={360} height={190} aria-hidden="true"/></figure>
}

export function PlayerDesk({es}:{es:boolean}){
  return <div className="player-desk">
    <div className="desk-ground" aria-hidden="true"/><div className="stage-rim" aria-hidden="true"/>
    <div className="player-id"><span className="net-tag"><img src="/brand/symbol.svg" alt=""/>emiache.net</span>
      <h1>Marco<br/><em>Emilio</em><span> Higuita</span></h1>
    </div>
    <DesktopPrint type="weave" label={es?'Trama':'Weave'}/>
    <DesktopPrint type="wave" label={es?'Órbita':'Orbit'}/>
  </div>
}
