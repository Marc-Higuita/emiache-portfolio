import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { CHAPTERS, EXPERIENCE, INLINE, TOOLKIT } from '../data/profile'
import { UI, useT } from '../lib/i18n'
import { useReducedMotion } from '../lib/prefs'

type Token = { kind: 'word'; text: string } | { kind: 'img'; key: string }

function tokenize(s: string): Token[] {
  const out: Token[] = []
  for (const part of s.split(/(\[\[\w+\]\])/)) {
    const m = part.match(/^\[\[(\w+)\]\]$/)
    if (m) out.push({ kind: 'img', key: m[1] })
    else for (const w of part.split(/\s+/).filter(Boolean)) out.push({ kind: 'word', text: w })
  }
  return out
}

function Piece({ token, i, n, progress }: { token: Token; i: number; n: number; progress: MotionValue<number> }) {
  const start = i / n
  const end = Math.min(1, start + 1.5 / n)
  const opacity = useTransform(progress, [start, end], [0.14, 1])
  const scale = useTransform(progress, [start, end], [0.4, 1])
  const rotate = useTransform(progress, [start, end], [-14, (i % 2 ? 4 : -4)])
  if (token.kind === 'img') {
    const img = INLINE[token.key]
    if (!img) return null
    return (
      <motion.img
        src={img.src}
        alt={img.alt}
        style={{ scale, rotate }}
        className="mx-[0.12em] inline-block h-[0.95em] w-[1.5em] translate-y-[0.08em] rounded-[0.22em] object-cover align-baseline shadow-lg"
      />
    )
  }
  return <motion.span style={{ opacity }}>{token.text} </motion.span>
}

/** A paragraph that is read word by word as you scroll through it. */
function ScrollParagraph({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const tokens = tokenize(text)
  if (reduced) {
    return (
      <p ref={ref} className="text-[clamp(1.9rem,4.6vw,4.4rem)] leading-[1.06] font-semibold tracking-tight">
        {tokens.map((t, i) =>
          t.kind === 'word' ? `${t.text} ` : <img key={i} src={INLINE[t.key]?.src} alt={INLINE[t.key]?.alt} className="mx-1 inline-block h-[0.95em] w-[1.5em] rounded object-cover" />,
        )}
      </p>
    )
  }
  return (
    <p ref={ref} className="text-[clamp(1.9rem,4.6vw,4.4rem)] leading-[1.06] font-semibold tracking-tight">
      {tokens.map((t, i) => (
        <Piece key={i} token={t} i={i} n={tokens.length} progress={scrollYProgress} />
      ))}
    </p>
  )
}

export function About() {
  const t = useT()
  return (
    <section id="about" className="tone-paper relative">
      {CHAPTERS.map((c) => (
        <div key={c.n} className="grid gap-6 px-4 py-[14vh] md:grid-cols-[14rem_1fr] md:px-6 lg:grid-cols-[18rem_1fr]">
          <div className="md:sticky md:top-28 md:self-start">
            <p className="label flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-brand text-white">{c.n}</span>
              {t(c.kicker)}
            </p>
          </div>
          <ScrollParagraph text={t(c.text)} />
        </div>
      ))}

      {/* CV, as a game save file */}
      <div className="grid gap-10 border-t border-line px-4 py-20 md:grid-cols-[14rem_1fr] md:px-6 lg:grid-cols-[18rem_1fr]">
        <p className="label text-muted">{t(UI.saveFile)}</p>
        <ul>
          {EXPERIENCE.map((e, i) => (
            <motion.li
              key={e.what}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ delay: i * 0.04 }}
              className="group grid grid-cols-[5.5rem_1fr] items-baseline gap-4 border-b border-line py-4 transition-colors hover:bg-brand hover:text-white md:grid-cols-[8rem_1fr_1fr]"
            >
              <span className="label pl-2 text-muted group-hover:text-white/80">{e.when}</span>
              <span className="text-xl font-semibold tracking-tight md:text-3xl">{e.what}</span>
              <span className="col-start-2 text-muted group-hover:text-white/80 md:col-start-3 md:pr-2 md:text-right">{t(e.role)}</span>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="tone-brand overflow-hidden py-6" aria-label={t(UI.tools)}>
        <div className="marquee flex w-max gap-10 text-4xl font-semibold tracking-tight md:text-6xl">
          {[...TOOLKIT, ...TOOLKIT].map((x, i) => (
            <span key={i} className="flex items-center gap-10">
              {x} <span className="text-pop">✳</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
