import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { LLink, useHref, useT } from '../lib/i18n'
import { usePrefs } from '../lib/prefs'
import { PlayProject } from '../pages/Play'
import NotFound from '../pages/NotFound'
import { FILES } from './copy'
import { Glyph } from './Glyph'
import { icon } from './Window'

/**
 * A project opened from the library: a slim path bar, then the project's own
 * page (each one tells the guide's story in its own art direction).
 */
export function FileFrame() {
  const { slug } = useParams()
  const f = FILES.find((x) => x.slug === slug)
  const t = useT()
  const { sfx } = usePrefs()
  const nav = useNavigate()
  const href = useHref()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || document.querySelector('[role="dialog"]')) return
      sfx('close')
      nav(href('/#files'))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [nav, href, sfx])
  useEffect(() => {
    window.scrollTo(0, 0)
    sfx('open')
    // the network was entered once; coming back must not replay the boot
    sessionStorage.setItem('emiache-os-start', '1')
  }, [slug, sfx])
  if (!slug) return <NotFound />
  const back = '/#files'
  return (
    <div className="fileframe">
      <div className="ff-bar">
        <LLink to={back} className="ff-back" onClick={() => sfx('close')} onMouseEnter={() => sfx('hover')}>
          <span className="ff-key" aria-hidden="true">
            <Glyph name="left" size={12} />
          </span>
          <span className="ff-back-t">
            <b>{t({ en: 'Back to the network', es: 'Volver a la red' })}</b>
            <small className="px">{t({ en: 'or press ESC', es: 'o presiona ESC' })}</small>
          </span>
        </LLink>
        <span className="px ff-path">
          <img src={icon('carpeta')} alt="" /> {t({ en: 'C:\\EMIACHE\\My Creative Files\\', es: 'C:\\EMIACHE\\Mis archivos creativos\\' })}{f?.file ?? slug}
        </span>
      </div>
      <div className="ff-page">
        <PlayProject />
      </div>
    </div>
  )
}
