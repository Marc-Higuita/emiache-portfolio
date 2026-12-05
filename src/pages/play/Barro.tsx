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
  hook: {
    en: 'The Tairona built whole cities in the Sierra Nevada long before the Spanish arrived. They saw nature as a sacred space, tied to community and spirit, and clay was everywhere: in daily life, in craft and in ceremony.',
    es: 'Los Taironas construyeron ciudades enteras en la Sierra Nevada mucho antes de la llegada de los españoles. Veían la naturaleza como un espacio sagrado, conectado con su comunidad y su espiritualidad, y el barro estaba en todo: en la vida cotidiana, en la artesanía y en las ceremonias.',
  },
  ascent: { en: 'An ascent in three levels', es: 'Un ascenso en tres niveles' },
}

const ZONES = [
  {
    n: '01',
    name: { en: 'Lower zone', es: 'Zona baja' },
    theme: { en: 'Daily life', es: 'Vida cotidiana' },
    body: {
      en: 'Explore Tairona homes in the Sierra Nevada and pick up vessels and ocarinas to understand how they lived the territory.',
      es: 'Explora viviendas taironas en la Sierra Nevada e interactúa con vasijas y ocarinas para entender su forma de habitar el territorio.',
    },
  },
  {
    n: '02',
    name: { en: 'Middle zone', es: 'Zona media' },
    theme: { en: 'Craft & ceremony', es: 'Artesanía y ceremonia' },
    body: {
      en: 'Discover masks and the use of gold, and shape a vessel yourself in a small interaction.',
      es: 'Descubre máscaras y el uso del oro, y participa en una mini interacción para entender la creación de una vasija.',
    },
  },
  {
    n: '03',
    name: { en: 'Upper zone', es: 'Zona alta' },
    theme: { en: 'Community & celebration', es: 'Comunidad y fiesta' },
    body: {
      en: 'Reach the central plaza during the Maize Festival and play the drums.',
      es: 'Llega a la plaza central durante el Festival del Maíz e interactúa con los tambores y sus sonidos.',
    },
  },
]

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
            en: 'Experience design in Unity: the ascent through the Tairona territory, the interactions in each zone and the visual language, including the iconography.',
            es: 'Diseño de la experiencia en Unity: el ascenso por el territorio tairona, las interacciones de cada zona y el lenguaje visual, incluida la iconografía.',
          },
        },
        {
          title: { en: 'Where', es: 'Dónde' },
          body: { en: 'Planned for exhibition at EAFIT University.', es: 'Pensada para exhibirse en la Universidad EAFIT.' },
        },
      ]}
    >
      <p className="mb-10 max-w-3xl text-xl leading-relaxed md:text-2xl">{t(S.hook)}</p>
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
      <h2 className="mt-20 mb-6 text-3xl font-semibold tracking-tight md:text-5xl">{t(S.ascent)}</h2>
      <ol className="grid gap-4 md:grid-cols-3">
        {ZONES.map((z, i) => (
          <li key={z.n} className="relative overflow-hidden rounded-2xl border border-line p-6" style={{ background: `color-mix(in srgb, #9a5b34 ${20 + i * 25}%, transparent)` }}>
            <span className="label text-muted">Lv.{z.n}</span>
            <img src={`/barro/icon-${i + 1}.svg`} alt="" className="absolute -top-2 -right-2 w-24 opacity-30" loading="lazy" />
            <h3 className="mt-6 text-2xl font-semibold tracking-tight">{t(z.name)}</h3>
            <p className="label mt-1 text-accent">{t(z.theme)}</p>
            <p className="mt-4 leading-relaxed text-muted">{t(z.body)}</p>
          </li>
        ))}
      </ol>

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
