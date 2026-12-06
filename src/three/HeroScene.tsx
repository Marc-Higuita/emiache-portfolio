import { Canvas, useFrame } from '@react-three/fiber'
import type { ComponentProps, RefObject } from 'react'
import { Character, IMPACT_AT } from './Character'

function Camera({ progress }: { progress: RefObject<number> }) {
  useFrame(({ camera, size }) => {
    const p = progress.current,
      fall = Math.min(1, p / IMPACT_AT)
    const working = p >= 0.36
    const targetY = working ? -0.62 : 0.04 - fall * 0.9
    const z = working ? 3.25 - 0.5 * Math.sin((p - 0.36) * 5) : 3.4 + 0.3 * fall
    camera.position.set(
      working ? 0.43 : 0,
      targetY + (working ? 0.52 : 0.16 + fall * 0.32),
      z * Math.max(1, (0.53 * size.height) / size.width),
    )
    camera.lookAt(0, targetY, working ? 0 : -0.45 * fall)
  })
  return null
}
export default function HeroScene(props: ComponentProps<typeof Character>) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [0, 0.2, 3.65], fov: 34 }}
      gl={{ alpha: true, antialias: true }}
      aria-label="Avatar 3D de EMIACHE"
    >
      <hemisphereLight args={['#fff9ef', '#c2c3cf', 1.65]} />
      <directionalLight position={[3, 4, 5]} intensity={2} />
      <Character {...props} />
      <Camera progress={props.progress} />
    </Canvas>
  )
}
