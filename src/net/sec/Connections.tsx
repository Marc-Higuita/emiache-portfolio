import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Heat } from '../../components/Heat'
import { Frames } from '../../components/Frames'
import { CONTACT_EMAIL, SOCIALS, openWhatsApp } from '../../data/play'
import { BEAR, LAYERS } from '../../data/studio'
import { useT } from '../../lib/i18n'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { CLOSING } from '../copy'
import { Glyph } from '../Glyph'

/** The closing: the bear says goodbye between the letters, then every way to reach him, big. */
export function Connections() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const up = useTransform(p, [0.2, 1], ['34%', '0%'])
  const inA = useTransform(p, [0.2, 1], ['-9vw', '0vw'])
  const links = [
    { name: 'Email', url: `mailto:${CONTACT_EMAIL}`, note: CONTACT_EMAIL },
    { name: 'WhatsApp', url: '#whatsapp', note: t({ en: 'Send me a message', es: 'Escríbeme' }) },
    ...SOCIALS.filter((s) => s.url).map((s) => ({ ...s, note: t(NOTE[s.name] ?? { en: '', es: '' }) })),
  ]
  return (
    <section id="message" ref={ref} className="net-sec bye">
      <div className="bye-top">
        <h2 className="sr-only">{t(CLOSING.title)}</h2>
        <Heat light={0.28} />
        <motion.div className="bye-type" style={reduced ? undefined : { x: inA }}>
          <Heat lines={t(CLOSING.lines).split('|')} ink={[0.03, 0.02, 0.02]} same melt={0.045} from={0.46} down wave={0.9} />
        </motion.div>
        <motion.div className="bye-bear" style={{ aspectRatio: `${LAYERS.bear.pw} / ${LAYERS.bear.ph}`, ...(reduced ? {} : { y: up }) }}>
          <Frames urls={BEAR} still={0} index={(ms) => (reduced ? 0 : ms / 110)} width={LAYERS.bear.pw} height={LAYERS.bear.ph} />
        </motion.div>
      </div>
      <p className="bye-body">{t(CLOSING.body)}</p>
      <ul className="bye-links">
        {links.map((l) => (
          <li key={l.name}>
            <a
              href={l.url}
              target={/^(mailto:|#)/.test(l.url) ? undefined : '_blank'}
              rel="noreferrer"
              onMouseEnter={() => sfx('hover')}
              onClick={(e) => {
                if (l.name !== 'WhatsApp') return
                e.preventDefault()
                sfx('confirm')
                openWhatsApp()
              }}
            >
              <b>{l.name}</b>
              <span className={l.name === 'Email' ? undefined : 'slant'}>{l.note}</span>
              <Glyph name="ext" size={22} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

const NOTE: Record<string, { en: string; es: string }> = {
  Instagram: { en: 'Day to day', es: 'El día a día' },
  Behance: { en: 'Full projects', es: 'Proyectos completos' },
  LinkedIn: { en: 'Work', es: 'Trabajo' },
  Sketchfab: { en: '3D models', es: 'Modelos 3D' },
}

export function StatusFooter() {
  const t = useT()
  return (
    <footer className="end">
      <p>{t(CLOSING.thanks)}</p>
      <p>{t({ en: 'Design, 3D and code by Marco Emilio Higuita', es: 'Diseño, 3D y código por Marco Emilio Higuita' })}</p>
      <p>{new Date().getFullYear()}</p>
    </footer>
  )
}
