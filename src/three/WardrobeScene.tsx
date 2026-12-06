import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const RACK = '/models/Perchero.glb'
const RUN = '/models/Pasarela.glb'
/** Garments inside Perchero.glb, in clip order: each one owns 5 s of the 25 s timeline. */
export const GARMENTS = ['Ciclismo', 'DT', 'Rosa', 'Lila', 'Tigre'] as const
export const LOOKS = ['Alto', 'Atelier', 'Roma', 'Volt'] as const
const LOOK_T = [2.5, 7.5, 12.5, 17.5]
/** phase inside a garment's 5 s segment: ~1 = front, ~2.75 = back */
export const FRONT = 1
export const BACK = 2.75

export type WardCtl = {
  /** garment index */
  i: number
  /** turn phase (seconds inside the garment's segment), driven by drag */
  phase: number
  /** 0 = whole scene, 1 = close-up of the garment */
  zoom: number
  /** visitor is interacting (stops the idle sway) */
  busy: boolean
}

function Rack({ ctl, reduced }: { ctl: React.MutableRefObject<WardCtl>; reduced: boolean }) {
  const { scene, animations } = useGLTF(RACK)
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  const actions = useMemo(() => animations.map((a) => mixer.clipAction(a)), [animations, mixer])
  const phase = useRef(FRONT)
  useEffect(() => {
    actions.forEach((a) => {
      a.play()
      a.paused = true
    })
    return () => {
      mixer.stopAllAction()
    }
  }, [actions, mixer])
  useFrame((state, dt) => {
    const c = ctl.current
    const sway = reduced || c.busy ? 0 : Math.sin(state.clock.elapsedTime * 0.6) * 0.35
    phase.current = THREE.MathUtils.damp(phase.current, c.phase + sway, 6, dt)
    const p = THREE.MathUtils.clamp(phase.current, 0.05, 4.95)
    const t = c.i * 5 + p
    actions.forEach((a) => (a.time = t))
    mixer.update(0)
  })
  return <primitive object={scene} />
}

function Runner({ look, reduced, onLook }: { look: { i: number; n: number } | null; reduced: boolean; onLook: (i: number) => void }) {
  const { scene, animations } = useGLTF(RUN)
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  const looks = useMemo(() => scene.children.filter((o) => o.name.startsWith('Look_')), [scene])
  const last = useRef(-1)
  useEffect(() => {
    scene.traverse((o) => {
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) o.frustumCulled = false
    })
    mixer.clipAction(animations[0]).play()
    mixer.setTime(reduced ? LOOK_T[0] : 0)
    return () => {
      mixer.stopAllAction()
    }
  }, [mixer, animations, scene, reduced])
  useEffect(() => {
    if (look) mixer.setTime(LOOK_T[look.i])
  }, [look, mixer])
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
  return (
    <group position={[1.18, 0, 0]}>
      <primitive object={scene} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <circleGeometry args={[0.5, 40]} />
        <meshBasicMaterial color="#000" transparent opacity={0.16} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Cam({ ctl }: { ctl: React.MutableRefObject<WardCtl> }) {
  const { camera, size } = useThree()
  const narrow = size.width / size.height < 1
  const z = useRef(0)
  const look = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, dt) => {
    z.current = THREE.MathUtils.damp(z.current, ctl.current.zoom, 4, dt)
    const k = z.current
    // wide: rack + runway; close: the garment only
    const wide = narrow ? new THREE.Vector3(0.3, 1.1, 6.4) : new THREE.Vector3(0.32, 1.05, 4.6)
    const close = new THREE.Vector3(0, 1.3, narrow ? 2.2 : 1.75)
    camera.position.lerpVectors(wide, close, k)
    look.set(THREE.MathUtils.lerp(0.32, 0, k), THREE.MathUtils.lerp(0.95, 1.28, k), 0)
    camera.lookAt(look)
  })
  return null
}

type Props = {
  active: boolean
  reduced: boolean
  ctl: React.MutableRefObject<WardCtl>
  look: { i: number; n: number } | null
  onLook: (i: number) => void
}

export default function WardrobeScene({ active, reduced, ctl, look, onLook }: Props) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 2]} camera={{ fov: 30, position: [0.32, 1.05, 4.6] }} gl={{ alpha: true, antialias: true }} style={{ touchAction: 'pan-y' }} aria-label="Wardrobe: rack and runway">
      <Cam ctl={ctl} />
      <hemisphereLight args={['#ffffff', '#c9ccd6', 1.4]} />
      <directionalLight position={[2, 4, 3]} intensity={1.8} />
      <directionalLight position={[-3, 2, -2]} intensity={0.8} color="#d7ff3a" />
      <Environment resolution={64}>
        <Lightformer intensity={2} position={[0, 4, 4]} scale={[6, 2, 1]} />
        <Lightformer intensity={1} position={[-4, 1, 2]} scale={[2, 5, 1]} color="#c9d2ff" />
      </Environment>
      <Suspense fallback={null}>
        <Rack ctl={ctl} reduced={reduced} />
        <Runner look={look} reduced={reduced} onLook={onLook} />
      </Suspense>
    </Canvas>
  )
}

useGLTF.preload(RACK)
useGLTF.preload(RUN)
