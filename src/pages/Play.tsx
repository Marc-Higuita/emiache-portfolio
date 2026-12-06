import { useParams } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import NotFound from './NotFound'

const Comuni = lazy(() => import('./play/Comuni'))
const Barro = lazy(() => import('./play/Barro'))
const Abraxas = lazy(() => import('./play/Abraxas'))
const PelotonSync = lazy(() => import('./play/PelotonSync'))

export function PlayProject() {
  const { slug } = useParams()
  const page = (() => {
    switch (slug) {
      case 'comuni':
        return <Comuni />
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
