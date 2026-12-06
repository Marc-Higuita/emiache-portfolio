import { useEffect, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

export const IMPACT_AT = 0.27
export const FLOOR_Y = -1.35
const gestures = [
  'Saludo',
  'Player Select',
  'Dab',
  'Spin 360',
  'Floss',
  'Take the L',
  'Idle',
]

function Workstation() {
  return (
    <group position={[0, -0.205, 0]}>
      <mesh position={[0, 0.6, -0.08]}>
        <boxGeometry args={[0.51, 0.075, 0.5]} />
        <meshStandardMaterial color="#33363b" />
      </mesh>
      <mesh position={[0, 0.89, -0.32]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.49, 0.53, 0.07]} />
        <meshStandardMaterial color="#494e56" />
      </mesh>
      {[-0.19, 0.19].flatMap((x) =>
        [-0.25, 0.1].map((z) => (
          <mesh key={x + ',' + z} position={[x, 0.3, z]}>
            <cylinderGeometry args={[0.02, 0.023, 0.6, 8]} />
            <meshStandardMaterial
              color="#a4a4a7"
              metalness={0.6}
              roughness={0.35}
            />
          </mesh>
        )),
      )}
      <mesh position={[0, 0.76, 0.34]}>
        <boxGeometry args={[0.45, 0.02, 0.29]} />
        <meshStandardMaterial color="#a2a4ae" />
      </mesh>
      {Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 10 }, (_, col) => (
          <mesh
            key={row + '-' + col}
            position={[(col - 4.5) * 0.034, 0.773, 0.27 + row * 0.028]}
          >
            <boxGeometry args={[0.029, 0.005, 0.022]} />
            <meshStandardMaterial color="#35353b" />
          </mesh>
        )),
      )}
      <group position={[0, 0.77, 0.475]} rotation={[0.17, 0, 0]}>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.45, 0.3, 0.014]} />
          <meshStandardMaterial color="#757881" />
        </mesh>
        <mesh position={[0, 0.15, -0.008]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.41, 0.26]} />
          <meshBasicMaterial color="#6376fa" />
        </mesh>
      </group>
    </group>
  )
}

type Props = {
  progress: RefObject<number>
  angle: number
  pose: () => void
  reduced: boolean
  gesture: number

}
export function Character({
  progress,
  angle, pose,
  reduced,
  gesture,

}: Props) {
  const root = useRef<THREE.Group>(null!)
  const desk = useRef<THREE.Group>(null!)
  const { scene, animations } = useGLTF('/models/emiache.glb')
  const { actions } = useAnimations(animations, root)
  const current = useRef<THREE.AnimationAction | null>(null)
  const clock = useRef({ elapsed: 0, index: 0, landed: false })
  useEffect(() => {
    scene.traverse(object => { if(object instanceof THREE.Mesh) object.frustumCulled=false })
  }, [scene])
  useFrame((_, dt) => {
    const p = progress.current

    const working = p >= 0.035
    const sequence = clock.current
    if (p < 0.005 && !reduced) {
      sequence.elapsed += dt
      if (sequence.elapsed >= 2.4) {
        sequence.elapsed = 0
        sequence.index = (sequence.index + 1) % gestures.length
      }
    }
    const name = working
      ? 'Mac Session'
      : reduced && gesture === 0
          ? 'Idle'
          : gestures[(sequence.index + gesture) % gestures.length]
    const key = Object.keys(actions).find((n) => n.endsWith(name))
    const action = key && actions[key]
    if (action && action !== current.current) {
      const old = current.current
      action.reset().fadeIn(0.18).play()
      old?.fadeOut(0.18)
      current.current = action
    }

    if (action && reduced) {
      action.paused = true
      action.time = 0.9
    }
    root.current.position.set(0,working?FLOOR_Y:-.84,0)
    root.current.rotation.y = working ? -.65 + p*2.8 : reduced ? angle : THREE.MathUtils.damp(root.current.rotation.y,angle,12,dt)
    desk.current.visible = working
  })
  return (
    <group
      ref={root}
      onClick={(e) => {
        e.stopPropagation()
        if(progress.current < .035 && e.delta < 6) pose()
      }}
    >
      <primitive object={scene} />
      <group ref={desk} visible={false}>
        <Workstation />
      </group>
    </group>
  )
}
