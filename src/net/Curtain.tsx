import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../lib/prefs'

/** Calm duotones, top to bottom, and one slow glow: cold grey into red, then red into the dark. */
const TONES: { stops: [number, string][]; glow: string; at: number }[] = [
  { stops: [[0, '#a3b0bb'], [0.3, '#5d6878'], [0.5, '#4a3a4a'], [0.64, '#c81e10'], [0.8, '#f2330a'], [1, '#ff7d14']], glow: '#ffb02c', at: 1.08 },
  { stops: [[0, '#f0532a'], [0.4, '#e0350f'], [0.6, '#8e1a08'], [0.76, '#230805'], [1, '#080404']], glow: '#ff7a3a', at: 0.12 },
]
/** The liquid lives inside the letters, fire over the cold part of the page and cold over the rest. */
const LIQUID = ['/studio/liquid-cold.webp', '/studio/liquid-hot.webp'].map((src) => {
  const im = new Image()
  im.src = src
  return im
})
const FLAT = ['#c4e2f2', '#ffae2c']
const INK = '#0d0503'
const TYPE = "'EMI Wide', sans-serif"

const sheet = (w: number, h: number) => {
  const cv = document.createElement('canvas')
  cv.width = Math.max(1, Math.round(w))
  cv.height = Math.max(1, Math.round(h))
  return cv
}

/** White letters stretched to a box. They are the mould the liquid is poured into. */
function letters(text: string, w: number, h: number, track: number) {
  const cv = sheet(w, h)
  const c = cv.getContext('2d')!
  c.font = `200px ${TYPE}`
  const at = [...text].map((_, i) => c.measureText(text.slice(0, i)).width - i * track)
  const m = c.measureText(text)
  c.setTransform(cv.width / (m.width - (text.length - 1) * track), 0, 0, cv.height / m.actualBoundingBoxAscent, 0, cv.height)
  c.fillStyle = '#fff'
  ;[...text].forEach((l, i) => c.fillText(l, at[i], 0))
  return cv
}

/** One side dissolves, from `a` to `b` of the width: a copy that lost its detail takes over from the sharp one. */
function soften(cv: HTMLCanvasElement, a = 0.5, b = 1) {
  const { width: w, height: h } = cv
  const tiny = sheet(w / 26, h / 26)
  const tc = tiny.getContext('2d')!
  tc.imageSmoothingQuality = 'high'
  tc.drawImage(cv, 0, 0, tiny.width, tiny.height)
  const fade = (c: CanvasRenderingContext2D, near: number, far: number) => {
    const g = c.createLinearGradient(w * a, 0, w * b, 0)
    g.addColorStop(0, `rgb(0 0 0 / ${near})`)
    g.addColorStop(1, `rgb(0 0 0 / ${far})`)
    c.globalCompositeOperation = 'destination-in'
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'source-over'
  }
  const blur = sheet(w, h)
  const bc = blur.getContext('2d')!
  bc.imageSmoothingQuality = 'high'
  bc.drawImage(tiny, 0, 0, w, h)
  fade(bc, 0, 1)
  const c = cv.getContext('2d')!
  c.setTransform(1, 0, 0, 1, 0, 0)
  fade(c, 1, 0.12)
  c.globalCompositeOperation = 'lighter'
  c.drawImage(blur, 0, 0)
  return cv
}

/** The counter, with air around it for the blur, and its feet running down softly. */
function figure(text: string, w: number, h: number) {
  const cv = sheet(w * 1.12, h * 1.3)
  const c = cv.getContext('2d')!
  c.drawImage(letters(text, w, h, 6), w * 0.04, h * 0.06)
  soften(cv, 0.3, 0.95)
  const low = sheet(cv.width / 22, cv.height / 14)
  const lc = low.getContext('2d')!
  lc.imageSmoothingQuality = 'high'
  lc.drawImage(cv, 0, 0, low.width, low.height)
  const run = sheet(cv.width, cv.height)
  const rc = run.getContext('2d')!
  rc.imageSmoothingQuality = 'high'
  rc.drawImage(low, 0, low.height * 0.3, low.width, low.height * 0.6, 0, cv.height * 0.34, cv.width, cv.height * 0.66)
  const g = rc.createLinearGradient(0, cv.height * 0.4, 0, cv.height)
  g.addColorStop(0, 'rgb(0 0 0 / 0)')
  g.addColorStop(0.6, 'rgb(0 0 0 / 0.65)')
  g.addColorStop(1, 'rgb(0 0 0 / 0)')
  rc.globalCompositeOperation = 'destination-in'
  rc.fillStyle = g
  rc.fillRect(0, 0, cv.width, cv.height)
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.drawImage(run, 0, 0)
  return cv
}

