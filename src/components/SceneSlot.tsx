import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { ROOMY } from '../lib/gpu'

export class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/**
 * Where a 3D scene lives. It is built one screen before it is seen, or earlier in a quiet moment (`build`,
 * see ahead.ts), and then stays, asleep while out of sight: building is what makes a scroll stumble.
 * Phones, short of memory, take it down once it is far away. `poster` is a still of the same scene: it holds the place until the model
 * has been drawn, and stays if this device cannot show it.
 */
export function SceneSlot({ children, fallback = null, poster, enabled = true }: { children: ReactNode; fallback?: ReactNode; poster?: ReactNode; /** false keeps the slot empty even on screen (frees the WebGL context) */ enabled?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [life, setLife] = useState(0)
  useEffect(() => {
    const el = ref.current!
    const observer = new IntersectionObserver(([entry]) => setVisible((v) => entry.isIntersecting || (ROOMY && v)), { rootMargin: '100% 0px' })
    const build = () => ROOMY && setVisible(true)
    el.addEventListener('build', build)
    observer.observe(el)
    // the browser took the graphics away (many tabs, phone locked): build the scene again
    const lost = () => setTimeout(() => setLife((n) => Math.min(n + 1, 4)), 400)
    el.addEventListener('scene-lost', lost)
    return () => {
      observer.disconnect()
      el.removeEventListener('scene-lost', lost)
      el.removeEventListener('build', build)
    }
  }, [])
  return (
    <div ref={ref} className="scene-slot">
      {poster && <div className="scene-poster" aria-hidden="true">{poster}</div>}
      {visible && enabled && (
        <SceneBoundary key={life} fallback={fallback}>
          <Suspense fallback={fallback}>{children}</Suspense>
        </SceneBoundary>
      )}
    </div>
  )
}
