import { LLink } from '../lib/i18n'
import { Glyph } from '../net/Glyph'

/** BSOD-flavoured 404 from the EMIACHE OS kit. */
export default function NotFound() {
  return (
    <div className="nf">
      <div className="nf-box">
        <p className="nf-tag">EMIACHE.EXE</p>
        <img className="nf-fish" src="/os/anim/ascii-fish.gif" alt="" />
        <h1 className="nf-title">Oops. Wrong dimension.</h1>
        <p className="nf-sub">404: CREATIVE LIMITS NOT FOUND.</p>
        <p className="nf-body">Este pez se fue nadando.</p>
        <LLink to="/" className="gel nf-back">
          <Glyph name="left" size={10} /> Back to network
        </LLink>
      </div>
    </div>
  )
}
