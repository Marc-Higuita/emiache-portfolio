import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Heat } from '../../components/Heat'
import { SceneSlot } from '../../components/SceneSlot'
import { CONTACT_EMAIL, SOCIALS, openWhatsApp } from '../../data/play'
import { useT } from '../../lib/i18n'
import { lazyPage } from '../../lib/lazyPage'
import { usePrefs, useReducedMotion } from '../../lib/prefs'
import { CLOSING } from '../copy'
import { Glyph } from '../Glyph'
import { useNear } from './shared'

const DanceScene = lazyPage(() => import('../../three/DanceScene'))

/** The closing: the whole crew dances in front of the letters, then every way to reach him, big. */
export function Connections() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const ref = useRef<HTMLElement>(null)
  const crew = useRef<HTMLDivElement>(null)
  const near = useNear(crew, '10% 0px')
  const type = useRef<HTMLDivElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const inA = useTransform(p, [0.2, 1], ['-9vw', '0vw'])
  const links = [
    { name: 'Email', url: `mailto:${CONTACT_EMAIL}`, note: CONTACT_EMAIL },
    { name: 'WhatsApp', url: '#whatsapp', note: t({ en: 'Send me a message', es: 'Escríbeme' }) },
    ...SOCIALS.filter((s) => s.url).map((s) => ({ ...s, note: t(NOTE[s.name] ?? { en: '', es: '' }) })),
  ]
  return (
    <section id="message" ref={ref} className="net-sec bye">
      <div className="bye-hot">
      <Heat light={0.28} />
      <div className="bye-top">
        <h2 className="sr-only">{t(CLOSING.title)}</h2>
        <motion.div ref={type} className="bye-type" style={reduced ? undefined : { x: inA }}>
          <Heat lines={t(CLOSING.lines).split('|')} ink={[0.03, 0.02, 0.02]} same melt={0.045} from={0.46} down wave={0.9} />
        </motion.div>
        <div className="bye-crew" ref={crew}>
          <SceneSlot poster={<img src="/studio/poster-crew.webp" alt="" />}>
            <DanceScene active={near} reduced={reduced} lines={t(CLOSING.lines).split('|')} box={type} />
          </SceneSlot>
        </div>
      </div>
      <div className="bye-say">
        <p className="bye-body">{t(CLOSING.body)}</p>
      </div>
      </div>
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
