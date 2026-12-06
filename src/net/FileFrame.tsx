import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LLink } from '../lib/i18n'
import { usePrefs, useReducedMotion } from '../lib/prefs'
import { PlayProject } from '../pages/Play'
import NotFound from '../pages/NotFound'
import { FILES } from './copy'
import { Glyph } from './Glyph'
import { icon } from './Window'

/**
 * A project opened from the feed: the guide's story in a file window, then the
 * project's own interactive page. Shareable URL, no boot, "Back to network"
 * returns to the feed.
 */
export function FileFrame() {
  const { slug } = useParams()
  const f = FILES.find((x) => x.slug === slug)
  const reduced = useReducedMotion()
  const { sfx } = usePrefs()
  useEffect(() => {
    sfx('open')
    // the network was entered once; coming back must not replay the boot
    sessionStorage.setItem('emiache-os-start', '1')
  }, [slug, sfx])
  if (!slug) return <NotFound />
  const back = slug === 'nexos-fc' ? '/#wardrobe' : '/#files'
  return (
    <div className="fileframe">
      <div className="ff-bar">
        <LLink to={back} className="gel sm ff-back">
          <Glyph name="left" size={10} /> Back to network
        </LLink>
        <span className="px ff-path">
          <img src={icon('carpeta')} alt="" /> C:\EMIACHE\My Creative Files\{f?.file ?? slug}
        </span>
      </div>
      {f && (
        <motion.header
          className="win ff-head"
          initial={reduced ? false : { opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0.9, 0.2, 1.05] }}
        >
          <div className="win-title">
            <img className="ico" src={icon(slug === 'nexos-fc' ? 'camiseta' : 'carpeta')} alt="" />
            <span className="t">{f.file} — Behind the pixels</span>
          </div>
          <div className="win-body ff-body">
            <div>
              <p className="px ff-type">{f.type}</p>
              <h1 className="ff-title">{f.title}</h1>
              <p className="px ff-tags">{f.tags}</p>
            </div>
            <div>
              <p className="ff-story">{f.story}</p>
              <div className="ff-actions">
                {f.link && (
                  <a className="gel" href={f.link.href} target="_blank" rel="noreferrer">
                    {f.link.label} <Glyph name="ext" size={10} />
                    <span className="sr-only">(External connection)</span>
                  </a>
                )}
                <span className="px dim">{f.micro[0]}</span>
              </div>
            </div>
          </div>
        </motion.header>
      )}
      <div className="ff-page">
        <PlayProject />
      </div>
      <div className="ff-foot">
        <LLink to={back} className="gel ff-back">
          <Glyph name="left" size={10} /> Back to network
        </LLink>
      </div>
    </div>
  )
}
