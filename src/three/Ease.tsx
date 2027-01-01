import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { TOUCH } from '../lib/gpu'

/**
 * Goes inside the Suspense of a scene. Tells its slot when the model is on screen (the still picture
 * leaves then), rebuilds the scene if its context is lost, and lowers the resolution on slow machines.
 */
export function Ease({ min = 0.8 }: { min?: number }) {
  const { gl, setDpr, invalidate } = useThree()
  const s = useRef({ n: 0, ema: 16, at: 0 })
  useEffect(() => {
    const cv = gl.domElement
    const slot = cv.closest('.scene-slot')
    const lost = () => {
      slot?.classList.remove('ready')
      slot?.dispatchEvent(new Event('scene-lost'))
    }
    cv.addEventListener('webglcontextlost', lost)
    s.current = { n: 0, ema: 16, at: 0 }
    invalidate(3)
    return () => {
      cv.removeEventListener('webglcontextlost', lost)
      slot?.classList.remove('ready')
    }
  }, [gl, invalidate])
  useFrame((_, dt) => {
    const c = s.current
    if (++c.n === 2) gl.domElement.closest('.scene-slot')?.classList.add('ready')
    if (dt > 0.25) return
    c.ema += (dt * 1000 - c.ema) * 0.06
    c.at += dt
    if (c.at < 1.6 || c.ema < (TOUCH ? 24 : 34)) return
    const now = gl.getPixelRatio()
    if (now > min) setDpr(Math.max(min, now * 0.75))
    c.at = 0
    c.ema = 20
  })
  return null
}
