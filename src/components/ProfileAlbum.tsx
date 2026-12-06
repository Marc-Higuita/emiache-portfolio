import { useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { WORK, type Img } from '../data/work'
import { Lightbox } from './Lightbox'
import { useReducedMotion } from '../lib/prefs'

const selections = ['nexi', 'tarot', 'leo-rutas', 'characters'].flatMap(slug => {
  const project = WORK.find(item => item.slug === slug || item.folder === slug)
  return project?.images.length ? [{ image: project.images[0], name: project.title }] : []
})
const images = selections.map(item => item.image)

function Print({ image, label, index, cursor, open, reduced }: {
  image: Img; label: string; index: number; cursor: MotionValue<number>; open: () => void; reduced: boolean
}) {
  const middle = (selections.length - 1) / 2
  const lift = useTransform(cursor, x => x < 0 ? 0 : Math.max(0, 1 - Math.abs(x-index)/1.4))
  const spring = useSpring(lift, { stiffness: 350, damping: 29 })
  const y = useTransform(spring, [0,1], [0,-24])
  const rotate = useTransform(spring, [0,1], [(index-middle)*8,0])
  const scale = useTransform(spring, [0,1], [1,1.18])
  return <motion.button type="button" className="profile-print" aria-label={label}
    style={reduced ? {} : {y,rotate,scale}} onFocus={()=>cursor.set(index)} onBlur={()=>cursor.set(-1)}
    onClick={open}><img src={image.thumb} alt=""/></motion.button>
}

export function ProfileAlbum({ es }: { es: boolean }) {
  const cursor = useMotionValue(-1)
  const reduced = useReducedMotion()
  const [index,setIndex] = useState<number|null>(null)
  const title = es ? 'Álbum de Marco Emilio' : 'Marco Emilio’s album'
  return <>
    <section className="profile-album" aria-label={title}>
      <div className="profile-signature"><img src="/kit/portrait.png" alt=""/><span>Marco Emilio Higuita<small>@emiache</small></span></div>
      <div className="print-fan" onPointerMove={e=>{
        const box=e.currentTarget.getBoundingClientRect()
        cursor.set((e.clientX-box.left)/box.width*images.length-.5)
      }} onPointerLeave={()=>cursor.set(-1)}>
        {selections.map(({image,name},i)=><Print key={image.src} image={image} label={name} index={i} cursor={cursor} reduced={reduced} open={()=>setIndex(i)}/>)}
      </div>
    </section>
    <Lightbox images={images} index={index} onChange={setIndex} title={title}/>
  </>
}
