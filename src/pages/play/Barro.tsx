import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ScrollParagraph } from '../../components/About'
import { useLang, useT, type L } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/prefs'
import { Glyph } from '../../net/Glyph'
import { fileOf, storyBeats } from './shared'

const YT = '26S9rTLD-eY'

const PAPER = '#e7e1d8'
const CLAY = '#a35f36'
const EARTH = '#241712'

const S = {
  kicker: { en: 'Immersive experience · Tairona culture', es: 'Experiencia inmersiva · Cultura tairona' },
  q1: {
    en: 'Did you know the Tairona built entire cities in the middle of the Sierra Nevada long before the Spanish arrived?',
    es: '¿Sabían que los taironas construyeron ciudades enteras en medio de la Sierra Nevada mucho antes de la llegada de los españoles?',
  },
  q2: {
    en: 'The Tairona saw nature as a sacred space, connected with their community and their spirituality.',
    es: 'Los taironas veían la naturaleza como un espacio sagrado, conectado con su comunidad y espiritualidad.',
  },
  q3: {
    en: 'Clay was essential to Tairona culture, used in daily life as much as in craft and ceremony.',
    es: 'El barro era esencial en la cultura tairona, usado tanto en la vida cotidiana como en procesos artesanales y ceremoniales.',
  },
  concept: { en: 'The concept', es: 'Concepto experiencia' },
  conceptBody: {
    en: 'The experience proposes an ascent through Tairona territory in the Sierra Nevada, divided into three levels. Climb with it.',
    es: 'La experiencia propone un ascenso por el territorio tairona en la Sierra Nevada, dividido en tres niveles. Sube con ella.',
  },
  making: { en: 'Making the experience', es: 'Creación de la experiencia' },
  makingBody: {
    en: 'Built in Unity, with each level as its own scene, then tested on Meta Quest in the lab.',
    es: 'Construida en Unity, con cada nivel como su propia escena, y probada en Meta Quest en el laboratorio.',
  },
  questCap: { en: 'Testing on Meta Quest', es: 'Probando en Meta Quest' },
  icons: { en: 'The iconography', es: 'La iconografía' },
  iconsBody: {
    en: 'Five figures drawn for the experience, in the language of Tairona goldwork and pottery: a sun crown, spirals and bands.',
    es: 'Cinco figuras dibujadas para la experiencia, en el lenguaje de la orfebrería y la cerámica tairona: corona solar, espirales y bandas.',
  },
  docs: { en: 'Full deck on Canva', es: 'Presentación completa en Canva' },
  apk: { en: 'Download for Meta Quest (.apk)', es: 'Descargar para Meta Quest (.apk)' },
  apkSoon: { en: 'APK download coming soon', es: 'Descarga del APK pronto' },
  credits: {
    en: 'Made with Medialab and Ossinissa, planned for exhibition at EAFIT University. My part: experience design in Unity, the interactions of each zone and the visual language.',
    es: 'Hecha con Medialab y Ossinissa, pensada para exhibirse en la Universidad EAFIT. Mi parte: diseño de la experiencia en Unity, las interacciones de cada zona y el lenguaje visual.',
  },
  tryOcarina: { en: 'Blow the ocarina: tap its holes', es: 'Sopla la ocarina: toca sus agujeros' },
  tryVessel: { en: 'Shape the vessel: drag across it', es: 'Moldea la vasija: arrástrala con el dedo' },
  tryDrums: { en: 'Play the drums', es: 'Toca los tambores' },
}

const ICONS: { src: string; name: L }[] = [
  { src: '/barro/icon-1.svg', name: { en: 'The painter · daily life', es: 'El pintor · vida cotidiana' } },
  { src: '/barro/icon-2.svg', name: { en: 'The potter · the vessel', es: 'El alfarero · la vasija' } },
  { src: '/barro/icon-3.svg', name: { en: 'The drummer · the festival', es: 'El tamborero · el festival' } },
  { src: '/barro/icon-4.svg', name: { en: 'The visitor · in VR', es: 'El visitante · en VR' } },
  { src: '/barro/icon-5.svg', name: { en: 'The figure · ceremony', es: 'La figura · ceremonia' } },
]