function noise() {
  const cv = sheet(180, 180)
  const c = cv.getContext('2d')!
  const d = c.createImageData(180, 180)
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255
    d.data[i + 3] = 74
  }
  c.putImageData(d, 0, 0)
  return cv
}

/** A checkerboard fish, facing right, flat: the swimming comes later, slice by slice. */
function fish(size: number, bg: string, ink: string) {
  const cv = sheet(size, size * 0.56)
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
export function Curtain({ go, calm = false, quiet = false }: { go?: () => number; /** between pages: the word and one pass of the fish, no number */ quiet?: boolean; /** the front door: once loaded the fish keep passing, slowly, until somebody comes in */ calm?: boolean }) {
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
    const first = 0
    let full = 0 // when a calm curtain got to 100
    const ink = sheet(2, 2)
    const m = ink.getContext('2d')!
    let raf = 0
    let name: HTMLCanvasElement | undefined
    let swimmers: HTMLCanvasElement[] = []
    let digits: Record<string, HTMLCanvasElement> = {}
    const grain = c.createPattern(noise(), 'repeat')!
    // the counter pours each number over the last one, and only then looks at the next
    const pour = { from: 0, to: 0, t: 0 }
    const lay = () => {
      const k = Math.min(devicePixelRatio, 1.5)
      el.width = Math.max(2, el.clientWidth * k)
      el.height = Math.max(2, el.clientHeight * k)
      ink.width = el.width
      ink.height = el.height
      name = undefined
      swimmers = []
      digits = {}
    }
    // its own ink is liquid too, and swims along with it
    const swimmer = () => {
      if (swimmers[0]) return swimmers[0]
      const f = fish(Math.min(el.width * 0.62, el.height * 0.8), INK, '#fff')
      const im = LIQUID[0]
      if (!im.naturalWidth) return f
      const flat = sheet(f.width, f.height)
      flat.getContext('2d')!.drawImage(f, 0, 0)
      const fc = f.getContext('2d')!
      fc.setTransform(1, 0, 0, 1, 0, 0)
      fc.globalCompositeOperation = 'multiply'
      fc.drawImage(im, 0, 0, f.width, f.height)
      fc.globalCompositeOperation = 'destination-in'
      fc.drawImage(flat, 0, 0)
      // air around it, so the blurred tail has where to fade
      const roomy = sheet(f.width * 1.16, f.height * 1.16)
      roomy.getContext('2d')!.drawImage(f, f.width * 0.15, f.height * 0.08)
      return (swimmers[0] = soften(roomy, 0.62, 0.06))
    }
    const count = (n: number) => (digits[n] ??= figure(String(n).padStart(3, '0'), el.width * (el.width > el.height ? 0.4 : 0.85), el.height * (el.width > el.height ? 0.36 : 0.2)))
    const page = (k: number, t: number) => {
      const [w, h] = [el.width, el.height]
      const i = (first + k) % TONES.length
      const tone = TONES[i]
      const sky = c.createLinearGradient(0, 0, w * 0.06, h)
      const breathe = still ? 0 : Math.sin(t * 0.7) * 0.025
      tone.stops.forEach(([y, col]) => sky.addColorStop(y === 0 || y === 1 ? y : y + breathe, col))
      c.fillStyle = sky
      c.fillRect(0, 0, w, h)
      const gx = w * (0.5 + (still ? 0 : 0.3 * Math.sin(t * 0.45)))
      const halo = c.createRadialGradient(gx, h * tone.at, 0, gx, h * tone.at, Math.max(w, h) * 0.5)
      halo.addColorStop(0, tone.glow + 'b0')
      halo.addColorStop(1, tone.glow + '00')
      c.fillStyle = halo
      c.fillRect(0, 0, w, h)
      m.globalCompositeOperation = 'source-over'
      m.clearRect(0, 0, w, h)
      const a = (name ??= soften(letters('EMIACHE', w * 0.965, h * (w > h ? 0.5 : 0.34), 9)))
      const [top, rows] = [h * (w > h ? 0.045 : 0.1), 140]
      for (let i = 0; i < rows; i++) {
        const y = Math.round((i * a.height) / rows)
        const tall = Math.round(((i + 1) * a.height) / rows) - y
        const dx = still ? 0 : Math.sin(i * 0.072 + t * 5) * w * 0.009 + Math.sin(i * 0.2 - t * 8) * w * 0.003
        m.drawImage(a, 0, y, a.width, tall, w * 0.0175 + dx, Math.round(top) + y, a.width, tall)
      }
      if (!quiet) {
      // one number melts into the next: both ripple, more the closer they are to the change
      const q = pour.t * pour.t * (3 - 2 * pour.t)
      const loose = Math.sin(q * Math.PI)
      m.globalCompositeOperation = 'lighter'
      for (const [im, a] of [[count(pour.from), 1 - q], [count(pour.to), q]] as const) {
        if (a < 0.01) continue
        m.globalAlpha = a
        const [x0, y0, slices] = [Math.round(w * 0.995 - im.width), Math.round(h * 0.965 - im.height), 90]
        for (let j = 0; j < slices; j++) {
          const y = Math.round((j * im.height) / slices)
          const tall = Math.round(((j + 1) * im.height) / slices) - y
          const dx = still ? 0 : (Math.sin(j * 0.11 + t * 4) * 0.012 + Math.sin(j * 0.27 - t * 6) * 0.004) * im.width * (1 + loose * 1.6)
          m.drawImage(im, 0, y, im.width, tall, x0 + dx, y0 + y, im.width, tall)
        }
      }
      m.globalAlpha = 1
      }
      // pour the liquid into everything written so far
      m.globalCompositeOperation = 'source-in'
      const split = h * (w > h ? 0.545 : 0.56)
      ;[1 - i, i].forEach((of, part) => {
        const im = LIQUID[of]
        m.save()
        m.beginPath()
        m.rect(0, part ? split : 0, w, part ? h - split : split)
        m.clip()
        m.fillStyle = FLAT[of]
        if (!im.naturalWidth) m.fillRect(0, 0, w, h)
        else {
          const s = Math.max((w * 1.2) / im.naturalWidth, (h * 1.2) / im.naturalHeight)
          const [bw, bh] = [im.naturalWidth * s, im.naturalHeight * s]
          m.drawImage(im, (w - bw) / 2 + (still ? 0 : Math.sin(t * 0.8) * w * 0.08), (h - bh) / 2 + (still ? 0 : Math.cos(t * 0.65) * h * 0.08), bw, bh)
        }
        m.restore()
      })
      c.drawImage(ink, 0, 0)
      c.globalCompositeOperation = 'overlay'
      c.fillStyle = grain
      c.fillRect(0, 0, w, h)
      c.globalCompositeOperation = 'source-over'
    }
    let before = 0
    const draw = (now: number) => {
      const t = (now - born) / 1000
      const p = Math.min(1, ask.current ? ask.current() : 0.99 * (1 - Math.exp(-t / 1.1)))
      const n = Math.round(p * 100)
      const [w, h] = [el.width, el.height]
      if (still) {
        if (calm && p < 1) raf = requestAnimationFrame(loop)
        pour.from = pour.to = n
        return page(0, 0)
      }
      pour.t = Math.min(1, pour.t + Math.min(0.12, t - before) / 0.34)
      before = t
      if (pour.t >= 1 && n !== pour.to) {
        delete digits[pour.from]
        pour.from = pour.to
        pour.to = n
        pour.t = 0
      }
      // two fish for one load; on a long wait they keep coming
      if (p >= 1 && !full) full = t
      const swim = quiet ? (ask.current ? (p < 1 ? p * p * (3 - 2 * p) : 1) : t * 0.6) : calm ? p + (full ? (t - full) * 0.3 : 0) : Math.max(p * 2, ask.current && p < 0.99 ? 0 : t * 1.25)
      const k = Math.floor(swim)
      const long = swimmer().width
      const x = -long * 0.02 + (swim - k) * (w + long * 1.04) // nose
      page(k, t)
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
      page(k + 1, t)
      c.restore()
      const f = swimmer()
      const mid = h * (0.56 + 0.05 * Math.sin(t * 4))
      const cut = 5
      c.globalAlpha = 0.6 // the word and the colour of the page show through it
      for (let sx = 0; sx < f.width; sx += cut) {
        const back = 1 - sx / f.width // the head barely moves, the tail whips
        const dy = Math.sin(back * 5.4 + t * 15) * h * 0.075 * back * back + Math.sin(back * 3 + t * 15) * h * 0.012
        c.drawImage(f, sx, 0, cut, f.height, Math.round(x) - f.width + sx, mid - f.height / 2 + dy, cut, f.height)
      }
      c.globalAlpha = 1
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
    document.fonts.load(`200px ${TYPE}`, 'EMIACHE0123456789').then(() => {
      name = undefined
      digits = {}
    }, () => {})
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [still, calm, quiet])
  return <canvas ref={ref} className="curtain" aria-hidden="true" />
}
