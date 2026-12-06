import { useEffect, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

/** MacSession.glb (Rimax chair + laptop, 19 s loop). Camera per the delivery notes. */
function Session({ reduced }: { reduced: boolean }) {
  const { scene, animations } = useGLTF('/models/MacSession.glb')
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  useEffect(() => {
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.frustumCulled = false
    })
    const clip = animations.find((a) => a.name === 'MacSession') ?? animations[0]
    const a = mixer.clipAction(clip).setLoop(THREE.LoopRepeat, Infinity).play()
    if (reduced) {
      a.paused = true
      mixer.setTime(8.6) // the wave
    }
    mixer.update(0)
    return () => {
      mixer.stopAllAction()
    }
  }, [scene, animations, mixer, reduced])
  useFrame((_, dt) => {
    if (!reduced) mixer.update(Math.min(dt, 0.05))
  })
  return <primitive object={scene} />
}

function Cam() {
  const { camera, size } = useThree()
  useEffect(() => {
    const a = size.width / size.height
    const k = a < 0.9 ? 1.25 : 1
    camera.position.set(-1.2 * k, 1.15, 2.55 * k)
    camera.lookAt(0, 0.62, 0)
  }, [camera, size])
  return null
}

export default function MacSessionScene({ active, reduced }: { active: boolean; reduced: boolean }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.6]} camera={{ fov: 36, position: [-1.2, 1.15, 2.55] }} gl={{ alpha: true, antialias: true }} aria-label="Mac Session">
      <Cam />
      <ambientLight intensity={1.1} />
      <hemisphereLight args={['#fff8ee', '#2b2f6e', 1.1]} />
      <directionalLight position={[-3, 3, 2]} intensity={2.2} />
      <directionalLight position={[3, 2, -1]} intensity={1.2} color="#d7ff3a" />
      <Session reduced={reduced} />
    </Canvas>
  )
}

useGLTF.preload('/models/MacSession.glb')
