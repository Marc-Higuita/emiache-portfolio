import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { TOUCH, canvasDpr, canvasGl } from '../lib/gpu'

/**
 * Every EMIACHE of the runway on one floor, doing the dances of emiache.glb: still, wave, dance, dance.
 * Both files share the same 57 bones, only the names differ ("Arm.L" / "J3_Arm_L").
 */
const ROUTINE = ['Idle', 'Saludo', 'Floss', 'Dab', 'Idle', 'Spin 360', 'Take the L', 'Floss']
/** Rig of each look in Pasarela.glb and where it stands: the one in the checkerboard jacket leads. */
const CREW: { rig: number; x: number; z: number }[] = [
  { rig: 3, x: 0, z: 0.5 },
  { rig: 6, x: -0.98, z: 0 },
  { rig: 4, x: 0.98, z: 0 },
  { rig: 2, x: -1.95, z: -0.55 },
  { rig: 1, x: 1.95, z: -0.55 },
  { rig: 5, x: -2.95, z: -1.1 },
  { rig: 0, x: 2.95, z: -1.1 },
]

function Dancer({ rig, x, z, lag, reduced }: { rig: number; x: number; z: number; lag: number; reduced: boolean }) {
  const { scene } = useGLTF('/models/Pasarela.glb')
  const { animations } = useGLTF('/models/emiache.glb')
  const { body, mixer, acts } = useMemo(() => {
    const all = cloneSkinned(scene)
    let root: THREE.Object3D | undefined
    all.traverse((o) => {
      if (o.name === `J${rig}_Root`) root = o
    })
    while (root?.parent && root.parent !== all) root = root.parent
    const body = root!
    body.removeFromParent()
    body.position.set(0, 0, 0)
    body.scale.setScalar(1)
    body.rotation.set(0, 0, 0)
    const bones = new Map<string, string>()
    // the runway hides whoever is not walking, on this same file
    body.traverse((o) => {
      o.visible = true
      if ((o as THREE.Bone).isBone) bones.set(o.name.replace(/^J\d_/, '').replace(/[_.]/g, ''), o.name)
      if ((o as THREE.Mesh).isMesh) o.frustumCulled = false
    })
    const mixer = new THREE.AnimationMixer(body)
    const acts = new Map<string, THREE.AnimationAction>()
    for (const name of new Set(ROUTINE)) {
      const src = animations.find((a) => a.name.includes(name))
      if (!src) continue
      const clip = src.clone()
      clip.tracks = clip.tracks.flatMap((t) => {
        const cut = t.name.lastIndexOf('.')
        const to = bones.get(t.name.slice(0, cut).replace(/[_.]/g, ''))
        if (!to) return []
        const c = t.clone()
        c.name = to + t.name.slice(cut)
        return [c]
      })
      acts.set(name, mixer.clipAction(clip))
    }
    return { body, mixer, acts }
  }, [scene, animations, rig])

  const st = useRef({ k: 0, left: 0 })
  useEffect(() => {
    const first = acts.get('Idle')
    first?.reset().play()
    mixer.setTime(lag * 3)
    st.current = { k: 0, left: 1.6 + lag }
    return () => {
      mixer.stopAllAction()
    }
  }, [acts, mixer, lag])

  useFrame((_, dt) => {
    if (reduced) return
    const d = Math.min(dt, 0.05)
    const s = st.current
    s.left -= d
    if (s.left <= 0) {
      const from = acts.get(ROUTINE[s.k])
      s.k = (s.k + 1) % ROUTINE.length
      const to = acts.get(ROUTINE[s.k])
      if (to && to !== from) {
        to.reset().fadeIn(0.28).play()
        from?.fadeOut(0.28)
      }
      const len = to?.getClip().duration ?? 2
      // short clips repeat until they have been on for a while, so the whole crew changes together
      s.left += ROUTINE[s.k] === 'Idle' ? 1.8 : Math.max(1, Math.round(3 / len)) * len
    }
    mixer.update(d)
  })
  return (
    <group position={[x, 0, z]}>
      <primitive object={body} />
    </group>
  )
}

function Eye({ n }: { n: number }) {
  const { camera, size } = useThree()
  const at = useRef({ x: 0 })
  useFrame(({ pointer }) => {
    const wide = size.width / size.height
    const fov = (28 * Math.PI) / 360
    // close enough for the first one to be big, far enough for the whole row to fit
    const need = n > 3 ? 5.6 : 2.6
    const z = Math.max(4.4, need / (2 * Math.tan(fov) * wide) + 0.6)
    at.current.x += (pointer.x * 0.5 - at.current.x) * 0.04
    camera.position.set(at.current.x, 1.02, z)
    camera.lookAt(0, 0.86, 0)
  })
  return null
}

export default function DanceScene({ active, reduced }: { active: boolean; reduced: boolean }) {
  const crew = TOUCH ? CREW.slice(0, 3) : CREW
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={canvasDpr(1.5)} camera={{ fov: 28, position: [0, 1, 5] }} gl={canvasGl({ alpha: true, antialias: true })} aria-hidden="true">
      <ambientLight intensity={1} />
      <hemisphereLight args={['#fff3e6', '#ff5a1c', 1.5]} />
      <directionalLight position={[-3, 4, 4]} intensity={2.4} color="#fff1e4" />
      <directionalLight position={[4, 2.5, -2]} intensity={2.6} color="#ffb46b" />
      <Eye n={crew.length} />
      <Suspense fallback={null}>
        {crew.map((c) => (
          <Dancer key={c.rig} {...c} lag={Math.abs(c.x) * 0.09} reduced={reduced} />
        ))}
        <ContactShadows position={[0, 0.002, 0]} opacity={0.5} scale={8} blur={2.2} far={1.4} color="#3a0800" />
      </Suspense>
    </Canvas>
  )
}

useGLTF.preload('/models/emiache.glb')
