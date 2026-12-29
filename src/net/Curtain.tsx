import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../lib/prefs'

/* A two-ink poster that a fish turns over. In front of it the page is blue with red letters; it swims
 * through once, all bones, and behind it the page is red with black letters. */

const BLUE = '#22c4ee'
const RED = '#f5330f'
const BLACK = '#0d0503'
const SKIN = '#8a2a20'
const TYPE = "'EMI Wide', sans-serif"

const BONES = new Image()
BONES.src = '/studio/bones.webp'
/** Outline of the fish in shares of its box: x, half height above and below the spine. */
const SHAPE: [number, number, number][] = [
  [0.15, 0.05, 0.05], [0.18, 0.046, 0.046], [0.3, 0.19, 0.18], [0.45, 0.36, 0.35], [0.6, 0.47, 0.47], [0.7, 0.488, 0.49],
  [0.78, 0.455, 0.455], [0.85, 0.385, 0.38], [0.91, 0.285, 0.285], [0.955, 0.185, 0.19], [0.9825, 0.09, 0.095], [0.995, 0.01, 0.01],
]
const THICK = 5 // the point of SHAPE where it fills the page from top to bottom

const sheet = (w: number, h: number) => {
  const cv = document.createElement('canvas')
  cv.width = Math.max(1, Math.round(w))
  cv.height = Math.max(1, Math.round(h))
  return cv
}

/** Letters stretched to a box, one flat ink. */
function letters(text: string, w: number, h: number, ink: string, track = 9) {
  const cv = sheet(w, h)
  const c = cv.getContext('2d')!
  c.font = `200px ${TYPE}`
  const at = [...text].map((_, i) => c.measureText(text.slice(0, i)).width - i * track)
  const m = c.measureText(text)
  const last = text.length - 1
  c.setTransform(cv.width / (m.width - last * track), 0, 0, cv.height / m.actualBoundingBoxAscent, 0, cv.height)
  c.fillStyle = ink
  ;[...text].forEach((l, i) => c.fillText(l, at[i], 0))
  return cv
}

/** Printed paper: fine grain and a few specks where the ink did not take. */
function paper() {
  const cv = sheet(320, 320)
  const c = cv.getContext('2d')!
  const d = c.createImageData(320, 320)
  for (let i = 0; i < d.data.length; i += 4) {
    const speck = Math.random() > 0.9994
    d.data[i] = d.data[i + 1] = d.data[i + 2] = speck ? 255 : Math.random() * 255
    d.data[i + 3] = speck ? 200 : 46
  }
  c.putImageData(d, 0, 0)
  return cv
}

