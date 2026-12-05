import { lazy, Suspense, useRef, type ReactNode } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { PLAY } from '../../data/play'
import { LLink, UI, useT, type L } from '../../lib/i18n'

const BottleStage = lazy(() => import('../../three/BottleStage'))

const C: Record<string, L> = {
  sides: { en: 'One bottle, two faces', es: 'Una botella, dos caras' },
  sidesBody: {
    en: 'The front is a character: a man wrapped in smoke, painted with loose, loud strokes. Turn it around and the brand takes over: a big 3, the name, and a mountain line drawn by hand.',
    es: 'El frente es un personaje: un hombre envuelto en humo, pintado con trazos sueltos y ruidosos. Al girarla, la marca toma el control: un 3 grande, el nombre y una línea de montañas dibujada a mano.',
  },
  uv: { en: 'Painted on the UV map', es: 'Pintada sobre el mapa UV' },
  uvBody: {
    en: 'Instead of designing a flat label and wrapping it, the whole surface was painted directly on the unwrapped UV layout in Photoshop, so the art runs around the glass, up the neck and into the drips.',
    es: 'En vez de diseñar una etiqueta plana y envolverla, toda la superficie se pintó directamente sobre el mapa UV desplegado en Photoshop. Así el arte recorre el vidrio, sube por el cuello y se mete en los chorreados.',
  },
  model: { en: 'Built light for the web', es: 'Construida liviana para la web' },
  modelBody: {
    en: 'Modeled in Maya and exported for the browser: one mesh, clean UVs, about two thousand triangles. It loads in an instant and spins at full frame rate, even on a phone.',
    es: 'Modelada en Maya y exportada para el navegador: una sola malla, UV limpias y unos dos mil triángulos. Carga al instante y gira a máxima fluidez, incluso en un celular.',
  },
  play: { en: 'Your turn: grab it and spin it.', es: 'Tu turno: agárrala y gírala.' },
}

function Chapter({ n, title, body, side, children }: { n: string; title: string; body: string; side: 'left' | 'right'; children?: ReactNode }) {
  return (
    <section className={`relative z-20 flex min-h-[120vh] items-center px-4 md:px-6 ${side === 'right' ? 'md:justify-end' : ''}`}>
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ margin: '-25%' }}
        transition={{ type: 'spring', stiffness: 90, damping: 20 }}
        className="max-w-xl rounded-3xl bg-black/25 p-6 backdrop-blur-sm md:bg-transparent md:p-0 md:backdrop-blur-none"
      >
        <p className="label opacity-70">{n}</p>
        <h2 className="mt-3 text-[clamp(2.6rem,5.5vw,5.5rem)] leading-[0.9] font-semibold tracking-tighter">{title}</h2>
        <p className="mt-5 text-lg leading-snug md:text-2xl">{body}</p>
        {children}
      </motion.div>
    </section>
  )
}

export default function TresCordilleras() {
  const t = useT()
  const root = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: root, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 24 })
  // the bottle travels: centre → right → left → right → centre
  const x = useTransform(progress, [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1], ['0vw', '0vw', '24vw', '24vw', '-24vw', '-24vw', '0vw', '0vw'])
  const scale = useTransform(progress, [0, 0.12, 0.88, 1], [1.1, 0.95, 0.95, 1.25])
  const bg = useTransform(progress, [0, 0.25, 0.45, 0.6, 0.8, 1], ['#c2410c', '#c2410c', '#f4e4d0', '#1b0f0a', '#1b0f0a', '#e8590c'])
  const fg = useTransform(progress, [0.35, 0.4, 0.55, 0.6], ['#ffffff', '#2a160d', '#2a160d', '#ffffff'])
  const p = PLAY.find((x) => x.slug === 'tres-cordilleras')!
  const next = PLAY[(PLAY.indexOf(p) + 1) % PLAY.length]

  return (
    <motion.article ref={root} style={{ background: bg, color: fg, clipPath: "inset(0)" }} className="relative">
      {/* the bottle floats above everything on this page */}
      <motion.div style={{ x, scale }} className="pointer-events-none fixed inset-x-0 top-0 z-10 mx-auto h-dvh w-full md:w-[46vw]">
        <div className="pointer-events-auto h-full">
          <Suspense fallback={null}>
            <BottleStage progress={progress} />
          </Suspense>
        </div>
      </motion.div>

      {/* hero */}
      <section className="relative flex h-dvh flex-col justify-between overflow-hidden px-4 pt-28 pb-8 md:px-6">
        <p className="label relative z-20 opacity-80">
          ★ {t(p.kind)} · {p.year} · {t(p.role)}
        </p>
        <h1 aria-label="3 Cordilleras" className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[13vw] leading-[0.8] font-black tracking-tighter whitespace-nowrap text-white/90 mix-blend-overlay">
          3 CORDILLERAS
        </h1>
        <div className="relative z-20 flex items-end justify-between gap-6">
          <p className="max-w-sm text-xl">{t(p.tagline)}</p>
          <p className="label opacity-80">↓ {t(UI.dragToRotate)}</p>
        </div>
      </section>

      <Chapter n="01" title={t(C.sides)} body={t(C.sidesBody)} side="left" />
      <Chapter n="02" title={t(C.uv)} body={t(C.uvBody)} side="left">
        <motion.img
          src="/models/beer-uv.webp"
          alt="UV texture"
          initial={{ rotate: -8, y: 40, opacity: 0 }}
          whileInView={{ rotate: -3, y: 0, opacity: 1 }}
          viewport={{ once: true }}
          className="mt-8 w-full max-w-md rounded-xl shadow-2xl"
        />
      </Chapter>
      <Chapter n="03" title={t(C.model)} body={t(C.modelBody)} side="right">
        <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-current/30 pt-5">
          {[
            ['2,142', { en: 'triangles', es: 'triángulos' }],
            ['1', { en: 'mesh', es: 'malla' }],
            ['0.9 MB', { en: 'with texture', es: 'con textura' }],
          ].map(([k, v]) => (
            <div key={k as string}>
              <dt className="text-3xl font-semibold md:text-4xl">{k as string}</dt>
              <dd className="label opacity-70">{t(v as L)}</dd>
            </div>
          ))}
        </dl>
        <p className="label mt-4 opacity-70">Maya · Photoshop · Three.js</p>
      </Chapter>
      <section className="relative z-20 flex h-[140vh] items-end justify-center px-4 pb-24 md:px-6">
        <h2 className="text-center text-[clamp(2.4rem,6vw,6rem)] leading-[0.9] font-semibold tracking-tighter [text-shadow:0_4px_30px_rgb(0_0_0/0.35)]">{t(C.play)}</h2>
      </section>

      <LLink to={`/play/${next.slug}`} className="relative z-20 flex items-end justify-between bg-black px-4 py-16 text-white md:px-6">
        <span className="label text-white/60">{t(UI.next)}</span>
        <span className="text-3xl font-semibold tracking-tight md:text-7xl">{next.title} →</span>
      </LLink>
    </motion.article>
  )
}
