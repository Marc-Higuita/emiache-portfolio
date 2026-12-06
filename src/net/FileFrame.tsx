import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { LLink, useT } from '../lib/i18n'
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
  useEffect(() => {
    sfx('open')
    // the network was entered once; coming back must not replay the boot
    sessionStorage.setItem('emiache-os-start', '1')
  }, [slug, sfx])
  if (!slug) return <NotFound />
  const back = '/#files'
  return (
    <div className="fileframe">
      <div className="ff-bar">
        <LLink to={back} className="gel sm ff-back">
          <Glyph name="left" size={10} /> {t({ en: 'Back to network', es: 'Volver a la red' })}
        </LLink>
        <span className="px ff-path">
          <img src={icon('carpeta')} alt="" /> C:\EMIACHE\My Creative Files\{f?.file ?? slug}
        </span>
      </div>
      <div className="ff-page">
        <PlayProject />
      </div>
      <div className="ff-foot">
        <LLink to={back} className="gel ff-back">
          <Glyph name="left" size={10} /> {t({ en: 'Back to network', es: 'Volver a la red' })}
        </LLink>
      </div>
    </div>
  )
}
