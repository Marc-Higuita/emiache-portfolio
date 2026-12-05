import { Suspense, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { Character, FLOOR_Y, IMPACT_AT } from './Character'
import { useThemeColors } from './useThemeColors'

function Rig({ progress }: { progress: RefObject<number> }) {
  const shakeStart = useRef<number | null>(null)
  useFrame((state) => {
    const p = progress.current ?? 0
    const f = THREE.MathUtils.clamp(p / IMPACT_AT, 0, 1)
    const t = state.clock.elapsedTime
    if (p >= IMPACT_AT && shakeStart.current === null) shakeStart.current = t
    if (p < IMPACT_AT - 0.01) shakeStart.current = null
    const shake = shakeStart.current === null ? 0 : Math.exp(-(t - shakeStart.current) * 6) * 0.12
    const cam = state.camera
    // follow the character down, then look down at it lying on the floor
    const targetY = 0.2 - 1.9 * f
    cam.position.x = Math.sin(t * 50) * shake + state.pointer.x * 0.15 * (1 - f)
    cam.position.y = targetY + 0.3 + f * 1.4 + Math.cos(t * 43) * shake
    const fit = THREE.MathUtils.clamp(0.8 / (state.size.width / state.size.height), 1, 1.9)
    cam.position.z = (5.2 - f * 1.2) * fit
    cam.lookAt(0, targetY - f * 0.5, 0)
  })
  return null
}

/** Bubbles that burst out on impact (fish identity, no splash of water needed). */
function Bubbles({ progress, color }: { progress: RefObject<number>; color: string }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const N = 18
  const seeds = useMemo(
    () => Array.from({ length: N }, () => ({ a: Math.random() * Math.PI * 2, s: 0.6 + Math.random(), r: 0.03 + Math.random() * 0.06 })),
    [],
  )
  const start = useRef<number | null>(null)
  const m = useMemo(() => new THREE.Matrix4(), [])
  useFrame((state) => {
    const p = progress.current ?? 0
    const t = state.clock.elapsedTime
    if (p >= IMPACT_AT && start.current === null) start.current = t
    if (p < IMPACT_AT - 0.01) start.current = null
    const dt = start.current === null ? -1 : t - start.current
    seeds.forEach((s, i) => {
      if (dt < 0 || dt > 2.2) {
        m.makeScale(0, 0, 0)
      } else {
        const d = (1 - Math.exp(-dt * 3)) * s.s * 1.4
        const sc = s.r * (1 - dt / 2.2)
        m.makeScale(sc, sc, sc).setPosition(Math.cos(s.a) * d, FLOOR_Y + 0.2 + dt * 0.9 * s.s, Math.sin(s.a) * d * 0.6)
      }
      ref.current.setMatrixAt(i, m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N]}>
      <sphereGeometry args={[1, 12, 10]} />
      <meshStandardMaterial color={color} transparent opacity={0.85} roughness={0.2} />
    </instancedMesh>
  )
}

export default function HeroScene({ progress, onImpact }: { progress: RefObject<number>; onImpact?: () => void }) {
  const colors = useThemeColors('brand')
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.5, 5.2], fov: 35 }}
      gl={{ antialias: true, alpha: true }}
      aria-label="3D character"
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 2, -2]} intensity={0.8} color={colors.accent} />
      <Suspense fallback={null}>
        <Character progress={progress} colors={colors} onImpact={onImpact} />
      </Suspense>
      <Bubbles progress={progress} color={colors.accent} />
      <ContactShadows position={[0, FLOOR_Y, 0]} opacity={0.45} scale={8} blur={2.4} far={4} color="#000" />
      <Rig progress={progress} />
    </Canvas>
  )
}
