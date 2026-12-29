import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { FitLine } from '../../components/FitLine'
import { Heat } from '../../components/Heat'
import { Frames } from '../../components/Frames'
import { LAYERS, LOOK } from '../../data/studio'
import { useT } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/prefs'
import { WARDROBE } from '../copy'

/** Magazine cover: the outfit from the studio, standing between the letters and turning with the scroll. */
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
  const n = LOOK.length
  const frame = () => {
    if (reduced) return 0
    // front view while the cover sits in the middle of the screen, one full turn across it
    const aim = (p.get() - 0.36) * 1.7 * n + mouse.current * 3
    at.current += (aim - at.current) * 0.12
    return at.current
  }
  return (
    <div
      ref={ref}
      className="wcover"
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse') mouse.current = (e.clientX / innerWidth) * 2 - 1
      }}
    >
      <div className="wcover-pin">
        <div className="grain" aria-hidden="true" />
        <h2 className="sr-only">{t({ en: 'My Wardrobe', es: 'Mi clóset' })}</h2>
        <motion.div className="stu-type wcover-a" style={reduced ? undefined : { y: y1 }} aria-hidden="true">
          <Heat lines={t({ en: 'MY|WARDROBE', es: 'MI|CLÓSET' }).split('|')} ink={[0.03, 0.02, 0.02]} melt={0.05} from={0.5} />
        </motion.div>
        <motion.div className="wcover-fig" style={{ aspectRatio: `${LAYERS.stand.pw} / ${LAYERS.stand.ph}`, ...(reduced ? {} : { scale }) }}>
          <Frames urls={LOOK} still={0} index={frame} width={LAYERS.stand.pw} height={LAYERS.stand.ph} />
        </motion.div>
        <motion.p className="stu-type wcover-b" style={reduced ? undefined : { x: x2 }}>
          <FitLine>{t(WARDROBE.title)}</FitLine>
        </motion.p>
        <p className="wcover-note">{t(WARDROBE.kicker)}</p>
      </div>
    </div>
  )
}
