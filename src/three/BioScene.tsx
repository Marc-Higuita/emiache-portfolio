import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { canvasDpr, canvasGl } from '../lib/gpu'

/**
 * The bio: EMIACHE in the Rimax chair with the MacBook (MacSession.glb, 19 s loop).
 * The chair keeps turning, and each beat moves it to another side of the stage and
 * dollies the camera in or out, so the model reads big. Text sits on the other side.
 */
const SHOT = [
  { x: 0.95, z: 3.6, y: 0.78, turn: 0.0 }, // 5 ft / 10 ft: wide, to the right
  { x: -0.85, z: 2.5, y: 0.82, turn: 1.6 }, // roles: close, to the left
  { x: 0.8, z: 3.0, y: 0.8, turn: 3.4 }, // disciplines: medium, right
  { x: 0.55, z: 2.05, y: 0.86, turn: 5.2 }, // close: very close
]

function Chair({ beat, reduced }: { beat: number; reduced: boolean }) {
  const { scene, animations } = useGLTF('/models/MacSession.glb')
  const root = useRef<THREE.Group>(null!)
  const spin = useRef<THREE.Group>(null!)
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  const { camera, size } = useThree()
  const look = useMemo(() => new THREE.Vector3(), [])
  const base = useRef(-0.6)
  const swing = useRef(0)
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
    const s = SHOT[Math.min(beat, SHOT.length - 1)]
    const narrow = size.width / size.height < 1
    const k = reduced ? 1 : 1 - Math.exp(-dt * 2.4)
    const x = narrow ? 0 : s.x
    root.current.position.x += (x - root.current.position.x) * k
    // the chair turns on its own, and swings toward a new angle on each beat
    if (!reduced) base.current += dt * 0.3
    swing.current += (s.turn - swing.current) * k
    spin.current.rotation.y = base.current + swing.current
    const z = narrow ? s.z * 1.55 : s.z
    camera.position.x += (x * 0.35 - camera.position.x) * k
    camera.position.y += (s.y + 0.32 - camera.position.y) * k
    camera.position.z += (z - camera.position.z) * k
    look.set(x * 0.85, s.y, 0)
    camera.lookAt(look)
    if (!reduced) mixer.update(Math.min(dt, 0.05))
  })
  return (
    <group ref={root}>
      <group ref={spin}>
        <primitive object={scene} />
      </group>
      <ContactShadows position={[0, 0, 0]} opacity={0.35} scale={3} blur={2.2} far={1.2} />
    </group>
  )
}

export default function BioScene({ beat, active, reduced }: { beat: number; active: boolean; reduced: boolean }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={canvasDpr(1.6)} camera={{ fov: 32, position: [0.3, 1.1, 3.6] }} gl={canvasGl({ alpha: true, antialias: true })} aria-hidden="true">
      <ambientLight intensity={1.0} />
      <hemisphereLight args={['#fff8ee', '#2b2f6e', 1.1]} />
      <directionalLight position={[-3, 3, 2]} intensity={2.2} />
      <directionalLight position={[3, 2, -1]} intensity={1.2} color="#d7ff3a" />
      <Suspense fallback={null}>
        <Chair beat={beat} reduced={reduced} />
      </Suspense>
    </Canvas>
  )
}

useGLTF.preload('/models/MacSession.glb')
