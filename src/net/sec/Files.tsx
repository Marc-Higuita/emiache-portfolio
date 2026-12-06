import { motion } from 'framer-motion'
import { LLink, useT } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { FILES } from '../copy'
import { Glyph } from '../Glyph'
import { icon, Window } from '../Window'
import { SectionHead } from './shared'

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

export function Files() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  return (
    <section id="files" className="net-sec files2">
      <SectionHead n="05" kicker="PROJECT LIBRARY" title="My Creative Files" />
      <Window title="C:\EMIACHE\Creative Files" icon={icon('carpeta')} bodyClass="lib-body" status={[`${FILES.length} ${t({ en: 'files', es: 'archivos' })}`, t({ en: 'Open a file to step inside.', es: 'Abre un archivo para entrar.' })]}>
        <div className="lib-head px" aria-hidden="true">
          <span>{t({ en: 'Name', es: 'Nombre' })}</span>
          <span>{t({ en: 'Project', es: 'Proyecto' })}</span>
          <span>{t({ en: 'Type', es: 'Tipo' })}</span>
          <span />
        </div>
        <ol className="lib">
          {FILES.map((f, i) => (
            <motion.li
              key={f.slug}
              className={'lib-row lib-' + f.slug}
              initial={reduced ? false : { opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
            >
              <LLink to={`/play/${f.slug}`} className="lib-link" onClick={() => sfx('open')}>
                <span className="lib-thumb">
                  <FileArt slug={f.slug} />
                </span>
                <span className="lib-name">
                  <span className="mono lib-file">{f.file}</span>
                  <b className="lib-hook">{t(f.hook)}</b>
                </span>
                <span className="lib-desc">
                  <b>{f.name}</b>
                  <span>{t(f.short)}</span>
                </span>
                <span className="lib-type px">
                  {t(f.type)}
                  <i>{t(f.tags)}</i>
                </span>
                <span className="gel sm lib-open">
                  {t({ en: 'Open', es: 'Abrir' })} <Glyph name="right" size={10} />
                </span>
              </LLink>
            </motion.li>
          ))}
        </ol>
      </Window>
    </section>
  )
}
