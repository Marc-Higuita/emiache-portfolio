import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { CYCLE, FRONT, LOOKS, LOOK_T, type WardCtl } from '../data/rack'
import { Ease } from './Ease'
import { canvasDpr, canvasGl } from '../lib/gpu'

const RACK = '/models/slim/Perchero.glb'
const RUN = '/models/slim/Pasarela.glb'

function Rack({ ctl, reduced }: { ctl: React.MutableRefObject<WardCtl>; reduced: boolean }) {
  const { scene, animations } = useGLTF(RACK)
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  // only the turn of each clip is used: its scale (the shirt growing out of nothing) stays out, garments are always full size
  const actions = useMemo(
    () => animations.map((a) => mixer.clipAction(new THREE.AnimationClip(a.name, a.duration, a.tracks.filter((k) => !k.name.endsWith('.scale'))))),
    [animations, mixer],
  )
  const shirts = useMemo(() => animations.map((a) => scene.getObjectByName(a.tracks[0].name.split('.')[0])), [animations, scene])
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
  useFrame((_, dt) => {
    const c = ctl.current
    // still on the hanger: it only turns when somebody turns it
    phase.current = reduced ? c.phase : THREE.MathUtils.damp(phase.current, c.phase, 6, dt)
    const p = THREE.MathUtils.clamp(phase.current, 0.5, 4.5)
    const t = c.i * 5 + p
    actions.forEach((a) => (a.time = t))
    mixer.update(0)
    shirts.forEach((o, k) => {
      if (!o) return
      o.visible = k === c.i
      o.scale.setScalar(1)
    })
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
    looks.forEach((o) => {
      o.visible = o.scale.x > 0.5
    })
    const cur = Math.floor((((mixer.time % CYCLE) + CYCLE) % CYCLE + 0.7) / 5) % LOOKS.length
    if (cur !== last.current) {
      last.current = cur
      onLook(cur)
    }
  })
  const tall = useThree((s) => s.size.width / s.size.height < 1.1)
  return (
    // upright screens: he steps in front of the rack, so both can be bigger
    <group position={tall ? [0.74, 0, 0.55] : [1.18, 0, 0]}>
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
  const z = useRef(0)
  const intro = useRef(0)
  const look = useMemo(() => new THREE.Vector3(), [])
  const wide = useMemo(() => new THREE.Vector3(), [])
  const far = useMemo(() => new THREE.Vector3(), [])
  const close = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, dt) => {
    z.current = THREE.MathUtils.damp(z.current, ctl.current.zoom, 4, dt)
    intro.current = THREE.MathUtils.damp(intro.current, ctl.current.intro, 5, dt)
    const k = z.current
    const aspect = size.width / size.height
    const tan = Math.tan(THREE.MathUtils.degToRad(15))
    // wide: rack (x 0) and runway (x 1.18) whole, with headroom, never cropped
    const narrow = aspect < 1.1
    const mid = narrow ? 0.2 : 0.59
    const dist = Math.max(2.05 / 2, (narrow ? 2.16 : 2.4) / 2 / aspect) / tan
    wide.set(mid, 1.0, dist)
    far.set(mid, 1.9, dist * 2.4)
    const e = 1 - Math.pow(1 - intro.current, 3)
    close.set(0, 1.3, narrow ? 2.4 : 1.8)
    camera.position.lerpVectors(far, wide, e).lerp(close, k)
    look.set(THREE.MathUtils.lerp(mid, 0, k), THREE.MathUtils.lerp(narrow ? 1.0 : 0.95, 1.28, k), 0)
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
    <Canvas frameloop={active ? 'always' : 'demand'} dpr={canvasDpr(2)} camera={{ fov: 30, position: [0.59, 1.9, 12] }} gl={canvasGl({ alpha: true, antialias: true })} style={{ touchAction: 'pan-y' }} aria-label="Wardrobe: rack and runway">
      <Cam ctl={ctl} />
      <hemisphereLight args={['#ffffff', '#c9ccd6', 1.4]} />
      <directionalLight position={[2, 4, 3]} intensity={1.8} />
      <directionalLight position={[-3, 2, -2]} intensity={0.8} color="#ffe6d2" />
      <Environment resolution={64}>
        <Lightformer intensity={2} position={[0, 4, 4]} scale={[6, 2, 1]} />
        <Lightformer intensity={1} position={[-4, 1, 2]} scale={[2, 5, 1]} color="#e6e2d8" />
      </Environment>
      <Suspense fallback={null}>
        <Rack ctl={ctl} reduced={reduced} />
        <Runner look={look} reduced={reduced} onLook={onLook} />
        <Ease />
      </Suspense>
    </Canvas>
  )
}

useGLTF.preload(RACK)
useGLTF.preload(RUN)
