import { lazy, Suspense, useState } from 'react'
import { PlayShell, Stage } from './PlayShell'
import type { Garment } from '../../three/RackScene'
import { Lightbox } from '../../components/Lightbox'
import { useT } from '../../lib/i18n'

const RackScene = lazy(() => import('../../three/RackScene'))

const ITEMS: Garment[] = [
  { id: 'gk-pink', name: 'Goalkeeper · pink', front: '/ropa/nexos-01.webp', back: '/ropa/nexos-02.webp' },
  { id: 'retro', name: 'Retro 80s', front: '/ropa/nexos-03.webp', back: '/ropa/nexos-04.webp' },
  { id: 'gk-purple', name: 'Goalkeeper · purple', front: '/ropa/nexos-05.webp', back: '/ropa/nexos-06.webp' },
  { id: 'dt', name: 'DT (coach)', front: '/ropa/dt-01.webp' },
  { id: 'shorts', name: 'Goalkeeper shorts', front: '/ropa/nexos-07.webp', shorts: true },
]
const SHEETS = ['dt-01', 'nexos-01', 'nexos-02', 'nexos-03', 'nexos-04', 'nexos-05', 'nexos-06', 'nexos-07'].map((s) => ({
  src: `/ropa/${s}-sheet.webp`,
  thumb: `/ropa/${s}-sheet.webp`,
  w: 1200,
  h: 1200,
}))

const S = {
  hint: { en: 'Click a kit to bring it forward, click again to see the back.', es: 'Haz clic en una camiseta para acercarla y otra vez para ver la espalda.' },
  sheets: { en: 'Design sheets', es: 'Láminas de diseño' },
}

export default function NexosFC() {
  const t = useT()
  const [picked, setPicked] = useState<string | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  return (
    <PlayShell
      slug="nexos-fc"
      context={[
        {
          title: { en: 'The club', es: 'El club' },
          body: {
            en: 'Nexos FC 1987 is the football team of the Nexos newspaper. The kits mix 80s retro stripes, a tiger crest and the club’s lilac and pink.',
            es: 'Nexos FC 1987 es el equipo de fútbol del periódico Nexos. Los uniformes mezclan rayas retro de los 80, un escudo de tigre y los lilas y rosados del club.',
          },
        },
        {
          title: { en: 'The set', es: 'El set' },
          body: {
            en: 'Two goalkeeper colorways, a retro outfield shirt, a coach shirt and goalkeeper shorts, front and back.',
            es: 'Dos colorways de arquero, una camiseta retro de campo, una camiseta de DT y la pantaloneta de arquero, de frente y espalda.',
          },
        },
        {
          title: { en: 'On the web', es: 'En la web' },
          body: {
            en: 'The flat vector sheets hang on a 3D rack so you can browse them like in a shop.',
            es: 'Las láminas vectoriales planas cuelgan en una percha 3D para recorrerlas como en una tienda.',
          },
        },
      ]}
    >
      <Stage className="h-[70vh] min-h-[26rem]">
        <Suspense fallback={null}>
          <RackScene items={ITEMS} picked={picked} setPicked={setPicked} />
        </Suspense>
        <p className="label pointer-events-none absolute bottom-4 left-4 max-w-xs text-muted">{t(S.hint)}</p>
        <div className="absolute top-4 right-4 flex flex-wrap justify-end gap-1.5">
          {ITEMS.map((g) => (
            <button key={g.id} onClick={() => setPicked(picked === g.id ? null : g.id)} className={`chip backdrop-blur ${picked === g.id ? 'bg-fg text-bg' : 'bg-bg/60'}`}>
              {g.name}
            </button>
          ))}
        </div>
      </Stage>

      <h2 className="label mt-16 mb-4 text-muted">{t(S.sheets)}</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {SHEETS.map((s, k) => (
          <button key={s.src} onClick={() => setOpen(k)} className="cursor-zoom-in overflow-hidden rounded-xl">
            <img src={s.src} alt={`Kit sheet ${k + 1}`} loading="lazy" className="h-auto w-full" />
          </button>
        ))}
      </div>
      <Lightbox images={SHEETS} index={open} onChange={setOpen} title="Nexos FC 1987" />
    </PlayShell>
  )
}
