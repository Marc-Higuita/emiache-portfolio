import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion'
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

const NOISE = '.:-=+*#%@0x~'

/** One letter of the title: rises in with its slice of the scroll, and goes back when scrolling up. */
function Letter({ c, p, a }: { c: string; p: MotionValue<number>; a: number }) {
  const opacity = useTransform(p, [a - 0.06, a], [0, 1])
  const y = useTransform(p, [a - 0.06, a], ['0.5em', '0em'])
  if (c === ' ') return <span> </span>
  return <motion.span style={{ opacity, y, display: 'inline-block' }}>{c}</motion.span>
}

/** The user's own ASCII self-portrait (Figma kit pose "hola"), drawn in as the page scrolls. */
function ScrollAscii({ p, reduced }: { p: MotionValue<number>; reduced: boolean }) {
  const ref = useRef<HTMLPreElement>(null)
  const [text, setText] = useState('')
  const seeds = useMemo(() => [...text].map(() => Math.random()), [text])
  useEffect(() => {
    fetch('/os/poses/ascii/hola.txt')
      .then((r) => r.text())
      .then(setText)
      .catch(() => {})
  }, [])
  const draw = (v: number) => {
    if (!ref.current || !text) return
    const q = reduced ? 2 : v * 1.25
    let out = ''
    for (let i = 0; i < text.length; i++) {
      const ch = text[i]
      if (ch === '\n' || ch === ' ') out += ch
      else if (seeds[i] < q) out += ch
      else out += seeds[i] < q + 0.18 ? NOISE[(seeds[i] * 997) % NOISE.length | 0] : ' '
    }
    ref.current.textContent = out
  }
  useMotionValueEvent(p, 'change', draw)
  useEffect(() => draw(p.get()))
  return <pre ref={ref} className="conn2-ascii" aria-hidden="true" />
}

/** Contact as a terminal window: ASCII portrait on the left, title written by the scroll, link cards listed below. */
export function Connections() {
  const t = useT()
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 90%', 'start 0%'] })
  const links = [{ name: 'Email', url: `mailto:${CONTACT_EMAIL}` }, { name: 'WhatsApp', url: '#whatsapp' }, ...SOCIALS.filter((s) => s.url)]
  const title = t(CLOSING.title)
  const n = title.length
  const bodyO = useTransform(p, [0.75, 0.9], [0, 1])
  return (
    <section id="message" ref={ref} className="net-sec conn conn2">
      <AsciiField className="conn-ascii" color="#d7ff3a" opacity={0.05} cell={16} reduced={reduced} />
      <div className="win conn2-term">
        <div className="win-title">
          <img className="ico" src={icon('terminal')} alt="" />
          <span className="t">emiache@network: ~/{t({ en: 'contact', es: 'contacto' })}</span>
          <span className="conn2-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </div>
        <div className="conn2-body">
          <ScrollAscii p={p} reduced={reduced} />
          <div className="conn2-main">
            <p className="px sec-kicker">
              <span className="sec-n">07</span> {t({ en: 'External Connections', es: 'Conexiones externas' })}
            </p>
            <p className="mono conn2-cmd">C:\EMIACHE&gt; connect --new-idea</p>
            <h2 className="conn-title conn2-title game" aria-label={title}>
              <span aria-hidden="true">
                {title.split(' ').map((w, wi, all) => {
                  const start = all.slice(0, wi).reduce((acc, x) => acc + x.length + 1, 0)
                  return (
                    <Fragment key={wi}>
                      <span className="conn2-w">
                        {[...w].map((c, i) => (
                          <Letter key={i} c={c} p={p} a={reduced ? 0 : 0.12 + ((start + i) / n) * 0.6} />
                        ))}
                      </span>{' '}
                    </Fragment>
                  )
                })}
              </span>
            </h2>
            <motion.p className="conn-body" style={reduced ? undefined : { opacity: bodyO }}>
              {t(CLOSING.body)}
            </motion.p>
            <p className="mono conn2-cmd">
              C:\EMIACHE&gt; dir /{t({ en: 'connections', es: 'conexiones' })} <span className="conn2-caret">_</span>
            </p>
            <div className="conn-grid">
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
          </div>
        </div>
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
