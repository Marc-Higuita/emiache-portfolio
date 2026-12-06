import type { CSSProperties, ReactNode } from 'react'
import { Glyph } from './Glyph'

type Props = {
  title: ReactNode
  icon?: string
  tone?: 'blue' | 'lime' | 'night' | 'paper'
  onClose?: () => void
  closeLabel?: string
  status?: ReactNode[]
  sunken?: boolean
  className?: string
  bodyClass?: string
  style?: CSSProperties
  children: ReactNode
  as?: 'section' | 'div' | 'article' | 'aside'
  labelledBy?: string
}

/** EMIACHE OS window: bevelled chrome, gel title bar, pixel buttons. */
export function Window({ title, icon, tone = 'blue', onClose, closeLabel = 'Close window.', status, sunken, className = '', bodyClass = '', style, children, as: Tag = 'div', labelledBy }: Props) {
  return (
    <Tag className={`win ${tone === 'blue' ? '' : tone} ${className}`} style={style} aria-labelledby={labelledBy}>
      <div className="win-title">
        {icon && <img className="ico" src={icon} alt="" />}
        <span className="t" id={labelledBy}>{title}</span>
        <span className="win-btn" aria-hidden="true">
          <Glyph name="min" size={8} />
        </span>
        <span className="win-btn" aria-hidden="true">
          <Glyph name="max" size={8} />
        </span>
        {onClose ? (
          <button type="button" className="win-btn" onClick={onClose} aria-label={closeLabel}>
            <Glyph name="close" size={8} />
          </button>
        ) : (
          <span className="win-btn" aria-hidden="true">
            <Glyph name="close" size={8} />
          </span>
        )}
      </div>
      <div className={`win-body ${sunken ? 'sunken' : ''} ${bodyClass}`}>{children}</div>
      {status && (
        <div className="win-status">
          {status.map((s, i) => (
            <span key={i}>{s}</span>
          ))}
        </div>
      )}
    </Tag>
  )
}

export const icon = (name: string, style: 'pixel' | 'gel' = 'pixel') => `/os/icons/${style}/${name}.svg`
