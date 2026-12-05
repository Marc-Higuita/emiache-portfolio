import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { DISCIPLINES, WORK } from '../data/work'
import { LLink, UI, useT } from '../lib/i18n'
import { Meta, PageHead } from '../components/PageHead'
import { Lightbox } from '../components/Lightbox'
import NotFound from './NotFound'

export default function WorkProject() {
  const { slug } = useParams()
  const t = useT()
  const [open, setOpen] = useState<number | null>(null)
  const i = WORK.findIndex((w) => w.slug === slug)
  if (i < 0) return <NotFound />
  const w = WORK[i]
  const next = WORK[(i + 1) % WORK.length]
  const disc = DISCIPLINES.find((d) => d.id === w.discipline)!

  return (
    <article className="px-4 pt-28 pb-24 md:px-6">
      <LLink to={`/work?d=${w.discipline}`} className="label text-muted hover:text-fg">
        ← Lv.{disc.level} {t(disc.name)}
      </LLink>
      <PageHead title={w.title}>
        <p className="mt-6 max-w-2xl text-lg text-muted md:text-xl">{t(w.summary)}</p>
      </PageHead>
      <Meta
        items={[
          [t(UI.role_), t(w.role)],
          [t(UI.year), w.year],
          [t(UI.tools), w.tools.join(', ')],
          ...(w.client ? ([[t(UI.client), w.client]] as [string, string][]) : []),
        ]}
      />

      {w.video && (
        <div className="mt-12 flex flex-col items-center gap-4">
          <video
            src={w.video.preview}
            poster={w.video.poster}
            autoPlay
            muted
            loop
            playsInline
            className="max-h-[80vh] rounded-xl"
            style={{ aspectRatio: w.video.ratio }}
          />
          {w.video.url ? (
            <a href={w.video.url} target="_blank" rel="noreferrer" className="rounded-full bg-accent px-5 py-2.5 font-medium text-on-accent">
              ▶ {t(UI.watchVideo)}
            </a>
          ) : (
            <span className="label text-muted">{t(UI.videoSoon)}</span>
          )}
        </div>
      )}

      {w.embed && (
        <div className="mt-12 overflow-hidden rounded-xl border border-line">
          <iframe
            title={w.embed.title}
            src={w.embed.url}
            className="aspect-video w-full"
            allow="autoplay; fullscreen; xr-spatial-tracking"
            loading="lazy"
          />
          <p className="label p-3 text-muted">{w.embed.title} · Sketchfab</p>
        </div>
      )}

      <div className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3">
        {w.images.map((img, k) => (
          <motion.button
            key={img.src}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-5%' }}
            onClick={() => setOpen(k)}
            className="mb-4 block w-full cursor-zoom-in overflow-hidden rounded-xl bg-surface"
          >
            <img src={img.thumb} srcSet={`${img.thumb} 640w, ${img.src} 1800w`} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" width={img.w} height={img.h} alt={`${w.title} ${k + 1}`} loading="lazy" className="h-auto w-full" />
          </motion.button>
        ))}
      </div>
      <Lightbox images={w.images} index={open} onChange={setOpen} title={w.title} />

      <LLink to={`/work/${next.slug}`} className="group mt-20 flex items-end justify-between border-t border-line pt-6">
        <span className="label text-muted">{t(UI.next)}</span>
        <span className="text-3xl font-semibold tracking-tight transition-transform group-hover:-translate-x-2 md:text-6xl">{next.title} →</span>
      </LLink>
    </article>
  )
}
