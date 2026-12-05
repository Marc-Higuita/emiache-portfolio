import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

/**
 * ─── SWAP POINT ────────────────────────────────────────────────────────────
 * When the Blender character is ready, export it as .glb with named clips
 * `idle`, `fall`, `impact` (optional `getup`, `wave`), drop it in
 * /public/models/ and set the path below. Root motion should be "in place":
 * the code moves and rotates the whole character, the clips animate the body.
 */
export const CHARACTER_GLB: string | null = null // e.g. '/models/emiache-character.glb'

/** Scroll progress where the character hits the floor. */
export const IMPACT_AT = 0.55
export const FLOOR_Y = -2.6

type Props = {
  progress: RefObject<number>
  colors: { fg: string; accent: string; surface: string; bg: string }
  onImpact?: () => void
}

/** Shared choreography: where the whole character is for a given scroll progress. */
function rootPose(p: number, t: number, impactAt: number | null) {
  const f = THREE.MathUtils.clamp(p / IMPACT_AT, 0, 1)
  const y = (FLOOR_Y + 0.3) * f * f
  const rotX = -f * (Math.PI / 2 + Math.PI * 2)
  const rotZ = Math.sin(f * Math.PI) * 0.6
  // squash on impact, driven by time so it feels physical even when scrubbing
  let squash = 1
  if (impactAt !== null) {
    const dt = t - impactAt
    squash = 1 - Math.exp(-dt * 7) * Math.sin(dt * 22) * 0.28
  }
  return { f, y, rotX, rotZ, squash }
}

function useImpactClock(progress: RefObject<number>, onImpact?: () => void) {
  const impactAt = useRef<number | null>(null)
  useFrame((state) => {
    const p = progress.current ?? 0
    if (p >= IMPACT_AT && impactAt.current === null) {
      impactAt.current = state.clock.elapsedTime
      onImpact?.()
    } else if (p < IMPACT_AT - 0.01 && impactAt.current !== null) {
      impactAt.current = null
    }
  })
  return impactAt
}

export function Character(props: Props) {
  return CHARACTER_GLB ? <GlbCharacter url={CHARACTER_GLB} {...props} /> : <PlaceholderCharacter {...props} />
}

