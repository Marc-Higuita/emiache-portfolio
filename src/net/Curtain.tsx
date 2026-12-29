import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../lib/prefs'

/** Each fish drags the next pair of colours behind it. */
const PAIRS: [bg: string, ink: string][] = [
  ['#ff5410', '#0d0807'],
  ['#1626ff', '#ffd51f'],
  ['#d7ff3e', '#0d0807'],
  ['#ff4fa0', '#1a0a5e'],
  ['#0d0807', '#ff5410'],
  ['#c6a4ff', '#e0210a'],
]

const TYPE = "'EMI Wide', sans-serif"

/** EMIACHE stretched to the whole box, once per colour. */
function word(w: number, h: number, ink: string) {
  const cv = document.createElement('canvas')
  cv.width = Math.max(1, Math.round(w))
  cv.height = Math.max(1, Math.round(h))
  const c = cv.getContext('2d')!
  c.font = `200px ${TYPE}`
  const at = [...'EMIACHE'].map((_, i) => c.measureText('EMIACHE'.slice(0, i)).width - i * 9)
  const m = c.measureText('EMIACHE')
  c.setTransform(cv.width / (m.width - 54), 0, 0, cv.height / m.actualBoundingBoxAscent, 0, cv.height)
  c.fillStyle = ink
  ;[...'EMIACHE'].forEach((l, i) => c.fillText(l, at[i], 0))
  return cv
}

/** A checkerboard fish, facing right, flat: the swimming comes later, slice by slice. */
function fish(size: number, bg: string, ink: string) {
  const cv = document.createElement('canvas')
  cv.width = Math.round(size)
  cv.height = Math.round(size * 0.56)
  const c = cv.getContext('2d')!
  c.scale(size / 1000, size / 1000)
  c.lineJoin = c.lineCap = 'round'
  const body = new Path2D('M250 292C340 120 560 56 748 96C878 124 960 206 968 268C960 356 872 440 742 462C552 492 344 440 250 292Z')
  const tail = new Path2D('M300 290C230 250 150 150 40 92C22 84 14 100 22 116C62 196 84 250 84 290C84 332 60 392 22 462C12 480 26 494 42 484C152 424 232 334 300 290Z')
  const fins = [new Path2D('M470 112C500 40 590 8 690 22C706 26 706 40 694 48C660 66 650 84 652 104Z'), new Path2D('M500 452C510 510 560 544 628 546C644 546 648 532 638 520C616 496 610 480 614 460Z')]
  c.strokeStyle = c.fillStyle = ink
  c.lineWidth = 22
  for (const p of [tail, ...fins, body]) {
    c.fillStyle = p === body ? bg : ink
    c.fill(p)
    c.stroke(p)
  }
  c.save()
  c.clip(body)
  c.fillStyle = ink
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) c.fillRect(216 + i * 50, 58 + j * 50, 50, 50)
  c.restore()
  // face: gill, wide eye, crooked grin
  c.fillStyle = bg
  c.beginPath()
  c.moveTo(700, 80)
  c.bezierCurveTo(640, 180, 640, 380, 700, 474)
  c.lineTo(760, 452)
  c.bezierCurveTo(900, 420, 960, 330, 958, 268)
  c.bezierCurveTo(940, 190, 860, 120, 740, 104)
  c.fill()
  c.stroke()
  c.beginPath()
  c.arc(800, 214, 52, 0, 7)
  c.stroke()
  c.fillStyle = ink
  c.beginPath()
  c.arc(816, 220, 24, 0, 7)
  c.fill()
  c.stroke(new Path2D('M930 316C880 370 820 372 764 336M800 354L806 318M840 364L848 326M880 356L890 322'))
  return cv
}

/**
 * The loading screen of the whole site. `go` is asked on every frame for the progress, 0 to 1;
 * without it the number creeps towards 99 for as long as the wait lasts.
 */
