import type { ReactNode } from 'react'
import { PLAY } from '../../data/play'
import { LLink, UI, useT, type L } from '../../lib/i18n'
import { Meta, PageHead } from '../../components/PageHead'

export function PlayShell({ slug, children, context }: { slug: string; children: ReactNode; context?: { title: L; body: L }[] }) {
  const t = useT()
  const i = PLAY.findIndex((p) => p.slug === slug)
  const p = PLAY[i]
  const next = PLAY[(i + 1) % PLAY.length]
  return (
    <article className="px-4 pt-28 pb-24 md:px-6">
      <LLink to="/play" className="label text-muted hover:text-fg">
        ← ★ {t(UI.bonusStages)}
      </LLink>
      <PageHead title={p.title} kicker={t(p.kind)}>
        <p className="mt-6 max-w-2xl text-lg text-muted md:text-xl">{t(p.tagline)}</p>
      </PageHead>
      <Meta
        items={[
          [t(UI.role_), t(p.role)],
          [t(UI.year), p.year],
          [t(UI.tools), p.tools.join(', ')],
        ]}
      />
      <div className="mt-12">{children}</div>
      {context && (
        <section className="mt-20 grid gap-8 md:grid-cols-3">
          {context.map((c) => (
            <div key={c.title.en} className="border-t border-line pt-4">
              <h2 className="label text-accent">{t(c.title)}</h2>
              <p className="mt-3 leading-relaxed text-muted">{t(c.body)}</p>
            </div>
          ))}
        </section>
      )}
      <LLink to={`/play/${next.slug}`} className="group mt-20 flex items-end justify-between border-t border-line pt-6">
        <span className="label text-muted">{t(UI.next)}</span>
        <span className="text-3xl font-semibold tracking-tight transition-transform group-hover:-translate-x-2 md:text-6xl">{next.title} →</span>
      </LLink>
    </article>
  )
}

export function Stage({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`relative overflow-hidden rounded-2xl border border-line bg-surface ${className}`}>{children}</div>
}