/** `go` is asked on every frame for the progress, 0 to 1; without it the fish crosses on its own clock. */
export function Curtain({ go, quiet = false }: { go?: () => number; /** between pages: no number */ quiet?: boolean }) {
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
    const grain = c.createPattern(paper(), 'repeat')!
    let raf = 0
    let dead = false
    let set: { im: HTMLCanvasElement[]; x: number; y: number }[] = []
    const lay = () => {
      const k = Math.min(devicePixelRatio, 1.5)
      const w = (el.width = Math.max(2, el.clientWidth * k))
      const h = (el.height = Math.max(2, el.clientHeight * k))
      const wide = w > h
      const pad = w * 0.0175
      const rows = wide ? ['EMIACHE'] : ['EMI', 'ACHE']
      const top = wide ? h * 0.045 : h * 0.03
      const room = quiet ? h - top * 2 : h * (wide ? 0.56 : 0.54)
      const gap = h * 0.018
      const tall = (room - gap * (rows.length - 1)) / rows.length
      set = rows.map((r, i) => ({ im: [RED, BLACK].map((ink) => letters(r, w - pad * 2, tall, ink)), x: pad, y: top + i * (tall + gap) }))
    }
    /** One side of the poster. `nose` is where the fish is: black letters buckle around it. */
    const page = (side: 0 | 1, n: number, t: number, nose: number, skin?: Path2D) => {
      const [w, h] = [el.width, el.height]
      c.fillStyle = side ? RED : BLUE
      c.fillRect(0, 0, w, h)
      if (side) {
        const deep = c.createLinearGradient(0, 0, w, h * 0.4)
        deep.addColorStop(0, 'rgb(150 8 4 / 0.6)')
        deep.addColorStop(0.55, 'rgb(150 8 4 / 0)')
        c.fillStyle = deep
        c.fillRect(0, 0, w, h)
      }
      if (skin) {
        c.fillStyle = SKIN
        c.fill(skin)
      }
      for (const { im, x, y } of set) {
        const a = im[side]
        if (!side || still || nose > w * 1.9) {
          c.drawImage(a, x, y)
          continue
        }
        const step = Math.max(3, Math.round(a.height / 110))
        const near = Math.max(0, 1 - Math.max(0, nose - w) / (w * 0.9))
        for (let sy = 0; sy < a.height; sy += step) {
          const v = (y + sy) / h
          const dx = near * w * (Math.sin(v * 17 + t * 2.4) * 0.011 + Math.sin(v * 41 - t * 3) * 0.004)
          c.drawImage(a, 0, sy, a.width, step, x + dx, y + sy, a.width, step)
        }
      }
      if (quiet) return
      const wide = w > h
      const size = wide ? Math.min(h * 0.4, w * 0.2) : w * 0.36
      c.font = `${size}px ${TYPE}`
      c.letterSpacing = `${-size * 0.045}px`
      c.textAlign = 'right'
      c.fillStyle = side ? BLACK : RED
      c.fillText(String(n), w * 0.982 - size * 0.045, h * 0.955)
      c.textAlign = 'left'
    }
    const draw = (now: number) => {
      const t = (now - born) / 1000
      const p = Math.min(1, ask.current ? ask.current() : t / 1.9)
      const n = Math.round(p * 100)
      const [w, h] = [el.width, el.height]
      const H = h * 1.09
      const W = H * 2
      if (still) page(p < 1 ? 0 : 1, n, 0, 0)
      else {
        const nose = p * (w + W * 1.02)
        const x0 = nose - W
        const y0 = h / 2 + Math.sin(t * 2.6) * h * 0.012
        if (p < 1) {
          page(0, n, t, nose)
          // everything behind its head has already turned
          const turned = new Path2D()
          turned.moveTo(-9, -9)
          turned.lineTo(x0 + SHAPE[THICK][0] * W, -9)
          for (const [x, up] of SHAPE.slice(THICK)) turned.lineTo(x0 + x * W, y0 - up * H)
          for (const [x, , down] of SHAPE.slice(THICK).reverse()) turned.lineTo(x0 + x * W, y0 + down * H)
          turned.lineTo(x0 + SHAPE[THICK][0] * W, h + 9)
          turned.lineTo(-9, h + 9)
          c.save()
          c.clip(turned)
          const bend = (x: number) => Math.sin((1 - x) * 5 - t * 7) * H * 0.07 * (1 - x) ** 2
          const skin = new Path2D()
          const rim = [
            ...SHAPE.map(([x, up]) => [x0 + x * W, y0 + bend(x) - up * H]),
            ...[...SHAPE].reverse().map(([x, , down]) => [x0 + x * W, y0 + bend(x) + down * H]),
          ]
          skin.moveTo(rim[0][0], rim[0][1])
          rim.slice(1).forEach(([x, y], i) => {
            const [nx, ny] = rim[(i + 2) % rim.length]
            skin.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2)
          })
          page(1, n, t, nose, skin)
          c.restore()
          if (BONES.naturalWidth) {
            const [iw, ih] = [BONES.naturalWidth, BONES.naturalHeight]
            const cut = 8
            // the skull goes in one piece, the rest whips behind it
            const neck = Math.round((iw * 0.7) / cut) * cut
            for (let sx = 0; sx < neck; sx += cut) {
              const x = x0 + (sx / iw) * W
              if (x > w || x < -W * 0.02) continue
              c.drawImage(BONES, sx, 0, cut, ih, x, y0 - H / 2 + bend(sx / iw), (cut / iw) * W + 0.6, H)
            }
            c.drawImage(BONES, neck, 0, iw - neck, ih, x0 + (neck / iw) * W, y0 - H / 2 + bend(0.7), ((iw - neck) / iw) * W, H)
          }
        } else page(1, n, t, w * 2)
      }
      c.globalCompositeOperation = 'overlay'
      c.fillStyle = grain
      c.fillRect(0, 0, w, h)
      c.globalCompositeOperation = 'source-over'
      return p
    }
    const loop = (now: number) => {
      if (dead) return
      // once it has passed the poster stays as it is
      if (draw(now) < 1) raf = requestAnimationFrame(loop)
    }
    lay()
    const again = () => {
      if (dead) return
      lay()
      draw(performance.now())
    }
    const ro = new ResizeObserver(again)
    ro.observe(el)
    raf = requestAnimationFrame(loop)
    document.fonts.load(`200px ${TYPE}`, 'EMIACHE0123456789').then(again, () => {})
    return () => {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [still, quiet])
  return <canvas ref={ref} className="curtain" aria-hidden="true" />
}