/* ---------- interactions ---------- */
export default function Barro() {
  const t = useT()
  const reduced = useReducedMotion()
  const hero = useRef<HTMLElement>(null)
  const { scrollYProgress: heroP } = useScroll({ target: hero, offset: ['start start', 'end start'] })
  const vrY = useTransform(heroP, [0, 1], ['0%', '-40%'])
  const titleScale = useTransform(heroP, [0, 1], [1, 1.25])
  const lang = useLang()
  const f = fileOf('barro-ancestral')
  const beats = storyBeats(f.story[lang], [[0], [1], [2], [3, 4]])

  return (
    <article style={{ background: PAPER, color: EARTH }}>
      {/* HERO */}
      <section ref={hero} className="relative flex min-h-dvh flex-col overflow-hidden px-4 pt-28 pb-8 md:px-6" style={{ background: EARTH, color: '#efe6da' }}>
        <div
          className="pointer-events-none absolute inset-0 opacity-30 mix-blend-overlay"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, #c98a5c 0, transparent 45%), radial-gradient(circle at 80% 80%, #6e8b4a 0, transparent 40%)' }}
        />
        <div className="relative flex items-start justify-between gap-6">
          <p className="label opacity-70">
            <span className="font-mono normal-case">{f.file}</span>
            <br />
            {t(f.type)}
          </p>
          <p className="label text-right opacity-70">
            {t(S.kicker)}
            <br />
            {t(f.tags)}
          </p>
        </div>
        <motion.img
          src="/barro/icon-4.svg"
          alt=""
          style={{ y: reduced ? 0 : vrY }}
          className="pointer-events-none absolute top-[16%] left-1/2 w-[46vw] max-w-[420px] -translate-x-1/2 opacity-90 invert"
        />
        <motion.h1
          style={{ scale: reduced ? 1 : titleScale }}
          className="relative mt-auto origin-bottom-left text-[clamp(4rem,15.5vw,15rem)] leading-[0.82] font-black tracking-[-0.055em]"
        >
          BARRO
          <br />
          ANCESTRAL
        </motion.h1>
        <div className="relative mt-6 flex justify-between gap-6">
          <div className="flex gap-2">
            {ICONS.slice(0, 3).map((i) => (
              <img key={i.src} src={i.src} alt="" className="h-10 w-10 invert md:h-12 md:w-12" />
            ))}
          </div>
          <p className="label flex items-center gap-2 self-end opacity-70">
            {t(f.hook)} <Glyph name="down" size={10} />
          </p>
        </div>
      </section>

      {/* STORY: the guide text, word by word, like a voice in the dark */}
      <section className="px-4 pt-[14vh] md:px-6">
        <p className="label" style={{ color: CLAY }}>{t(f.micro[0])}</p>
        <h2 className="mt-4 max-w-6xl text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.88] font-black tracking-tighter uppercase">{t(f.title)}</h2>
      </section>
      <section className="space-y-[16vh] px-4 py-[16vh] md:px-6">
        {beats.map((q, i) => (
          <div key={i} className={`max-w-5xl ${i % 2 === 1 ? 'md:ml-auto' : ''}`}>
            <p className="label mb-4" style={{ color: CLAY }}>
              0{i + 1} / 0{beats.length}
            </p>
            <ScrollParagraph text={q} className="text-[clamp(1.6rem,3.6vw,3.4rem)] leading-[1.1] font-semibold tracking-tight" />
          </div>
        ))}
        <p className="text-center font-mono text-sm tracking-widest uppercase opacity-60">{t(f.micro[1])}</p>
      </section>

      {/* VIDEO, right below the context */}
      <section className="px-4 pb-24 md:px-6">
        <div className="relative mx-auto aspect-video max-w-6xl overflow-hidden rounded-2xl shadow-2xl ring-1 ring-black/10">
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${YT}?rel=0`}
            title="Barro Ancestral"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
      </section>
    </article>
  )
}
