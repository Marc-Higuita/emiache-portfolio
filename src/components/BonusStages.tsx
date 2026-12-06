import { motion } from 'framer-motion'
import { PLAY } from '../data/play'
import { LLink, UI, useT } from '../lib/i18n'

export function PlayCard({ slug, index }: { slug: string; index: number }) {
  const t = useT()
  const p = PLAY.find((x) => x.slug === slug)!
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotate: 0 }}
      whileInView={{ opacity: 1, y: 0, rotate: [-1.6, 1.2, -0.8, 1.5, -1.1, 0.9][index % 6] }}
      whileHover={{ rotate: 0, scale: 1.025, y: -6 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ delay: index * 0.06, type: 'spring', stiffness: 220, damping: 20 }}
    >
      <LLink
        to={`/play/${p.slug}`}
        className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-3xl p-5 text-white shadow-xl ring-[6px] ring-white"
        style={{ background: p.tint }}
      >
        {p.cover ? (
          <img
            src={p.cover}
            alt=""
            loading="lazy"
            className="absolute inset-0 m-auto max-h-[70%] max-w-[80%] object-contain drop-shadow-2xl transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3"
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center font-mono text-7xl opacity-30 transition-transform duration-500 group-hover:scale-110">
            {'</>'}
          </span>
        )}
        <span className="label relative self-start rounded-full bg-black/30 px-2.5 py-1 backdrop-blur">{t(p.kind)}</span>
        <div className="relative">
          <h3 className="text-3xl font-semibold tracking-tight">{p.title}</h3>
          <p className="mt-1 text-sm text-white/80">{t(p.tagline)}</p>
        </div>
      </LLink>
    </motion.div>
  )
}

export function BonusStages() {
  const t = useT()
  return (
    <section className="tone-paper2 px-4 py-24 md:px-6" id="play">
      <div className="mb-10 max-w-2xl">
        <p className="label text-accent">★ {t(UI.bonusStages)}</p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">{t(UI.bonusIntro)}</h2>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PLAY.map((p, i) => (
          <PlayCard key={p.slug} slug={p.slug} index={i} />
        ))}
      </div>
    </section>
  )
}
