import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LLink, useHref, useT } from '../../lib/i18n'
import FolderFloat from '../../vendor/FolderFloat'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { FILES } from '../copy'
import { Glyph } from '../Glyph'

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
          <span className="sec-n">05</span> PROJECT LIBRARY
        </p>
        <h2 className="files3-title">
          My Creative <em>Files</em>
        </h2>
        <p className="files3-sub">
          {fine
            ? t({ en: 'Four projects, four folders. Hover one to spill what is inside, then pick a note to step in.', es: 'Cuatro proyectos, cuatro carpetas. Pasa el mouse por una para ver lo que guarda y elige una nota para entrar.' })
            : t({ en: 'Four projects, four folders. Tap one to spill what is inside, then pick a note to step in.', es: 'Cuatro proyectos, cuatro carpetas. Toca una para ver lo que guarda y elige una nota para entrar.' })}
        </p>
      </header>
      <ol className="files3-grid">
        {FILES.map((f, i) => {
          const tint = TINT[f.slug] ?? TINT.abraxas
          const go = () => {
            sfx('open')
            nav(href(`/play/${f.slug}`))
          }
          const items = [
            { label: t({ en: 'Open project', es: 'Abrir proyecto' }), value: 'open' },
            ...f.actions.map((a, k) => ({ label: t(a), value: `a${k}` })),
            ...t(f.tags)
              .split('/')
              .map((s, k) => ({ label: s.trim(), value: `t${k}` })),
          ]
          return (
            <motion.li
              key={f.slug}
              className={'ffile ffile-' + f.slug}
              initial={reduced ? false : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: [0.2, 0.9, 0.2, 1.05] }}
            >
              <div className="ffile-stage">
                <span className="ffile-peek" aria-hidden="true">
                  <FileArt slug={f.slug} />
                </span>
                <FolderFloat
                  items={items}
                  label={f.file}
                  sublabel={t(f.type)}
                  trigger={fine ? 'hover' : 'click'}
                  physics={!reduced}
                  drift={reduced ? 0 : 0.6}
                  onSelect={go}
                  folderColor={tint.back}
                  frontColor={tint.front}
                  labelColor={tint.label}
                  paperColor="#ffffff"
                  itemColor="#ffffff"
                  itemTextColor="#111114"
                  width={narrow ? 220 : 236}
                  height={narrow ? 150 : 164}
                  radius={16}
                  spread={narrow ? 150 : 170}
                  lift={22}
                  openDuration={reduced ? 1 : 560}
                  bounce={0.35}
                />
              </div>
              <div className="ffile-info">
                <p className="ffile-hook">{t(f.hook)}</p>
                <p className="ffile-short">{t(f.short)}</p>
                <p className="ffile-meta mono">
                  <span>{f.name}</span>
                  <LLink to={`/play/${f.slug}`} className="gel sm" onClick={() => sfx('open')}>
                    {t({ en: 'Open', es: 'Abrir' })} <Glyph name="right" size={10} />
                  </LLink>
                </p>
              </div>
            </motion.li>
          )
        })}
      </ol>
    </section>
  )
}
