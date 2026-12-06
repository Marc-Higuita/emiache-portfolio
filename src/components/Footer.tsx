import { Logo } from './Logo'
import { FishGlyph } from './Fish'
import { CONTACT_EMAIL, SOCIALS } from '../data/play'
import { UI, useT } from '../lib/i18n'

export function Footer() {
  const t = useT()
  return (
    <footer id="contact" className="tone-pop relative overflow-hidden px-4 pt-20 pb-8 md:px-6">
      <p className="label text-muted">{t(UI.contact)}</p>
      <h2 className="mt-3 max-w-4xl text-4xl font-semibold tracking-tight text-balance md:text-7xl">{t(UI.sayHi)}</h2>
      <div className="mt-10 flex flex-wrap items-center gap-3">
        {CONTACT_EMAIL ? (
          <a href={`mailto:${CONTACT_EMAIL}`} className="rounded-full bg-accent px-6 py-3 font-medium text-on-accent hover:opacity-90">
            {CONTACT_EMAIL}
          </a>
        ) : (
          <span className="rounded-full border border-dashed border-line px-6 py-3 text-muted">email@pending</span>
        )}
        {SOCIALS.filter(s=>s.url).map((s) =>
          s.url ? (
            <a key={s.name} href={s.url} target="_blank" rel="noreferrer" className="chip hover:bg-fg hover:text-bg">
              {s.name} ↗
            </a>
          ) : (
            <span key={s.name} className="chip opacity-50" title="link pending">
              {s.name}
            </span>
          ),
        )}
      </div>
      <div className="mt-24 flex items-end justify-between gap-6">
        <div className="flex items-center gap-3">
          <Logo className="size-10" />
          <span className="label text-muted">© {new Date().getFullYear()} Marco “Emiache” Higuita</span>
        </div>
        <FishGlyph className="w-10 text-accent" />
      </div>
    </footer>
  )
}
