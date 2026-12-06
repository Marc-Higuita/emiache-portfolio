import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const URL = '/models/Pasarela.glb'
/** Look order inside the 20 s clip (5 s each); pose(i) jumps to the middle of a segment. */
export const LOOKS = ['Alto', 'Atelier', 'Roma', 'Volt'] as const
const POSE_T = [2.5, 7.5, 12.5, 17.5]

type Props = { active: boolean; reduced: boolean; jump: { i: number; n: number } | null; onLook: (i: number) => void }

function Runner({ reduced, jump, onLook }: Omit<Props, 'active'>) {
  const { scene, animations } = useGLTF(URL)
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  const looks = useMemo(() => scene.children.filter((o) => o.name.startsWith('Look_')), [scene])
  const last = useRef(-1)
  useEffect(() => {
    scene.traverse((o) => {
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) o.frustumCulled = false
    })
    const a = mixer.clipAction(animations[0])
    a.play()
    mixer.setTime(reduced ? POSE_T[0] : 0)
    return () => {
      mixer.stopAllAction()
    }
  }, [mixer, animations, scene, reduced])
  useEffect(() => {
    if (jump) mixer.setTime(POSE_T[jump.i])
  }, [jump, mixer])
  useFrame((_, dt) => {
    if (!reduced) mixer.update(Math.min(dt, 0.05))
    let cur = 0
    looks.forEach((o, i) => {
      o.visible = o.scale.x > 0.5
      if (o.visible) cur = i
    })
    if (cur !== last.current) {
      last.current = cur
      onLook(cur)
    }
  })
  return <primitive object={scene} />
}

function Fit() {
  const { camera, size } = useThree()
  const a = size.width / size.height
  camera.position.set(0.2, 1.0, a < 0.7 ? 4.6 : 3.9)
  camera.lookAt(0, 0.86, 0)
  return null
}

export default function PasarelaScene({ active, ...p }: Props) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 2]} camera={{ fov: 30 }} gl={{ alpha: true, antialias: true }} aria-label="Runway animation">
      <Fit />
      <hemisphereLight args={['#ffffff', '#c9ccd6', 1.4]} />
      <directionalLight position={[2, 4, 3]} intensity={1.8} />
      <directionalLight position={[-3, 2, -2]} intensity={0.8} color="#d7ff3a" />
      <Environment resolution={64}>
        <Lightformer intensity={2} position={[0, 4, 4]} scale={[6, 2, 1]} />
        <Lightformer intensity={1} position={[-4, 1, 2]} scale={[2, 5, 1]} color="#c9d2ff" />
      </Environment>
      <Suspense fallback={null}>
        <Runner {...p} />
      </Suspense>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <circleGeometry args={[0.55, 40]} />
        <meshBasicMaterial color="#000" transparent opacity={0.18} depthWrite={false} />
      </mesh>
    </Canvas>
  )
}
