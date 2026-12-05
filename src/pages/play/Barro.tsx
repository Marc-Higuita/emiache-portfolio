import { PlayShell, Stage } from './PlayShell'
import { useT } from '../../lib/i18n'

const YT = '26S9rTLD-eY'
const CANVA = 'https://canva.link/c0zc6uns98uemwv'
/** Set when the .apk is hosted (GitHub Releases or Drive). */
const APK_URL = ''

const S = {
  docs: { en: 'Documentation (Canva)', es: 'Documentación (Canva)' },
  apk: { en: 'Download for Meta Quest (.apk)', es: 'Descargar para Meta Quest (.apk)' },
  apkSoon: { en: 'APK download coming soon', es: 'Descarga del APK pronto' },
  icons: { en: 'Iconography', es: 'Iconografía' },
}

export default function Barro() {
  const t = useT()
  return (
    <PlayShell
      slug="barro-ancestral"
      context={[
        {
          title: { en: 'Concept', es: 'Concepto' },
          body: {
            en: 'An immersive VR experience in Unity inspired by the clay of the Tairona culture, made with Medialab and Ossinissa.',
            es: 'Una experiencia inmersiva en VR hecha en Unity, inspirada en el barro de la cultura Tairona, con Medialab y Ossinissa.',
          },
        },
        {
          title: { en: 'My role', es: 'Mi rol' },
          body: {
            en: 'Experience design: the journey, the interactions and the visual language, including the iconography below.',
            es: 'Diseño de la experiencia: el recorrido, las interacciones y el lenguaje visual, incluida la iconografía de abajo.',
          },
        },
        {
          title: { en: 'Where', es: 'Dónde' },
          body: { en: 'Planned for exhibition at EAFIT University.', es: 'Pensada para exhibirse en la Universidad EAFIT.' },
        },
      ]}
    >
      <Stage className="aspect-video">
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${YT}?rel=0`}
          title="Barro Ancestral VR"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </Stage>
      <div className="mt-6 flex flex-wrap gap-2">
        <a href={CANVA} target="_blank" rel="noreferrer" className="rounded-full border border-line px-5 py-2.5 hover:bg-fg hover:text-bg">
          {t(S.docs)} ↗
        </a>
        {APK_URL ? (
          <a href={APK_URL} className="rounded-full bg-accent px-5 py-2.5 font-medium text-on-accent">
            ⬇ {t(S.apk)}
          </a>
        ) : (
          <span className="rounded-full border border-dashed border-line px-5 py-2.5 text-muted">{t(S.apkSoon)}</span>
        )}
      </div>
      <h2 className="label mt-16 mb-4 text-muted">{t(S.icons)}</h2>
      <div className="grid grid-cols-3 gap-4 md:grid-cols-5">
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="rounded-xl bg-[#f3e9dc] p-4 transition-transform hover:-rotate-3">
            <img src={`/barro/icon-${n}.svg`} alt={`Barro icon ${n}`} loading="lazy" className="h-auto w-full" />
          </div>
        ))}
      </div>
    </PlayShell>
  )
}
