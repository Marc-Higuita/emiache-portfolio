import { TOUCH } from './gpu'

/**
 * One clock for every painted surface of the page (heat, letters, moving covers). It watches how long
 * the frames really take and, on a machine that cannot keep up, lowers resolution and rhythm in steps.
 */
type Job = { draw: (now: number) => void; last: number }
const jobs = new Set<Job>()
const resized = new Set<() => void>()
const SCALE = [1, 0.8, 0.64, 0.5]
const GAP = TOUCH ? [36, 40, 50, 66] : [30, 34, 45, 60]

let level = 0
let raf = 0
let before = 0
let ema = 16
let since = 0

/** Resolution factor for the surfaces, 1 to 0.5. */
export const quality = () => SCALE[level]

function loop(now: number) {
  raf = 0
  if (!jobs.size) return void (before = 0)
  raf = requestAnimationFrame(loop)
  const dt = before ? now - before : 16
  before = now
  if (document.documentElement.dataset.hold) return
  if (dt < 250) ema += (dt - ema) * 0.07 // longer gaps are a file being unpacked, not a slow machine
  if (!since) since = now
  if (ema > 38 && level < SCALE.length - 1 && now - since > 1400) {
    level++
    since = now
    ema = 24
    resized.forEach((f) => f())
  }
  for (const j of jobs)
    if (now - j.last > GAP[level]) {
      j.last = now
      j.draw(now)
    }
}

/** Runs `draw` until the returned function is called. */
export function tick(draw: (now: number) => void) {
  const j: Job = { draw, last: 0 }
  jobs.add(j)
  if (!raf) raf = requestAnimationFrame(loop)
  return () => void jobs.delete(j)
}

/** Called when the resolution factor changes. */
export function onQuality(f: () => void) {
  resized.add(f)
  return () => void resized.delete(f)
}
