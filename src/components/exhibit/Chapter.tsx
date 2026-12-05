import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { DISCIPLINES, type Img, type WorkProject } from '../../data/work'
import { LLink, UI, useT } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/prefs'
import { Lightbox } from '../Lightbox'

export type ChapterTone = 'paper' | 'paper2' | 'deep' | 'brand'

/** Big editorial title block shared by every composition. */
function Title({ w, light = false, link = true }: { w: WorkProject; light?: boolean; link?: boolean }) {
  const t = useT()
  const disc = DISCIPLINES.find((d) => d.id === w.discipline)!
  return (
    <div className="max-w-xl">
      <p className={`label ${light ? 'text-white/70' : 'text-muted'}`}>
        Lv.{disc.level} · {t(disc.name)} · {w.year}
      </p>
      <h2 className="mt-3 text-[clamp(2.6rem,6vw,6.5rem)] leading-[0.88] font-semibold tracking-tighter text-balance">{w.title}</h2>
      <p className="mt-5 text-lg leading-snug md:text-xl">{t(w.summary)}</p>
      <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        <div>
          <dt className="label text-muted">{t(UI.role_)}</dt>
          <dd>{t(w.role)}</dd>
        </div>
        {w.client && (
          <div>
            <dt className="label text-muted">{t(UI.client)}</dt>
            <dd>{w.client}</dd>
          </div>
        )}
        <div>
          <dt className="label text-muted">{t(UI.tools)}</dt>
          <dd>{w.tools.join(' · ')}</dd>
        </div>
      </dl>
      {link && (
        <LLink to={`/work/${w.slug}`} className="label mt-6 inline-block rounded-full border border-line px-4 py-2 hover:bg-fg hover:text-bg">
          {Math.max(1, w.images.length)} {t(UI.pieces)} →
        </LLink>
      )}
    </div>
  )
}

