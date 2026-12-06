import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox, Text } from '@react-three/drei'
import * as THREE from 'three'

/**
 * A desk computer whose screen is real DOM: a poster until you switch it on, then the live site in an iframe.
 * The "Visit my site" key on the desk opens the site in a new tab.
 */
function Fit() {
  const { camera, size } = useThree()
  useEffect(() => {
    const a = size.width / size.height
    camera.position.z = a < 0.8 ? 10.5 : a < 1.2 ? 7.5 : 5.6
    camera.updateProjectionMatrix()
  }, [camera, size])
  return null
}

/** Projects the screen rectangle to CSS pixels each frame, so a DOM layer can sit exactly on it. */
function ScreenAnchor({ W, H, target }: { W: number; H: number; target: RefObject<HTMLDivElement | null> }) {
  const ref = useRef<THREE.Group>(null!)
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => {
    const el = target.current
    if (!el) return
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      v.set((sx * W) / 2, (sy * H) / 2, 0)
      ref.current.localToWorld(v)
      v.project(camera)
      const px = ((v.x + 1) / 2) * size.width
      const py = ((1 - v.y) / 2) * size.height
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py)
    }
    el.style.left = `${x0}px`
    el.style.top = `${y0}px`
    el.style.width = `${x1 - x0}px`
    el.style.height = `${y1 - y0}px`
  })
  return <group ref={ref} position={[0, 0.9, 0.115]} />
}

function Rig({ url, body, accent, on, visitLabel, screen }: Props & { on: boolean; setOn: (v: boolean) => void; screen: RefObject<HTMLDivElement | null> }) {
  const g = useRef<THREE.Group>(null!)
  const [hover, setHover] = useState(false)
  useFrame(({ pointer }, dt) => {
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, pointer.x * 0.06, 3, dt)
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, -pointer.y * 0.03, 3, dt)
  })
  const W = 3.2
  const H = 2.0
  return (
    <group ref={g} position={[0, -0.25, 0]}>
      {/* monitor */}
      <RoundedBox args={[W + 0.28, H + 0.34, 0.22]} radius={0.08} position={[0, 0.9, 0]}>
        <meshStandardMaterial color={body} roughness={0.35} metalness={0.2} />
      </RoundedBox>
      <mesh position={[0, 0.9, 0.112]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial color="#050505" />
      </mesh>
      <mesh position={[0, 0.9 - H / 2 - 0.1, 0.113]}>
        <circleGeometry args={[0.035, 20]} />
        <meshBasicMaterial color={on ? accent : '#444'} />
      </mesh>
      <ScreenAnchor W={W} H={H} target={screen} />
      {/* stand */}
      <mesh position={[0, -0.45, -0.05]}>
        <boxGeometry args={[0.3, 0.7, 0.12]} />
        <meshStandardMaterial color={body} roughness={0.4} metalness={0.3} />
      </mesh>
      <RoundedBox args={[1.3, 0.06, 0.8]} radius={0.03} position={[0, -0.8, 0.05]}>
        <meshStandardMaterial color={body} roughness={0.4} metalness={0.3} />
      </RoundedBox>
      {/* keyboard with two keys that matter */}
      <RoundedBox args={[2.4, 0.08, 0.75]} radius={0.03} position={[-0.25, -0.78, 1.05]}>
        <meshStandardMaterial color={body} roughness={0.5} />
      </RoundedBox>
      {Array.from({ length: 4 }).map((_, r) =>
        Array.from({ length: 12 }).map((_, c) => (
          <mesh key={`${r}-${c}`} position={[-1.3 + c * 0.175, -0.72, 0.8 + r * 0.17]}>
            <boxGeometry args={[0.14, 0.05, 0.13]} />
            <meshStandardMaterial color="#e9e6df" roughness={0.6} />
          </mesh>
        )),
      )}
      {/* the big key: visit the site */}
      <group position={[1.3, -0.72, 1.05]}>
        <RoundedBox
          args={[0.62, 0.1, 0.5]}
          radius={0.04}
          position={[0, hover ? -0.01 : 0.02, 0]}
          onClick={() => window.open(url, '_blank', 'noopener')}
          onPointerOver={() => {
            setHover(true)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHover(false)
            document.body.style.cursor = ''
          }}
        >
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={hover ? 0.5 : 0.15} roughness={0.4} />
        </RoundedBox>
        <Text font="/fonts/barlow-700.woff" position={[0, 0.08, 0.02]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.075} color="#111" anchorX="center" anchorY="middle" maxWidth={0.55} textAlign="center">
          {visitLabel.toUpperCase()}
        </Text>
      </group>
    </group>
  )
}

type Props = {
  url: string
  poster: ReactNode
  body?: string
  accent: string
  visitLabel: string
  powerLabel: string
}

export default function ComputerScene(props: Props) {
  const [on, setOn] = useState(false)
  const screen = useRef<HTMLDivElement>(null)
  return (
    <div className="relative h-full w-full">
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0.55, 5.6], fov: 38 }} gl={{ alpha: true }} aria-label="3D computer">
        <hemisphereLight args={['#ffffff', '#555555', 1.2]} />
        <directionalLight position={[3, 5, 5]} intensity={1.4} />
        <Environment resolution={64}>
          <Lightformer intensity={2} position={[0, 4, 4]} scale={[8, 2, 1]} />
          <Lightformer intensity={0.8} position={[-5, 1, 2]} scale={[2, 6, 1]} />
        </Environment>
        <Fit />
        <Rig {...props} body={props.body ?? '#d8d3c8'} on={on} setOn={setOn} screen={screen} />
      </Canvas>
      <div className="absolute right-0 bottom-6 left-0 flex flex-wrap justify-center gap-2">
        <a
          href={props.url}
          target="_blank"
          rel="noreferrer"
          className="rounded-full px-6 py-3 font-bold shadow-[0_6px_0_rgba(0,0,0,0.35)] transition-transform active:translate-y-1 active:shadow-none"
          style={{ background: props.accent, color: '#111' }}
        >
          {props.visitLabel} ↗
        </a>
        <button onClick={() => setOn(!on)} className="rounded-full bg-white/90 px-5 py-3 font-semibold text-black shadow-[0_6px_0_rgba(0,0,0,0.25)] active:translate-y-1">
          ⏻ {props.powerLabel}
        </button>
      </div>
      <div ref={screen} className="absolute top-0 left-0 overflow-hidden bg-black [container-type:size]" style={{ width: 0, height: 0 }}>
        {on ? (
          <iframe src={props.url} title="Live site" className="h-full w-full border-0 bg-white" />
        ) : (
          <button onClick={() => setOn(true)} className="block h-full w-full">
            {props.poster}
          </button>
        )}
      </div>
    </div>
  )
}

