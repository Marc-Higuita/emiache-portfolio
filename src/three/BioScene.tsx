import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import * as THREE from 'three'

/**
 * The bio choreography: the character walks between zones of the editorial
 * layout and changes pose per beat, then sits down at the Mac for the close.
 * beat 0 = right (wave), 1 = left (floss), 2 = center-right (player select), 3 = sits (Mac Session).
 */
const SPOT = [1.25, -1.45, 0.55]
const FACE = [-0.35, 0.4, -0.15]
const CLIP = ['Saludo', 'Floss', 'Player Select']

function Walker({ beat, reduced }: { beat: number; reduced: boolean }) {
  const { scene: src, animations } = useGLTF('/models/emiache.glb')
  const scene = useMemo(() => clone(src), [src])
  const root = useRef<THREE.Group>(null!)
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  const find = (k: string) => animations.find((a) => a.name.includes(k))
  const cur = useRef<THREE.AnimationAction | null>(null)
  const play = (name: string, once: boolean) => {
    const clip = find(name)
    if (!clip) return
    const a = mixer.clipAction(clip)
    a.reset()
    a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity)
    a.clampWhenFinished = once
    a.play()
    if (cur.current && cur.current !== a) a.crossFadeFrom(cur.current, 0.5, false)
    cur.current = a
  }
  useEffect(() => {
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.frustumCulled = false
    })
    const done = () => play('Idle', false)
    mixer.addEventListener('finished', done)
    return () => {
      mixer.removeEventListener('finished', done)
      mixer.stopAllAction()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, mixer])
  useEffect(() => {
    if (beat > 2) return
    if (reduced) play('Idle', false)
    else play(CLIP[beat], true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, reduced])
  const hop = useRef(0)
  const lastX = useRef(SPOT[0])
  useFrame((state, dt) => {
    const g = root.current
    const tx = SPOT[Math.min(beat, 2)]
    const before = g.position.x
    g.position.x = reduced ? tx : THREE.MathUtils.damp(g.position.x, tx, 3.2, dt)
    const v = (g.position.x - before) / Math.max(dt, 1e-3)
    // little hops while travelling, a turn toward the direction of travel, then face the reader
    hop.current += Math.abs(v) * dt * 9
    g.position.y = Math.abs(v) > 0.05 ? Math.abs(Math.sin(hop.current)) * 0.08 : THREE.MathUtils.damp(g.position.y, 0, 8, dt)
    const face = Math.abs(v) > 0.05 ? Math.sign(v) * 1.1 : FACE[Math.min(beat, 2)]
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, face, 6, dt)
    const show = beat <= 2 ? 1 : 0
    const s = THREE.MathUtils.damp(g.scale.x, show, 9, dt)
    g.scale.setScalar(s)
    g.visible = s > 0.01
    lastX.current = g.position.x
    if (!reduced || state.clock.elapsedTime < 0.1) mixer.update(Math.min(dt, 0.05))
  })
  return (
    <group ref={root} position={[SPOT[0], 0, 0]}>
      <primitive object={scene} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <circleGeometry args={[0.36, 32]} />
        <meshBasicMaterial color="#1f2bff" transparent opacity={0.18} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Sitter({ beat, reduced }: { beat: number; reduced: boolean }) {
  const { scene, animations } = useGLTF('/models/MacSession.glb')
  const root = useRef<THREE.Group>(null!)
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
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
    const g = root.current
    const s = THREE.MathUtils.damp(g.scale.x, beat === 3 ? 1 : 0, 7, dt)
    g.scale.setScalar(s)
    g.visible = s > 0.01
    if (g.visible && !reduced) mixer.update(Math.min(dt, 0.05))
  })
  return (
    <group ref={root} position={[1.0, 0, -0.2]} rotation={[0, -0.75, 0]} scale={0}>
      <primitive object={scene} />
    </group>
  )
}

function Cam() {
  const { camera, size } = useThree()
  useEffect(() => {
    const narrow = size.width / size.height < 1
    camera.position.set(0, 1.05, narrow ? 9.5 : 6.2)
    camera.lookAt(0, 0.82, 0)
  }, [camera, size])
  return null
}

export default function BioScene({ beat, active, reduced }: { beat: number; active: boolean; reduced: boolean }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.6]} camera={{ fov: 30, position: [0, 1.05, 6.2] }} gl={{ alpha: true, antialias: true }} aria-hidden="true">
      <Cam />
      <ambientLight intensity={1.05} />
      <hemisphereLight args={['#fff8ee', '#2b2f6e', 1.1]} />
      <directionalLight position={[-3, 3, 2]} intensity={2.2} />
      <directionalLight position={[3, 2, -1]} intensity={1.2} color="#d7ff3a" />
      <Suspense fallback={null}>
        <Walker beat={beat} reduced={reduced} />
        <Sitter beat={beat} reduced={reduced} />
      </Suspense>
    </Canvas>
  )
}

useGLTF.preload('/models/MacSession.glb')
