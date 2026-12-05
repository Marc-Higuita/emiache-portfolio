import { lazy, Suspense } from 'react'
import { PlayShell, Stage } from './PlayShell'
import { UI, useT } from '../../lib/i18n'

const BeerScene = lazy(() => import('../../three/BeerScene'))

export default function TresCordilleras() {
  const t = useT()
  return (
    <PlayShell
      slug="tres-cordilleras"
      context={[
        {
          title: { en: 'The brief', es: 'El encargo' },
          body: {
            en: 'A bottle and label for 3 Cordilleras, a Colombian craft beer, built to be shown in 3D rather than in a flat mockup.',
            es: 'Botella y etiqueta para 3 Cordilleras, cerveza artesanal colombiana, pensadas para mostrarse en 3D y no en un mockup plano.',
          },
        },
        {
          title: { en: 'Modeling', es: 'Modelado' },
          body: {
            en: 'Modeled in Maya at about 2,100 triangles so it loads instantly on the web, with clean UVs for the label.',
            es: 'Modelada en Maya con unos 2.100 triángulos para que cargue al instante en la web, con UV limpias para la etiqueta.',
          },
        },
        {
          title: { en: 'Label', es: 'Etiqueta' },
          body: {
            en: 'An illustrated character label painted directly on the UV layout in Photoshop.',
            es: 'Una etiqueta ilustrada con personaje, pintada directamente sobre el mapa UV en Photoshop.',
          },
        },
      ]}
    >
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <Stage className="h-[70vh] min-h-[28rem]">
          <Suspense fallback={null}>
            <BeerScene label={t(UI.loading)} />
          </Suspense>
          <p className="label pointer-events-none absolute bottom-4 left-4 text-muted">↻ {t(UI.dragToRotate)}</p>
        </Stage>
        <Stage className="flex items-center justify-center p-6">
          <figure>
            <img src="/models/beer-uv.webp" alt="UV texture of the bottle label" loading="lazy" className="h-auto w-full" />
            <figcaption className="label mt-3 text-muted">UV texture · 2048 px</figcaption>
          </figure>
        </Stage>
      </div>
    </PlayShell>
  )
}
