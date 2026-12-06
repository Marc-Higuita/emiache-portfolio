import { useParams } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { PLAY } from '../data/play'
import { PlayCard } from '../components/BonusStages'
import { PageHead } from '../components/PageHead'
import { UI, useT } from '../lib/i18n'
import NotFound from './NotFound'

const Comuni = lazy(() => import('./play/Comuni'))
const TresCordilleras = lazy(() => import('./play/TresCordilleras'))
const NexosFC = lazy(() => import('./play/NexosFC'))
const Barro = lazy(() => import('./play/Barro'))
const Abraxas = lazy(() => import('./play/Abraxas'))
const PelotonSync = lazy(() => import('./play/PelotonSync'))

export function PlayIndex() {
  const t = useT()
  return (
    <div className="px-4 pt-28 pb-24 md:px-6">
      <PageHead kicker={`★ ${t(UI.bonusStages)}`} title={t(UI.play)}>
        <p className="mt-6 max-w-2xl text-lg text-muted md:text-xl">{t(UI.bonusIntro)}</p>
      </PageHead>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PLAY.map((p, i) => (
          <PlayCard key={p.slug} slug={p.slug} index={i} />
        ))}
      </div>
    </div>
  )
}

export function PlayProject() {
  const { slug } = useParams()
  const page = (() => {
    switch (slug) {
      case 'comuni':
        return <Comuni />
      case 'tres-cordilleras':
        return <TresCordilleras />
      case 'nexos-fc':
        return <NexosFC />
      case 'barro-ancestral':
        return <Barro />
      case 'abraxas':
        return <Abraxas />
      case 'pelotonsync':
        return <PelotonSync />
      default:
        return <NotFound />
    }
  })()
  return <Suspense fallback={<div className="min-h-dvh" />}>{page}</Suspense>
}