function Pic({ img, alt, onOpen, className = '', style }: { img: Img; alt: string; onOpen: () => void; className?: string; style?: Record<string, unknown> }) {
  return (
    <motion.button
      onClick={onOpen}
      style={style}
      whileHover={{ scale: 1.03, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className={`block cursor-zoom-in overflow-hidden rounded-lg shadow-[0_20px_50px_-20px_rgb(0_0_0/0.45)] ${className}`}
    >
      <img src={img.thumb} srcSet={`${img.thumb} 640w, ${img.src} 1800w`} sizes="40vw" width={img.w} height={img.h} alt={alt} loading="lazy" className="block h-full w-full object-cover" />
    </motion.button>
  )
}

/* ------------------------------------------------------------------ */
/* WALL: vertical scroll drives a horizontal run of pieces (no scrollbar) */

function Wall({ w, open }: { w: WorkProject; open: (i: number) => void }) {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [dist, setDist] = useState(0)
  useLayoutEffect(() => {
    const el = track.current
    if (!el) return
    const measure = () => setDist(Math.max(0, el.scrollWidth - window.innerWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      removeEventListener('resize', measure)
    }
  }, [])
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const x = useSpring(useTransform(scrollYProgress, [0, 1], [0, -dist]), { stiffness: 120, damping: 30, mass: 0.4 })
  const landscape = w.images[0] && w.images[0].w > w.images[0].h
  return (
    <section ref={section} style={{ height: `calc(100dvh + ${dist}px)` }} className="relative">
      <div className="sticky top-0 flex h-dvh items-center overflow-hidden">
        <motion.div ref={track} style={{ x }} className="flex items-center gap-[4vw] pr-[8vw] pl-4 md:pl-6">
          <div className="w-[min(86vw,34rem)] shrink-0">
            <Title w={w} />
          </div>
          {w.images.map((img, i) => (
            <Pic
              key={img.src}
              img={img}
              alt={`${w.title} ${i + 1}`}
              onOpen={() => open(i)}
              className="shrink-0"
              style={{
                height: landscape ? `${[46, 56, 40][i % 3]}vh` : `${[64, 52, 72, 58][i % 4]}vh`,
                aspectRatio: `${img.w} / ${img.h}`,
                rotate: [-2, 1.5, -1, 2.5][i % 4],
                y: `${[-6, 8, -2, 5][i % 4]}vh`,
              }}
            />
          ))}
          <p className="label shrink-0 text-muted">{w.images.length} / {w.images.length}</p>
        </motion.div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* DECK: a stacked pile that fans out as you scroll */

function DeckCard({ img, i, n, p, alt, open }: { img: Img; i: number; n: number; p: MotionValue<number>; alt: string; open: () => void }) {
  const spread = (i - (n - 1) / 2) / Math.max(1, (n - 1) / 2) // -1..1
  const x = useTransform(p, [0.1, 0.55], ['0%', `${spread * 120}%`])
  const y = useTransform(p, [0.1, 0.55], ['0%', `${Math.abs(spread) * 14}%`])
  const rotate = useTransform(p, [0.1, 0.55], [(i - n / 2) * 2, spread * 14])
  const ratio = img.w / img.h
  return (
    <motion.div style={{ x, y, rotate, zIndex: n - Math.round(Math.abs(spread) * n) }} className="absolute">
      <Pic img={img} alt={alt} onOpen={open} style={{ height: ratio < 1 ? '46vh' : '30vh', aspectRatio: `${img.w} / ${img.h}` }} />
    </motion.div>
  )
}

function Deck({ w, open }: { w: WorkProject; open: (i: number) => void }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const imgs = w.images.slice(0, 7)
  return (
    <section ref={ref} className="relative h-[220vh]">
      <div className="sticky top-0 flex h-dvh flex-col justify-between overflow-hidden px-4 pt-24 pb-10 md:px-6">
        <Title w={w} />
        <div className="relative flex flex-1 items-center justify-center">
          {imgs.map((img, i) => (
            <DeckCard key={img.src} img={img} i={i} n={imgs.length} p={scrollYProgress} alt={`${w.title} ${i + 1}`} open={() => open(i)} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* BENTO: an asymmetric grid with parallax; the title stays put */

function ParallaxCell({ children, speed, className }: { children: ReactNode; speed: number; className: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [speed * 60, speed * -60])
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  )
}

const BENTO = [
  'col-span-6 row-span-2 md:col-span-4',
  'col-span-3 md:col-span-2',
  'col-span-3 md:col-span-2',
  'col-span-3 md:col-span-2 md:row-span-2',
  'col-span-3 md:col-span-2',
  'col-span-6 md:col-span-2',
]

function Bento({ w, open }: { w: WorkProject; open: (i: number) => void }) {
  return (
    <section className="grid gap-10 px-4 py-24 md:grid-cols-[minmax(18rem,26rem)_1fr] md:px-6">
      <div className="md:sticky md:top-28 md:self-start">
        <Title w={w} />
      </div>
      <div className="grid grid-flow-dense auto-rows-[22vw] grid-cols-6 gap-3 md:auto-rows-[11vw]">
        {w.images.map((img, i) => (
          <ParallaxCell key={img.src} speed={[0.2, 0.6, 0.35, 0.5, 0.15, 0.45][i % 6]} className={BENTO[i % BENTO.length]}>
            <Pic img={img} alt={`${w.title} ${i + 1}`} onOpen={() => open(i)} className="h-full w-full" />
          </ParallaxCell>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* SPREAD: a few big pieces overlapping like prints on a table */

function Spread({ w, open }: { w: WorkProject; open: (i: number) => void }) {
  const imgs = w.images.slice(0, 4)
  const pos = [
    { left: '0%', top: '6%', rotate: -4, h: '62vh' },
    { left: '30%', top: '0%', rotate: 3, h: '70vh' },
    { left: '58%', top: '12%', rotate: -2, h: '58vh' },
    { left: '18%', top: '30%', rotate: 5, h: '48vh' },
  ]
  return (
    <section className="grid items-center gap-10 px-4 py-24 md:grid-cols-[minmax(18rem,26rem)_1fr] md:px-6">
      <Title w={w} />
      <div className="relative hidden h-[80vh] md:block">
        {imgs.map((img, i) => (
          <motion.div
            key={img.src}
            className="absolute"
            style={{ left: pos[i].left, top: pos[i].top, zIndex: i === 1 ? 3 : i }}
            initial={{ opacity: 0, y: 80, rotate: 0 }}
            whileInView={{ opacity: 1, y: 0, rotate: pos[i].rotate }}
            viewport={{ once: true, margin: '-15%' }}
            transition={{ type: 'spring', stiffness: 120, damping: 18, delay: i * 0.08 }}
            drag
            dragSnapToOrigin
            whileDrag={{ scale: 1.05, zIndex: 10 }}
          >
            <Pic img={img} alt={`${w.title} ${i + 1}`} onOpen={() => open(i)} style={{ height: pos[i].h, aspectRatio: `${img.w} / ${img.h}` }} />
          </motion.div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 md:hidden">
        {imgs.map((img, i) => (
          <Pic key={img.src} img={img} alt={`${w.title} ${i + 1}`} onOpen={() => open(i)} style={{ rotate: (i % 2 ? 2 : -2) }} />
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function VideoPiece({ w }: { w: WorkProject }) {
  const t = useT()
  const v = w.video!
  return (
    <section className="grid items-center gap-10 px-4 py-24 md:grid-cols-[1fr_auto] md:px-6">
      <div>
        <Title w={w} link={false} />
        {v.url ? (
          <a href={v.url} target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-full bg-accent px-5 py-2.5 font-medium text-on-accent">
            ▶ {t(UI.watchVideo)}
          </a>
        ) : (
          <p className="label mt-6 text-muted">{t(UI.videoSoon)}</p>
        )}
      </div>
      <motion.video
        initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
        whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        viewport={{ once: true }}
        src={v.preview}
        poster={v.poster}
        autoPlay
        muted
        loop
        playsInline
        className="max-h-[80vh] w-full rounded-2xl shadow-2xl md:w-auto"
        style={{ aspectRatio: v.ratio }}
      />
    </section>
  )
}

function Simple({ w, open }: { w: WorkProject; open: (i: number) => void }) {
  return (
    <section className="grid gap-10 px-4 py-24 md:px-6">
      <Title w={w} />
      <div className="columns-2 gap-3 md:columns-4">
        {w.images.map((img, i) => (
          <Pic key={img.src} img={img} alt={`${w.title} ${i + 1}`} onOpen={() => open(i)} className="mb-3 w-full" />
        ))}
      </div>
    </section>
  )
}

/** One project, composed according to its layout. */
export function Chapter({ w, tone, layout }: { w: WorkProject; tone: ChapterTone; layout?: WorkProject['layout'] }) {
  const reduced = useReducedMotion()
  const [idx, setIdx] = useState<number | null>(null)
  const L = layout ?? w.layout
  const body =
    w.video ? (
      <VideoPiece w={w} />
    ) : reduced && (L === 'wall' || L === 'deck') ? (
      <Simple w={w} open={setIdx} />
    ) : L === 'wall' ? (
      <Wall w={w} open={setIdx} />
    ) : L === 'deck' ? (
      <Deck w={w} open={setIdx} />
    ) : L === 'bento' ? (
      <Bento w={w} open={setIdx} />
    ) : L === 'spread' ? (
      <Spread w={w} open={setIdx} />
    ) : (
      <Simple w={w} open={setIdx} />
    )
  return (
    <div id={w.slug} className={`tone-${tone} relative`}>
      {body}
      <Lightbox images={w.images} index={idx} onChange={setIdx} title={w.title} />
    </div>
  )
}
