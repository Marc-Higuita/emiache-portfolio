import { motion, useScroll, useTransform, useVelocity, useSpring } from 'framer-motion'
import { useReducedMotion } from '../lib/prefs'

/** A tiny fish glyph. */
export function FishGlyph({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 20" className={className} aria-hidden fill="currentColor">
      <path d="M2 10c6-8 18-9 26-3l7-5-2 8 2 8-7-5c-8 6-20 5-26-3Z" />
      <circle cx="9" cy="9" r="1.6" fill="var(--bg)" />
    </svg>
  )
}

/**
 * A small school of fish that swims along the right edge as you scroll.
 * Speeds up with scroll velocity. Purely decorative.
 */
export function FishSchool() {
  const reduced = useReducedMotion()
  const { scrollYProgress, scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { stiffness: 80, damping: 20 })
  const y = useTransform(scrollYProgress, [0, 1], ['8vh', '84vh'])
  const tilt = useTransform(vel, [-2000, 0, 2000], [-35, 0, 35])
  if (reduced) return null
  const fish = [
    { x: 0, y: 0, s: 1 },
    { x: 18, y: 14, s: 0.7 },
    { x: -10, y: 22, s: 0.8 },
    { x: 8, y: 34, s: 0.6 },
  ]
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed right-3 z-40 hidden text-accent md:block"
      style={{ top: y, rotate: tilt }}
    >
      {fish.map((f, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: f.x, top: f.y, width: 22 * f.s }}
          animate={{ x: [0, 4, 0], y: [0, -3, 0] }}
          transition={{ duration: 1.6 + i * 0.3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <FishGlyph className="w-full rotate-90" />
        </motion.div>
      ))}
    </motion.div>
  )
}
