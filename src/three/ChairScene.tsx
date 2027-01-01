import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import type { MotionValue } from 'framer-motion'
import * as THREE from 'three'
import { Ease } from './Ease'
import { canvasDpr, canvasGl, TOUCH } from '../lib/gpu'

/**
 * EMIACHE in the Rimax chair with the MacBook (MacSession.glb, 19 s loop).
 * One continuous move: a single slow turn tied to the scroll and a gentle push in.
 * No cuts, no jumps to another side of the stage.
 */
function Chair({ progress, reduced }: { progress: MotionValue<number>; reduced: boolean }) {
  const { scene, animations } = useGLTF('/models/slim/MacSession.glb')
  const spin = useRef<THREE.Group>(null!)
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  const { camera, size } = useThree()
  const q = useRef(0)
  useEffect(() => {
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.frustumCulled = false
    })
    const clip = animations.find((a) => a.name === 'MacSession') ?? animations[0]
    mixer.clipAction(clip).setLoop(THREE.LoopRepeat, Infinity).play()
    mixer.setTime(reduced ? 8.6 : 0)
    return () => {
      mixer.stopAllAction()
    }
  }, [scene, animations, mixer, reduced])
  useFrame((_, dt) => {
    const aim = reduced ? 0.12 : Math.min(1, Math.max(0, (progress.get() - 0.15) / 0.85))
    q.current += (aim - q.current) * (reduced ? 1 : 1 - Math.exp(-dt * 3.5))
    const tall = size.width / size.height < 0.9
    spin.current.rotation.y = -0.75 + q.current * Math.PI * 2
    camera.position.set(0, tall ? 1.02 : 1.05, (tall ? 4.9 : 4.3) - q.current * 0.55)
    camera.lookAt(0, tall ? 0.42 : 0.88, 0)
    if (!reduced) mixer.update(Math.min(dt, 0.05))
  })
  return (
    <>
      <group ref={spin}>
        <primitive object={scene} />
      </group>
      <ContactShadows resolution={TOUCH ? 128 : 512} position={[0, 0, 0]} opacity={0.4} scale={3.4} blur={2.4} far={1.2} />
    </>
  )
}

export default function ChairScene({ progress, active, reduced }: { progress: MotionValue<number>; active: boolean; reduced: boolean }) {
  return (
    <Canvas frameloop={active ? 'always' : 'demand'} dpr={canvasDpr(1.75)} camera={{ fov: 28, position: [0, 1.05, 3.95] }} gl={canvasGl({ alpha: true, antialias: true })} aria-hidden="true">
      <ambientLight intensity={0.9} />
      <hemisphereLight args={['#ffffff', '#8b95a0', 1.2]} />
      <directionalLight position={[-3, 3, 2]} intensity={2.2} color="#fff1e4" />
      <directionalLight position={[3, 2, -1]} intensity={1.3} color="#dcecff" />
      <Suspense fallback={null}>
        <Chair progress={progress} reduced={reduced} />
        <Ease />
      </Suspense>
    </Canvas>
  )
}

useGLTF.preload('/models/slim/MacSession.glb')
