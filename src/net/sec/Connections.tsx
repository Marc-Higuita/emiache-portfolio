import { motion } from 'framer-motion'
import { useT, type L } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { CONTACT_EMAIL, SOCIALS, openWhatsApp } from '../../data/play'
import { CLOSING } from '../copy'
import { Glyph } from '../Glyph'
import { icon } from '../Window'
import { useCycle } from './shared'
import { AsciiField } from '../AsciiField'

const ICON: Record<string, string> = {
  Instagram: 'social-instagram',
  Behance: 'social-behance',
  LinkedIn: 'social-linkedin',
  Sketchfab: 'cubo-3d',
  WhatsApp: 'social-whatsapp',
  Email: 'social-mail',
}
const STATUS: L[] = [{ en: 'Online', es: 'En línea' }, { en: 'Connected', es: 'Conectado' }, { en: 'Online', es: 'En línea' }, { en: 'Ping 1ms', es: 'Ping 1ms' }, { en: 'Connected', es: 'Conectado' }]
const short = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/^mailto:/, '').replace(/\/$/, '').slice(0, 34)

/** Only networks with a real link are listed; empty entries in SOCIALS stay hidden until the user sends them. */
export function Connections() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const links = [{ name: 'Email', url: `mailto:${CONTACT_EMAIL}` }, { name: 'WhatsApp', url: '#whatsapp' }, ...SOCIALS.filter((s) => s.url)]
  return (
    <section id="message" className="net-sec conn">
      <AsciiField className="conn-ascii" color="#d7ff3a" opacity={0.06} cell={16} reduced={reduced} />
      <div className="conn-head">
        <p className="px sec-kicker">
          <span className="sec-n">07</span> {t({ en: 'External Connections', es: 'Conexiones externas' })}
        </p>
        <h2 className="conn-title game">{t(CLOSING.title)}</h2>
        <p className="conn-body">{t(CLOSING.body)}</p>
        <div className="conn-ctas">
        <a className="gel conn-hi" href={`mailto:${CONTACT_EMAIL}`} onClick={() => sfx('confirm')}>
          <img src={icon('mail', 'gel')} alt="" /> {t(CLOSING.hi)}
        </a>
        <button
          type="button"
          className="gel conn-hi conn-wa"
          onClick={() => {
            sfx('confirm')
            openWhatsApp()
          }}
        >
          <img src={icon('social-whatsapp', 'gel')} alt="" /> WhatsApp
        </button>
        </div>
      </div>
      <div className="conn-grid">
        <p className="px conn-sub">{t({ en: 'Add me to your network.', es: 'Agrégame a tu red.' })}</p>
        {links.map((l, i) => (
          <motion.a
            key={l.name}
            href={l.url}
            target={l.url.startsWith('mailto:') || l.url.startsWith('#') ? undefined : '_blank'}
            rel="noreferrer"
            className="win conn-win"
            initial={reduced ? false : { opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.07 }}
            onMouseEnter={() => sfx('hover')}
            onClick={(e) => {
              if (l.name !== 'WhatsApp') return
              e.preventDefault()
              sfx('confirm')
              openWhatsApp()
            }}
          >
            <span className="win-title">
              <img className="ico" src={icon(ICON[l.name] ?? 'web')} alt="" />
              <span className="t">{l.name.toLowerCase()}.lnk</span>
              <Glyph name="ext" size={9} />
            </span>
            <span className="conn-row">
              <img src={icon(ICON[l.name] ?? 'web', 'gel')} alt="" className="conn-ico" />
              <span>
                <b>{l.name}</b>
                <span className="mono">{l.name === 'WhatsApp' ? t({ en: 'Send me a message', es: 'Escríbeme un mensaje' }) : short(l.url)}</span>
              </span>
              <span className="net-chip conn-chip">
                <span className="led" aria-hidden="true" /> {t(STATUS[i % STATUS.length])}
              </span>
            </span>
          </motion.a>
        ))}
      </div>
    </section>
  )
}

const FOOT: L[] = [
  { en: 'EMIACHE NETWORK — CONNECTION ESTABLISHED.', es: 'EMIACHE NETWORK — CONEXIÓN ESTABLECIDA.' },
  { en: 'Made by EMIACHE. Powered by curiosity.', es: 'Hecho por EMIACHE. Impulsado por la curiosidad.' },
  { en: 'End of page. Not of ideas.', es: 'Fin de la página. No de las ideas.' },
  { en: 'System status: Still creating.', es: 'Estado del sistema: sigo creando.' },
]

/** Compact status bar that closes the page. */
export function StatusFooter() {
  const t = useT()
  const reduced = useReducedMotion()
  const k = useCycle(FOOT.length, 3200, reduced)
  return (
    <footer className="sbar">
      <span className="sbar-logo game">{'><(((°>'} EMIACHE</span>
      <span className="sbar-cell">
        <span className="led" aria-hidden="true" /> {t(FOOT[0])}
      </span>
      <span className="sbar-cell sbar-cycle" aria-live="off">
        {t(FOOT[1 + (k % (FOOT.length - 1))])}
      </span>
      <span className="sbar-cell px">
        {t({ en: 'Design, 3D & code', es: 'Diseño, 3D y código' })}: Marco Emilio Higuita
      </span>
      <span className="sbar-cell px">© {new Date().getFullYear()}</span>
      <p className="sbar-thanks">{t(CLOSING.thanks)}</p>
    </footer>
  )
}
