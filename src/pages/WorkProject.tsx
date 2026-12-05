import { useParams } from 'react-router-dom'
import { WORK } from '../data/work'
import { LLink, UI, useT } from '../lib/i18n'
import { Chapter } from '../components/exhibit/Chapter'
import NotFound from './NotFound'

export default function WorkProject() {
  const { slug } = useParams()
  const t = useT()
  const i = WORK.findIndex((w) => w.slug === slug)
  if (i < 0) return <NotFound />
  const w = WORK[i]
  const next = WORK[(i + 1) % WORK.length]
  return (
    <article>
      <div className="pt-16">
        <Chapter w={w} tone="paper" layout={w.layout === 'deck' || w.layout === 'spread' ? 'bento' : w.layout} />
      </div>
      <LLink to={`/work/${next.slug}`} className="tone-deep group flex items-end justify-between px-4 py-16 md:px-6">
        <span className="label text-muted">{t(UI.next)}</span>
        <span className="text-3xl font-semibold tracking-tight transition-transform group-hover:-translate-x-2 md:text-7xl">{next.title} →</span>
      </LLink>
    </article>
  )
}
