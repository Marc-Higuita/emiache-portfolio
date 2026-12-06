import { Suspense, useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

export type StickerDef = { id: string; src: string; aspect: number }

export type Placed = {
  key: number
  id: string
  /** 'lid' = flat laptop lid, 'bottle' = wraps the cylinder */
  on: 'lid' | 'bottle'
  /** lid: local x/y on the lid face. bottle: theta (rad) / y */
  a: number
  b: number
  rot: number
  size: number
}

type Props = {
  stickers: StickerDef[]
  placed: Placed[]
  onPlace: (p: Omit<Placed, 'key' | 'id'>) => void
  onPeel: (key: number) => void
  reduced: boolean
}

const LID_W = 3.4
const LID_H = 2.25
const BOTTLE_R = 0.46
const BOTTLE_H = 2.1
const BOTTLE_X = 2.75

function useStickerTextures(stickers: StickerDef[]) {
  const tex = useLoader(THREE.TextureLoader, stickers.map((s) => s.src))
  return useMemo(() => {
    const m: Record<string, THREE.Texture> = {}
    stickers.forEach((s, i) => {
      const t = tex[i]
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 4
      m[s.id] = t
    })
    return m
  }, [tex, stickers])
}

/** Small "slap" animation: the sticker starts big and lifted, then lands flat. */
function useSlap(reduced: boolean) {
  const ref = useRef<THREE.Mesh>(null)
  const t = useRef(reduced ? 1 : 0)
  useFrame((_, dt) => {
    if (!ref.current || t.current >= 1) return
    t.current = Math.min(1, t.current + dt * 4.5)
    const e = 1 - Math.pow(1 - t.current, 3)
    const s = 1.35 - 0.35 * e
    ref.current.scale.setScalar(s)
    ;(ref.current.material as THREE.MeshStandardMaterial).opacity = Math.min(1, t.current * 2.5)
  })
  return ref
}

function stickerMaterial(map: THREE.Texture) {
  return (
    <meshStandardMaterial
      map={map}
      transparent
      alphaTest={0.25}
      roughness={0.35}
      metalness={0}
      depthWrite={false}
      side={THREE.FrontSide}
    />
  )
}

function LidSticker({ p, map, aspect, onPeel, reduced, dragged, order }: { order: number; p: Placed; map: THREE.Texture; aspect: number; onPeel: (k: number) => void; reduced: boolean; dragged: MutableRefObject<boolean> }) {
  const ref = useSlap(reduced)
  const w = aspect >= 1 ? p.size : p.size * aspect
  const h = aspect >= 1 ? p.size / aspect : p.size
  // keep the whole sticker on the lid, and stack later stickers on top
  const x = THREE.MathUtils.clamp(p.a, -LID_W / 2 + w / 2 + 0.05, LID_W / 2 - w / 2 - 0.05)
  const y = THREE.MathUtils.clamp(p.b, -LID_H / 2 + h / 2 + 0.05, LID_H / 2 - h / 2 - 0.05)
  return (
    <mesh
      ref={ref}
      renderOrder={order}
      position={[x, y, 0.042 + order * 0.0012]}
      rotation={[0, 0, p.rot]}
      onClick={(e) => {
        e.stopPropagation()
        if (!dragged.current) onPeel(p.key)
      }}
    >
      <planeGeometry args={[w, h]} />
      {stickerMaterial(map)}
    </mesh>
  )
}

function BottleSticker({ p, map, aspect, onPeel, reduced, dragged, order }: { order: number; p: Placed; map: THREE.Texture; aspect: number; onPeel: (k: number) => void; reduced: boolean; dragged: MutableRefObject<boolean> }) {
  const ref = useSlap(reduced)
  const w = Math.min(aspect >= 1 ? p.size : p.size * aspect, BOTTLE_R * 2.6)
  const h = w / aspect
  const r = BOTTLE_R + 0.004 + order * 0.0015
  const len = w / r
  const geo = useMemo(() => new THREE.CylinderGeometry(r, r, h, 32, 1, true, p.a - len / 2, len), [r, h, p.a, len])
  return (
    <mesh
      ref={ref}
      geometry={geo}
      renderOrder={order}
      position={[0, THREE.MathUtils.clamp(p.b, -BOTTLE_H / 2 + h / 2 + 0.05, BOTTLE_H / 2 - h / 2 - 0.05), 0]}
      onClick={(e) => {
        e.stopPropagation()
        if (!dragged.current) onPeel(p.key)
      }}
    >
      {stickerMaterial(map)}
    </mesh>
  )
}

function Rig({ stickers, placed, onPlace, onPeel, reduced }: Props) {
  const maps = useStickerTextures(stickers)
  const aspects = useMemo(() => Object.fromEntries(stickers.map((s) => [s.id, s.aspect])), [stickers])
  const group = useRef<THREE.Group>(null)
  const lid = useRef<THREE.Group>(null)
  const bottle = useRef<THREE.Group>(null)
  const yaw = useRef(-0.25)
  const target = useRef(-0.25)
  const drag = useRef<{ x: number; start: number } | null>(null)
  const dragged = useRef(false)
  const { size } = useThree()

  useFrame((state, dt) => {
    if (!group.current) return
    const idle = reduced || drag.current ? 0 : Math.sin(state.clock.elapsedTime * 0.4) * 0.06
    yaw.current += (target.current + idle - yaw.current) * Math.min(1, dt * 6)
    group.current.rotation.y = yaw.current
  })

  const down = (e: ThreeEvent<PointerEvent>) => {
    drag.current = { x: e.clientX, start: target.current }
    dragged.current = false
    ;(e.target as Element | null)?.setPointerCapture?.(e.pointerId)
  }
  const move = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    if (Math.abs(dx) > 6) dragged.current = true
    target.current = THREE.MathUtils.clamp(drag.current.start + (dx / size.width) * 3.2, -1.1, 0.7)
  }
  const up = () => {
    drag.current = null
  }

  const placeOn = (e: ThreeEvent<MouseEvent>, on: 'lid' | 'bottle') => {
    e.stopPropagation()
    if (dragged.current) return
    const obj = on === 'lid' ? lid.current : bottle.current
    if (!obj) return
    const local = obj.worldToLocal(e.point.clone())
    const rot = (Math.random() - 0.5) * 0.6
    if (on === 'lid') {
      const a = THREE.MathUtils.clamp(local.x, -LID_W / 2 + 0.35, LID_W / 2 - 0.35)
      const b = THREE.MathUtils.clamp(local.y, -LID_H / 2 + 0.35, LID_H / 2 - 0.35)
      onPlace({ on, a, b, rot, size: 0.85 + Math.random() * 0.35 })
    } else {
      const theta = Math.atan2(local.x, local.z)
      const b = THREE.MathUtils.clamp(local.y, -BOTTLE_H / 2 + 0.4, BOTTLE_H / 2 - 0.45)
      onPlace({ on, a: theta, b, rot: 0, size: 0.75 + Math.random() * 0.2 })
    }
  }

  return (
    <group ref={group} position={[-0.75, -0.15, 0]} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}>
      {/* drag catcher behind everything */}
      <mesh position={[0, 0, -3]} visible={false}>
        <planeGeometry args={[40, 40]} />
      </mesh>

      {/* LAPTOP: closed-ish lid seen from behind, base in front */}
      <group ref={lid} position={[0, 0.35, 0]} rotation={[-0.12, 0, 0]}>
        <RoundedBox args={[LID_W, LID_H, 0.08]} radius={0.06} smoothness={4} onClick={(e) => placeOn(e, 'lid')}>
          <meshStandardMaterial color="#c9ccd3" metalness={0.6} roughness={0.32} />
        </RoundedBox>
        {placed
          .filter((p) => p.on === 'lid')
          .map((p, i) => (
            <LidSticker key={p.key} order={i + 1} p={p} map={maps[p.id]} aspect={aspects[p.id]} onPeel={onPeel} reduced={reduced} dragged={dragged} />
          ))}
      </group>
      <RoundedBox args={[LID_W + 0.1, 0.1, 2.2]} radius={0.04} smoothness={3} position={[0, 0.35 - LID_H / 2 - 0.06, -1.05]}>
        <meshStandardMaterial color="#b4b8c0" metalness={0.6} roughness={0.38} />
      </RoundedBox>

      {/* BOTTLE */}
      <group ref={bottle} position={[BOTTLE_X, 0.32, 0.3]}>
        <mesh onClick={(e) => placeOn(e, 'bottle')}>
          <cylinderGeometry args={[BOTTLE_R, BOTTLE_R, BOTTLE_H, 48]} />
          <meshStandardMaterial color="#1b2a9c" metalness={0.35} roughness={0.3} />
        </mesh>
        <mesh position={[0, BOTTLE_H / 2 + 0.12, 0]}>
          <cylinderGeometry args={[BOTTLE_R * 0.78, BOTTLE_R, 0.24, 40]} />
          <meshStandardMaterial color="#f7d417" roughness={0.45} />
        </mesh>
        <mesh position={[0, BOTTLE_H / 2 + 0.32, 0]}>
          <cylinderGeometry args={[0.13, 0.16, 0.18, 24]} />
          <meshStandardMaterial color="#111" roughness={0.6} />
        </mesh>
        {placed
          .filter((p) => p.on === 'bottle')
          .map((p, i) => (
            <BottleSticker key={p.key} order={i + 1} p={p} map={maps[p.id]} aspect={aspects[p.id]} onPeel={onPeel} reduced={reduced} dragged={dragged} />
          ))}
      </group>

      {/* floor shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.9, 0.35 - LID_H / 2 - 0.12, -0.3]}>
        <circleGeometry args={[2.9, 48]} />
        <meshBasicMaterial color="#000" transparent opacity={0.09} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Fit() {
  const { camera, size } = useThree()
  const a = size.width / size.height
  const z = Math.max(7.4, 8.6 / a)
  camera.position.set(0, 0.5, z)
  camera.lookAt(0, 0, 0)
  return null
}

export default function StickerScene(props: Props) {
  return (
    <Canvas flat dpr={[1, 2]} camera={{ fov: 40, position: [0, 0.5, 7.4] }} style={{ touchAction: 'pan-y' }}>
      <Fit />
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 6]} intensity={1.6} />
      <Environment resolution={64}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 4]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-5, 1, 2]} scale={[2, 6, 1]} />
      </Environment>
      <Suspense fallback={null}>
        <Rig {...props} />
      </Suspense>
    </Canvas>
  )
}
