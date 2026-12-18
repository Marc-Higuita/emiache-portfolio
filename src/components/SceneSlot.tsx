import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export function SceneSlot({
  children,
  fallback = null,
  enabled = true,
}: {
  children: ReactNode
  fallback?: ReactNode
  /** false keeps the slot empty even on screen (frees the WebGL context) */
  enabled?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: '120px' },
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} className="scene-slot">
      {visible && enabled && (
        <SceneBoundary fallback={fallback}>
          <Suspense fallback={fallback}>{children}</Suspense>
        </SceneBoundary>
      )}
    </div>
  )
}
