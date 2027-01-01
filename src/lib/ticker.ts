import { TOUCH } from './gpu'

/**
 * One clock for every painted surface of the page (heat, letters, moving covers). It watches how long
 * the frames really take and, on a machine that cannot keep up, lowers resolution and rhythm in steps.
 * What is transparent is not painted, and under a scrolling finger the surfaces hold back for the page.
 */
type Job = { draw: (now: number) => void; last: number; slow: boolean; el?: Element; shown: boolean; asked: number }
const jobs = new Set<Job>()
const resized = new Set<() => void>()
const SCALE = [1, 0.8, 0.64, 0.5]
const GAP = TOUCH ? [40, 48, 60, 72] : [30, 34, 45, 60]
const SCROLLING = 125

let level = 0
let raf = 0
let before = 0
let ema = 16
let since = 0
let moved = -1e9

if (TOUCH) addEventListener('scroll', () => (moved = performance.now()), { passive: true })

/** Resolution factor for the surfaces, 1 to 0.5. */
export const quality = () => SCALE[level]
/** Whether the page has been still for a moment. */
export const calm = () => performance.now() - moved > 350

type Seen = Element & { checkVisibility?: (o: object) => boolean }
function visible(j: Job, now: number) {
  if (!j.el || now - j.asked < 200) return j.shown
  j.asked = now
  return (j.shown = (j.el as Seen).checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true)
}

function loop(now: number) {
  raf = 0
  if (!jobs.size) return void (before = 0)
  raf = requestAnimationFrame(loop)
  const dt = before ? now - before : 16
  before = now
  if (document.documentElement.dataset.hold) return
  if (dt < 250) ema += (dt - ema) * 0.07 // longer gaps are a file being unpacked, not a slow machine
  if (!since) since = now
  // a tablet shows its trouble earlier; the lower steps are only for the ones that really struggle
  if (ema > (TOUCH && !level ? 24 : 38) && level < SCALE.length - 1 && now - since > 1400) {
    level++
    if (level > 1) document.documentElement.classList.add('lite') // see the end of studio.css
    since = now
    ema = 24
    resized.forEach((f) => f())
  }
  const gap = now - moved < 160 ? Math.max(SCROLLING, GAP[level]) : GAP[level]
  for (const j of jobs)
    // a plain field hardly moves: on a struggling machine it is painted less than the letters
    if (now - j.last > (j.slow ? gap * (level > 1 ? 3 : TOUCH ? 1.6 : 1) : gap) && visible(j, now)) {
      j.last = now
      j.draw(now)
    }
}

/** Runs `draw` until the returned function is called, skipping it while `el` is transparent. */
export function tick(draw: (now: number) => void, el?: Element, slow = false) {
  const j: Job = { draw, last: 0, slow, el, shown: true, asked: 0 }
  jobs.add(j)
  if (!raf) raf = requestAnimationFrame(loop)
  return () => void jobs.delete(j)
}

/** Called when the resolution factor changes. */
export function onQuality(f: () => void) {
  resized.add(f)
  return () => void resized.delete(f)
}
