import { useParams } from 'react-router-dom'
import { Suspense } from 'react'
import { lazyPage } from '../lib/lazyPage'
import NotFound from './NotFound'

const Comuni = lazyPage(() => import('./play/Comuni'))
const Barro = lazyPage(() => import('./play/Barro'))
const Abraxas = lazyPage(() => import('./play/Abraxas'))
const PelotonSync = lazyPage(() => import('./play/PelotonSync'))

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
