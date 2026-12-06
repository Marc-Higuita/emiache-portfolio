import { useLang } from '../lib/i18n'
import { CONTACT_EMAIL, SOCIALS } from '../data/play'

export function Footer(){
  const es=useLang()==='es'
  return <footer id="contact" className="network-contact">
    <div className="contact-envelope"><div className="contact-stamp"><img src="/kit/pixel-mail.png" alt=""/><img src="/brand/symbol.svg" alt=""/></div>
      <span className="micro">{es?'Para Marco Emilio Higuita':'To Marco Emilio Higuita'}</span>
      <h2>{es?'Bandeja de entrada':'Inbox'}</h2>
      <a className="contact-address" href={'mailto:'+CONTACT_EMAIL}>{CONTACT_EMAIL} ↗</a>
    </div>
    <div className="contact-signoff"><span>© {new Date().getFullYear()} Emiache.net</span><nav aria-label={es?'Enlaces de perfil':'Profile links'}>{SOCIALS.filter(s=>s.url).map(s=><a href={s.url} target="_blank" rel="noreferrer" key={s.name}>{s.name} ↗</a>)}</nav></div>
  </footer>
}
