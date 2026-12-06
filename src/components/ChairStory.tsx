import { motion, useTransform, type MotionValue } from 'framer-motion'
import { useId } from 'react'
import './ChairStory.css'

const scenes = [
  {kind:'hello', paper:'#283ac5', ink:'#fcf9ed', accent:'#c9fa75', es:['¡Hey!', 'Soy Marco Emilio Higuita, también conocido en internet como', 'EMIACHE.'], en:['Hey!', 'I’m Marco Emilio Higuita, also known online as', 'EMIACHE.']},
  {kind:'measure', paper:'#ff6657', ink:'#201333', accent:'#fff1ba', es:['5 ft de altura,','10 ft de creatividad.'], en:['5 ft tall,','10 ft of creativity.']},
  {kind:'curious', paper:'#d7c7ff', ink:'#32253a', accent:'#4928ae', es:['Soy diseñador interactivo, artista digital','y un curioso por naturaleza','que disfruta mezclando arte, diseño y tecnología.'], en:['I’m an interaction designer, a digital artist','and curious by nature.','I like mixing art, design and technology.']},
  {kind:'practice', paper:'#f3e7cd', ink:'#233a34', accent:'#80324d', es:['Mi trabajo va desde la creación de','identidades visuales, ilustraciones y piezas gráficas','hasta la dirección de arte, la animación, la programación creativa y el desarrollo de experiencias interactivas e inmersivas.'], en:['My work spans','visual identities, illustrations and graphic pieces','as well as art direction, animation, creative coding and the development of interactive and immersive experiences.']},
  {kind:'fashion', paper:'#732544', ink:'#ffd3e8', accent:'#ffce6c', es:['Incluso puedo ser','estilista','de vez en cuando, porque la moda también es una de mis grandes pasiones.'], en:['Sometimes I’m a','stylist,','too. Fashion is another one of my great loves.']},
  {kind:'experiment', paper:'#c9e57c', ink:'#283622', accent:'#59428a', es:['Me gusta experimentar,','descubrir nuevas formas de crear','y hacer cosas que no solo se vean bien, sino que también provoquen algo.'], en:['I like experimenting,','finding new ways to create','and making things that look good and make you feel something.']},
  {kind:'formats', paper:'#e3cef3', ink:'#39245d', accent:'#75353f', es:['Mi creatividad tiene','muchos formatos','y, por suerte, ninguno es definitivo.'], en:['My creativity takes','many forms','and luckily, none of them is final.']},
  {kind:'final', paper:'#202352', ink:'#fff7e6', accent:'#f6a8d2', es:['ONE HUMAN.','MANY CREATIVE','PERSONALITIES.'], en:['ONE HUMAN.','MANY CREATIVE','PERSONALITIES.']},
]
const start=.035
export function ChairStory({progress,es,reduced}:{progress:MotionValue<number>;es:boolean;reduced:boolean}){
  const id=useId()
  // Each spread holds still before yielding to the next one.
  const position=useTransform(progress,value=>{
    const t=Math.max(0,Math.min(scenes.length-1,(value-start)/(1-start)*(scenes.length-.45)))
    const index=Math.floor(t), phase=t-index
    const mix=Math.min(1,Math.max(0,(phase-.43)/.57))
    return index+(reduced?Number(mix>.5):mix*mix*(3-2*mix))
  })
  const x=useTransform(position,p=>-100*p+'%')
  const asciiY=useTransform(progress,[0,1],reduced?[0,0]:[-22,22])
  const indicator=useTransform(position,n=>(n+1)/scenes.length)
  return <section className="chair-bio" aria-label={es?'Sobre Marco Emilio':'About Marco Emilio'}>
    <motion.div className="bio-film" style={{x}}>
      {scenes.map((scene,i)=>{
        const words=scene[es?'es':'en']
        return <article className={'bio-spread bio-'+scene.kind} key={scene.kind} style={{background:scene.paper,color:scene.ink,'--bio-accent':scene.accent} as React.CSSProperties}>
          <motion.div aria-hidden="true" className="bio-print" style={{y:asciiY}}>
            <img src="/kit/ascii.png" alt=""/>
            <pre>{Array.from({length:9},(_,row)=>Array.from({length:28},(_,col)=>' .:+#%@'[(col*row+row+i)%7]).join('')).join('\n')}</pre>
          </motion.div>
          <div className="bio-lines">{words.map((word,j)=><span className={'phrase phrase-'+j} key={word}>{word}{' '}</span>)}</div>
          {scene.kind==='measure'&&<div className="bio-ruler" aria-hidden="true"/>}
        </article>
      })}
    </motion.div>
    <div className="bio-running" aria-hidden="true"><span>@emiache</span><div><motion.i style={{scaleX:indicator}}/></div></div>
    <span id={id} className="sr-only">{es?'Desplázate para leer mi perfil.':'Scroll to read my profile.'}</span>
  </section>
}
