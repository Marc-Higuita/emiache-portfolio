import { useEffect, useRef } from 'react'

type Box = { x: number; y: number }

/**
 * A pre-rendered sequence drawn on a small 2D canvas (no WebGL).
 * `index` is asked on every animation frame while the canvas is on screen; whatever
 * frame has already arrived is drawn, so the still shows first and the motion joins in.
 */
export function Frames({
  urls,
  width,
  height,
  index,
  still,
  under,
  at = { x: 0, y: 0 },
  className = '',
}: {
  urls: string[]
  width: number
  height: number
  index: (now: number) => number
  /** frame shown first, before the rest has loaded */
  still: number
  /** picture under the sequence; the sequence then only covers the area that starts at `at` */
  under?: string
  at?: Box
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const ask = useRef(index)
  useEffect(() => {
    ask.current = index
  })
  const { x, y } = at
  const key = urls.join()
  useEffect(() => {
    const cv = ref.current!
    const g = cv.getContext('2d')!
    const list = key.split(',')
    const img: (HTMLImageElement | undefined)[] = []
    let base: HTMLImageElement | undefined
    let alive = true
    let raf = 0
    let last = -1
    const load = async (src: string) => {
      const i = new Image()
      i.src = src
      await i.decode()
      return i
    }
    const draw = (k: number) => {
      const f = img[k]
      if (!f || (under && !base) || k === last) return
      last = k
      if (base) {
        g.clearRect(0, 0, width, height)
        g.drawImage(base, 0, 0)
        g.clearRect(x, y, f.naturalWidth, f.naturalHeight)
      } else g.clearRect(0, 0, width, height)
      g.drawImage(f, x, y)
    }
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const n = list.length
      draw(((Math.round(ask.current(now)) % n) + n) % n)
    }
    let started = false
    const start = async () => {
      if (started) return
      started = true
      try {
        const [b, s] = await Promise.all([under ? load(under) : undefined, load(list[still])])
        if (!alive) return
        base = b
        img[still] = s
        draw(still)
        await Promise.all(
          list.map(async (u, k) => {
            if (k !== still) img[k] = await load(u)
          }),
        )
      } catch {
        /* a missing frame only means less motion */
      }
    }
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf)
        if (!e.isIntersecting) return
        start()
        raf = requestAnimationFrame(loop)
      },
      { rootMargin: '50% 0px' },
    )
    io.observe(cv)
    return () => {
      alive = false
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [key, under, still, width, height, x, y])
  return <canvas ref={ref} width={width} height={height} className={className} aria-hidden="true" />
}