/* ── Placeholder: a clay figure inspired by the EMIACHE seal (arms open, fin crest). ── */
function PlaceholderCharacter({ progress, colors, onImpact }: Props) {
  const root = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const armL = useRef<THREE.Group>(null!)
  const armR = useRef<THREE.Group>(null!)
  const legL = useRef<THREE.Group>(null!)
  const legR = useRef<THREE.Group>(null!)
  const impactAt = useImpactClock(progress, onImpact)

  const clay = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 }), [])
  const accent = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.4 }), [])
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#111114', roughness: 0.3 }), [])
  useEffect(() => {
    clay.color.set(colors.fg === '#111114' ? '#f4f4f1' : '#ffffff')
    accent.color.set(colors.accent)
  }, [colors, clay, accent])

  useFrame((state) => {
    const p = progress.current ?? 0
    const t = state.clock.elapsedTime
    const { f, y, rotX, rotZ, squash } = rootPose(p, t, impactAt.current)
    const idle = 1 - Math.min(1, f * 6)

    root.current.position.y = y + Math.sin(t * 2) * 0.04 * idle
    root.current.rotation.set(rotX, 0, rotZ)
    root.current.scale.set(1 + (1 - squash) * 0.5, squash, 1 + (1 - squash) * 0.5)

    // head follows the pointer while idle
    const px = state.pointer.x
    const py = state.pointer.y
    head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, px * 0.6 * idle, 0.1)
    head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, -py * 0.3 * idle, 0.1)

    // arms: open (seal pose) while idle, flail while falling, splayed after impact
    const flail = f > 0 && f < 1 ? Math.sin(t * 18) * 0.5 : 0
    const open = idle * (0.15 + Math.sin(t * 2) * 0.05)
    armL.current.rotation.z = -(Math.PI / 2 - 0.35 + open + flail + f * 0.3)
    armR.current.rotation.z = Math.PI / 2 - 0.35 + open + flail + f * 0.3
    legL.current.rotation.z = 0.12 + f * 0.25 + flail * 0.4
    legR.current.rotation.z = -0.12 - f * 0.25 - flail * 0.4
  })

  return (
    <group ref={root}>
      <group scale={0.85}>
      {/* body */}
      <mesh material={clay} castShadow position={[0, 0.05, 0]}>
        <capsuleGeometry args={[0.32, 0.55, 8, 24]} />
      </mesh>
      {/* belly badge */}
      <mesh material={accent} position={[0, 0.08, 0.31]} scale={[1, 1, 0.3]}>
        <sphereGeometry args={[0.12, 24, 16]} />
      </mesh>
      {/* head */}
      <group ref={head} position={[0, 0.78, 0]}>
        <mesh material={clay} castShadow>
          <sphereGeometry args={[0.3, 32, 24]} />
        </mesh>
        <mesh material={dark} position={[-0.1, 0.04, 0.26]}>
          <sphereGeometry args={[0.045, 16, 12]} />
        </mesh>
        <mesh material={dark} position={[0.1, 0.04, 0.26]}>
          <sphereGeometry args={[0.045, 16, 12]} />
        </mesh>
        {/* fin crest, like the rays on top of the seal */}
        {[-0.5, -0.25, 0, 0.25, 0.5].map((a, i) => (
          <mesh key={i} material={accent} position={[Math.sin(a) * 0.3, 0.27 + Math.cos(a) * 0.04, 0]} rotation={[0, 0, -a]}>
            <capsuleGeometry args={[0.035, 0.14, 4, 8]} />
          </mesh>
        ))}
      </group>
      {/* arms */}
      <group ref={armL} position={[-0.3, 0.3, 0]}>
        <mesh material={clay} position={[0, -0.32, 0]} castShadow>
          <capsuleGeometry args={[0.09, 0.45, 6, 12]} />
        </mesh>
      </group>
      <group ref={armR} position={[0.3, 0.3, 0]}>
        <mesh material={clay} position={[0, -0.32, 0]} castShadow>
          <capsuleGeometry args={[0.09, 0.45, 6, 12]} />
        </mesh>
      </group>
      {/* legs */}
      <group ref={legL} position={[-0.14, -0.35, 0]}>
        <mesh material={clay} position={[0, -0.3, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.4, 6, 12]} />
        </mesh>
      </group>
      <group ref={legR} position={[0.14, -0.35, 0]}>
        <mesh material={clay} position={[0, -0.3, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.4, 6, 12]} />
        </mesh>
      </group>
      </group>
    </group>
  )
}

/* ── Real character: same choreography, body animated by the Blender clips. ── */
function GlbCharacter({ url, progress, onImpact }: Props & { url: string }) {
  const root = useRef<THREE.Group>(null!)
  const { scene, animations } = useGLTF(url)
  const { actions } = useAnimations(animations, root)
  const impactAt = useImpactClock(progress, onImpact)
  const phase = useRef<'idle' | 'fall' | 'impact'>('idle')

  useEffect(() => {
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = true
    })
    actions.idle?.reset().play()
  }, [scene, actions])

  useFrame((state) => {
    const p = progress.current ?? 0
    const { f, y, rotX, rotZ, squash } = rootPose(p, state.clock.elapsedTime, impactAt.current)
    root.current.position.y = y
    root.current.rotation.set(actions.fall ? 0 : rotX, 0, actions.fall ? 0 : rotZ)
    root.current.scale.set(1, squash, 1)

    const next = f <= 0.01 ? 'idle' : f < 1 ? 'fall' : 'impact'
    if (next !== phase.current) {
      Object.values(actions).forEach((a) => a?.fadeOut(0.15))
      const a = actions[next] ?? actions.idle
      if (a) {
        a.reset().fadeIn(0.15)
        if (next === 'impact') {
          a.setLoop(THREE.LoopOnce, 1)
          a.clampWhenFinished = true
        }
        a.play()
        if (next === 'fall') a.paused = true
      }
      phase.current = next
    }
    // scrub the fall clip with the scroll
    const fall = actions.fall
    if (phase.current === 'fall' && fall) fall.time = f * fall.getClip().duration
  })

  return <primitive ref={root} object={scene} />
}
