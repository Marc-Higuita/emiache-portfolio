import { LOGO_PATHS } from '../brand-paths'

/** The EMIACHE seal. Inherits currentColor so it follows the theme. */
export function Logo({ className = '', title = 'EMIACHE' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 1080 1080" className={className} role="img" aria-label={title} fill="currentColor">
      {LOGO_PATHS.map((d, i) => (
        <path key={i} d={d} fillRule="evenodd" />
      ))}
    </svg>
  )
}
