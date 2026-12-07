import { useNavigate } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { useHref, useT } from '../../lib/i18n'
import FolderFloat from '../../vendor/FolderFloat'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { FILES } from '../copy'

/** Small cover per project, built from its own material. */
export function FileArt({ slug }: { slug: string }) {
  switch (slug) {
    case 'comuni':
      return (
        <div className="art art-comuni" aria-hidden="true">
          {['actuar-01', 'dibujar-02', 'escribir-01', 'ayuda-01'].map((c, i) => (
            <img key={c} src={`/comuni/cards/${c}.webp`} alt="" loading="lazy" style={{ ['--i' as string]: i }} />
          ))}
        </div>
      )
    case 'abraxas':
      return (
        <div className="art art-abraxas" aria-hidden="true">
          <span className="cut c1">SALA</span>
          <span className="cut c2">04</span>
          <span className="cut c3">recortar</span>
          <span className="cut c4">reflejar</span>
          <span className="mirror" />
        </div>
      )
    case 'pelotonsync':
      return (
        <div className="art art-peloton" aria-hidden="true">
          <svg viewBox="0 0 300 160" preserveAspectRatio="none">
            <polyline points="0,120 30,110 55,124 80,90 110,96 140,60 170,74 200,40 230,58 260,30 300,44" />
          </svg>
          <span className="px">LESS ADMIN. MORE RIDING.</span>
        </div>
      )
    case 'barro-ancestral':
      return (
        <div className="art art-barro" aria-hidden="true">
          <img src="/barro/unity-media.webp" alt="" loading="lazy" />
          <img src="/barro/icon-1.svg" alt="" className="glyph-b" />
        </div>
      )
    default:
      return null
  }
}

/** Pictures kept inside each folder: the project's own material. */
const PICS: Record<string, { src: string; en: string; es: string }[]> = {
  comuni: [
    { src: '/comuni/cards/actuar-01.webp', en: 'Act card', es: 'Carta actuar' },
    { src: '/comuni/cards/dibujar-02.webp', en: 'Draw card', es: 'Carta dibujar' },
    { src: '/comuni/guides/leo.webp', en: 'Leo, the guide', es: 'Leo, el guía' },
    { src: '/comuni/cards/escribir-01.webp', en: 'Write card', es: 'Carta escribir' },
  ],
  abraxas: [
    { src: '/files/ab-espejos.webp', en: 'Mirrors', es: 'Espejos' },
    { src: '/files/ab-libro.webp', en: 'The book', es: 'El libro' },
    { src: '/files/ab-visita.webp', en: 'The visit', es: 'La visita' },
    { src: '/files/ab-hojas.webp', en: 'Pages', es: 'Hojas' },
  ],
  pelotonsync: [
    { src: '/files/ps-inicio.webp', en: 'Home', es: 'Inicio' },
    { src: '/files/ps-rendimiento.webp', en: 'Performance', es: 'Rendimiento' },
    { src: '/files/ps-ruta.webp', en: 'Route', es: 'Ruta' },
    { src: '/files/ps-agenda.webp', en: 'Agenda', es: 'Agenda' },
  ],
  'barro-ancestral': [
    { src: '/barro/unity-baja.webp', en: 'Low zone', es: 'Zona baja' },
    { src: '/barro/hands-media.webp', en: 'Hands on clay', es: 'Manos en barro' },
    { src: '/barro/unity-alta.webp', en: 'High zone', es: 'Zona alta' },
    { src: '/barro/quest-test.webp', en: 'Quest test', es: 'Prueba en Quest' },
  ],
}

/** On touch screens a folder opens by itself while it sits in the middle of the screen. */
function ScrollOpen({ touch, children }: { touch: boolean; children: (open: boolean | undefined) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-30% 0px -30% 0px' })
  return (
    <div ref={ref} className="ffile-stage">
      {children(touch ? inView : undefined)}
    </div>
  )
}

/** Folder colours per project, from each project's own palette. */
const TINT: Record<string, { back: string; front: string; label: string }> = {
  comuni: { back: '#ff3f9e', front: '#ff7cbd', label: '#111114' },
  abraxas: { back: '#111114', front: '#2b2b33', label: '#d7ff3a' },
  pelotonsync: { back: '#4c6400', front: '#6f9000', label: '#ffffff' },
  'barro-ancestral': { back: '#7a3d22', front: '#b0603a', label: '#fff4e4' },
}

export function Files() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const nav = useNavigate()
  const href = useHref()
  const fine = typeof window !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches
  const narrow = typeof window !== 'undefined' && innerWidth < 640
  return (
    <section id="files" className="net-sec files3">
      <header className="files3-head">
        <p className="sec-kicker mono">
          <span className="sec-n">05</span> {t({ en: 'PROJECT LIBRARY', es: 'BIBLIOTECA DE PROYECTOS' })}
        </p>
        <h2 className="files3-title">
          {t({ en: 'My Creative', es: 'Mis archivos' })} <em>{t({ en: 'Files', es: 'creativos' })}</em>
        </h2>
        <p className="files3-sub">
          {fine
            ? t({ en: 'Four projects, four folders. Hover one to spill its pictures, click any to step inside.', es: 'Cuatro proyectos, cuatro carpetas. Pasa el mouse por una para ver sus imágenes y haz clic en cualquiera para entrar.' })
            : t({ en: 'Four projects, four folders. Scroll and each one opens its pictures; tap any to step inside the project.', es: 'Cuatro proyectos, cuatro carpetas. Al deslizar, cada una saca sus imágenes; toca cualquiera para entrar al proyecto.' })}
        </p>
      </header>
      <ol className="files3-grid">
        {FILES.map((f, i) => {
          const tint = TINT[f.slug] ?? TINT.abraxas
          const go = () => {
            sfx('open')
            nav(href(`/play/${f.slug}`))
          }
          const pics = PICS[f.slug] ?? []
          const items = pics.map((p, k) => ({ label: t(p), value: `p${k}`, img: p.src }))
          return (
            <motion.li
              key={f.slug}
              className={'ffile ffile-' + f.slug}
              initial={reduced ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: [0.2, 0.9, 0.2, 1.05] }}
            >
              <ScrollOpen touch={!fine}>
                {(forceOpen) => (<>
                <span className="ffile-peek" aria-hidden="true">
                  {pics.slice(0, 3).map((p, k) => (
                    <img key={p.src} src={p.src} alt="" loading="lazy" style={{ ['--k' as string]: k }} />
                  ))}
                </span>
                <FolderFloat
                  items={items}
                  label={f.name}
                  sublabel={t(f.type)}
                  trigger="hover"
                  physics={!reduced}
                  drift={reduced ? 0 : 0.6}
                  onSelect={go}
                  onFolderClick={go}
                  forceOpen={forceOpen}
                  folderColor={tint.back}
                  frontColor={tint.front}
                  labelColor={tint.label}
                  paperColor="#ffffff"
                  itemColor="#ffffff"
                  itemTextColor="#111114"
                  width={narrow ? 220 : 236}
                  height={narrow ? 150 : 164}
                  radius={16}
                  spread={narrow ? 150 : 180}
                  rowHeight={narrow ? 118 : 128}
                  lift={44}
                  openDuration={reduced ? 1 : 560}
                  bounce={0.35}
                />
                </>)}
              </ScrollOpen>
            </motion.li>
          )
        })}
      </ol>
    </section>
  )
}
