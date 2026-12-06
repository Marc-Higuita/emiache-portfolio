import { Canvas, useFrame } from '@react-three/fiber'
import type { ComponentProps, RefObject } from 'react'
import { Character } from './Character'

function Camera({ progress, reduced }: { progress: RefObject<number>, reduced: boolean }) {
  useFrame(({ camera, size, pointer }, dt) => {
    const p = progress.current
    const working = p >= .035
    const targetY = working ? -0.62 : 0.04
    const z = working ? 3.25 - 0.5 * Math.sin((p - 0.36) * 5) : 3.4
    camera.position.set(
      working ? 0.43 : camera.position.x + ((reduced ? 0 : pointer.x * .48) - camera.position.x) * (1-Math.exp(-5*dt)),
      targetY + (working ? 0.52 : 0.16 + (reduced ? 0 : pointer.y * .08)),
      z * Math.max(1, (0.53 * size.height) / size.width),
    )
    camera.lookAt(0, targetY, 0)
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
      <Camera reduced={props.reduced} progress={props.progress} />
    </Canvas>
  )
}
