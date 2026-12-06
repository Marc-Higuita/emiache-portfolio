import { LLink, useT } from '../../lib/i18n'
import { FILES } from '../../net/copy'
import { Glyph } from '../../net/Glyph'

export const fileOf = (slug: string) => FILES.find((f) => f.slug === slug)!

/** Link to the next creative file, in library order. */
export function NextFile({ slug, className = '', style }: { slug: string; className?: string; style?: React.CSSProperties }) {
  const t = useT()
  const i = FILES.findIndex((f) => f.slug === slug)
  const next = FILES[(i + 1) % FILES.length]
  return (
    <LLink to={`/play/${next.slug}`} className={'group flex flex-wrap items-end justify-between gap-4 px-4 py-16 md:px-6 ' + className} style={style}>
      <span className="label opacity-60">
        {t({ en: 'Next file', es: 'Siguiente archivo' })} · <span className="font-mono normal-case">{next.file}</span>
      </span>
      <span className="flex items-center gap-4 text-3xl font-semibold tracking-tight transition-transform group-hover:-translate-x-2 md:text-7xl">
        {next.name} <Glyph name="right" size={28} />
      </span>
    </LLink>
  )
}

/** The guide's story, split into readable beats (sentences grouped). */
export function storyBeats(text: string, groups: number[][]) {
  const s = text.match(/[^.;]+[.;]+(\s|$)/g)?.map((x) => x.trim()) ?? [text]
  return groups.map((g) => g.map((i) => s[i]).filter(Boolean).join(' '))
}