export function Curtain({ go, calm = false }: { go?: () => number; /** the front door: once loaded the fish keep passing, slowly, until somebody comes in */ calm?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const ask = useRef(go)
  useEffect(() => {
    ask.current = go
  })
  const still = useReducedMotion()
  useEffect(() => {
    const el = ref.current!
    const c = el.getContext('2d')!
    const born = performance.now()
    const first = calm ? 0 : Math.floor(Math.random() * PAIRS.length)
    let full = 0 // when a calm curtain got to 100
    const pair = (k: number) => PAIRS[(first + k) % PAIRS.length]
    let raf = 0
    let made: { word: HTMLCanvasElement; fish: HTMLCanvasElement }[] = []
    const lay = () => {
      const k = Math.min(devicePixelRatio, 1.5)
      el.width = Math.max(2, el.clientWidth * k)
      el.height = Math.max(2, el.clientHeight * k)
      made = []
    }
    const art = (k: number) => {
      const i = (first + k) % PAIRS.length
      const [w, h] = [el.width, el.height]
      return (made[i] ??= { word: word(w * 0.965, h * (w > h ? 0.5 : 0.34), PAIRS[i][1]), fish: fish(Math.min(w * 0.62, h * 0.8), PAIRS[i][0], PAIRS[i][1]) })
    }
    const page = (k: number, n: number, t: number) => {
      const [w, h] = [el.width, el.height]
      const [bg, ink] = pair(k)
      c.fillStyle = bg
      c.fillRect(0, 0, w, h)
      const { word: a } = art(k)
      const [top, rows] = [h * (w > h ? 0.045 : 0.1), 140]
      for (let i = 0; i < rows; i++) {
        const y = (i * a.height) / rows
        const dx = still ? 0 : Math.sin(i * 0.072 + t * 5) * w * 0.009 + Math.sin(i * 0.2 - t * 8) * w * 0.003
        c.drawImage(a, 0, y, a.width, a.height / rows + 1, w * 0.0175 + dx, top + y, a.width, a.height / rows + 1)
      }
      // the counter: every digit breathes on its own
      const box = w > h ? h * 0.36 : h * 0.2
      const cell = w > h ? w * 0.135 : w * 0.29
      c.fillStyle = ink
      c.font = `200px ${TYPE}`
      ;[...String(n).padStart(3, '0')].forEach((d, i) => {
        const m = c.measureText(d)
        const tall = box * (still ? 1 : 0.87 + 0.13 * Math.sin(t * 9 + i * 1.9 + n * 0.12))
        c.setTransform((cell * 0.93) / m.width, 0, 0, tall / m.actualBoundingBoxAscent, w * 0.9825 - cell * (3 - i), h * 0.955)
        c.fillText(d, 0, 0)
      })
      c.setTransform(1, 0, 0, 1, 0, 0)
    }
    const draw = (now: number) => {
      const t = (now - born) / 1000
      const p = Math.min(1, ask.current ? ask.current() : 0.99 * (1 - Math.exp(-t / 1.1)))
      const n = Math.round(p * 100)
      const [w, h] = [el.width, el.height]
      if (still) {
        if (calm && p < 1) raf = requestAnimationFrame(loop)
        return page(0, n, 0)
      }
      // two fish for one load; on a long wait they keep coming
      if (p >= 1 && !full) full = t
      const swim = calm ? p + (full ? (t - full) * 0.3 : 0) : Math.max(p * 2, ask.current && p < 0.99 ? 0 : t * 1.25)
      const k = Math.floor(swim)
      const long = art(k + 1).fish.width
      const x = -long * 0.35 + (swim - k) * (w + long * 0.75) // nose
      page(k, n, t)
      const edge = x - long * 0.55
      c.save()
      c.beginPath()
      c.moveTo(-2, 0)
      for (let i = 0; i <= 40; i++) {
        const y = (i / 40) * h
        c.lineTo(edge + Math.sin(i * 0.42 - t * 9) * w * 0.022 + Math.sin(i * 0.17 + t * 4) * w * 0.03, y)
      }
      c.lineTo(-2, h)
      c.clip()
      page(k + 1, n, t)
      c.restore()
      const f = art(k + 1).fish
      const mid = h * (0.56 + 0.05 * Math.sin(t * 4))
      const cut = 5
      for (let sx = 0; sx < f.width; sx += cut) {
        const back = 1 - sx / f.width // the head barely moves, the tail whips
        const dy = Math.sin(back * 5.4 + t * 15) * h * 0.075 * back * back + Math.sin(back * 3 + t * 15) * h * 0.012
        c.drawImage(f, sx, 0, cut + 1, f.height, x - f.width + sx, mid - f.height / 2 + dy, cut + 1, f.height)
      }
    }
    const loop = (now: number) => {
      draw(now)
      if (!still) raf = requestAnimationFrame(loop)
    }
    lay()
    const ro = new ResizeObserver(() => {
      lay()
      if (still) draw(performance.now())
    })
    ro.observe(el)
    raf = requestAnimationFrame(loop)
    document.fonts.load(`200px ${TYPE}`, 'EMIACHE0123456789').then(() => (made = []), () => {})
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [still, calm])
  return <canvas ref={ref} className="curtain" aria-hidden="true" />
}
