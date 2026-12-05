import { FishGlyph } from '../components/Fish'
import { LLink, UI, useT } from '../lib/i18n'

export default function NotFound() {
  const t = useT()
  return (
    <div className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <FishGlyph className="mx-auto w-16 text-accent" />
        <p className="label mt-6 text-muted">404</p>
        <h1 className="mt-2 text-5xl font-semibold tracking-tight">{t(UI.notFound)}</h1>
        <LLink to="/" className="label mt-8 inline-block rounded-full bg-accent px-5 py-2.5 text-on-accent">
          ▶ {t(UI.continue)}
        </LLink>
      </div>
    </div>
  )
}
