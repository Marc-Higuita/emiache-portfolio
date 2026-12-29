import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { FitLine } from '../../components/FitLine'
import { Heat } from '../../components/Heat'
import { Frames } from '../../components/Frames'
import { LAYERS, LOOK } from '../../data/studio'
import { TOUCH } from '../../lib/gpu'
import { useT } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/prefs'
import { WARDROBE } from '../copy'

/** Magazine cover: the outfit from the studio, standing between the letters, facing the visitor and following the mouse. */
export function WardrobeCover() {
  const t = useT()
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const mouse = useRef(0)
  const at = useRef(0)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y1 = useTransform(p, [0.1, 0.9], ['10svh', '-10svh'])
  const x2 = useTransform(p, [0.15, 0.85], ['7vw', '-7vw'])
  const scale = useTransform(p, [0.1, 0.9], [0.94, 1.12])
  // the runway climbs over the cover while it is still pinned
  const gone = useTransform(p, [0.46, 0.62], [1, 0])
  // the first frame looks to one side, the middle one to the front, the last to the other side: never the back
  const front = (LOOK.length - 1) / 2
  const frame = (ms: number) => {
    if (reduced) return front
    const aim = TOUCH ? Math.sin(ms / 1700) * 0.8 : mouse.current
    at.current += (aim - at.current) * 0.09
    return front * (1 + at.current)
  }
  return (
    <div
      ref={ref}
      className="wcover"
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse') mouse.current = (e.clientX / innerWidth) * 2 - 1
      }}
      onPointerLeave={() => (mouse.current = 0)}
    >
      <div className="wcover-pin">
        <div className="grain" aria-hidden="true" />
        <h2 className="sr-only">{t({ en: 'My Wardrobe', es: 'Mi clóset' })}</h2>
        <motion.div className="stu-type wcover-a" style={reduced ? undefined : { y: y1, opacity: gone }} aria-hidden="true">
          <Heat lines={t({ en: 'MY|WARDROBE', es: 'MI|CLÓSET' }).split('|')} ink={[0.03, 0.02, 0.02]} melt={0.05} from={0.5} />
        </motion.div>
        <motion.div className="wcover-fig" style={{ aspectRatio: `${LAYERS.stand.pw} / ${LAYERS.stand.ph}`, ...(reduced ? {} : { scale, opacity: gone }) }}>
          <Frames urls={LOOK} still={front} index={frame} width={LAYERS.stand.pw} height={LAYERS.stand.ph} />
        </motion.div>
        <motion.p className="stu-type wcover-b" style={reduced ? undefined : { x: x2, opacity: gone }}>
          <FitLine>{t(WARDROBE.title)}</FitLine>
        </motion.p>
        <motion.p className="wcover-note" style={reduced ? undefined : { opacity: gone }}>{t(WARDROBE.kicker)}</motion.p>
      </div>
    </div>
  )
}
