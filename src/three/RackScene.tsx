import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import { Canvas, useFrame, useLoader, type ThreeEvent } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

export type Garment = {
  id: string
  front: string
  back: string
  shorts?: boolean
  /** hanger + bar tint */
  tone?: string
}

export const GAP = 2.15

type Ctl = {
  /** pointer ripple, in garment uv space */
  ripple: { id: string; u: number; v: number; amp: number }
  /** extra yaw added by dragging the selected garment */
  yaw: number
}

const SEG_X = 28
const SEG_Y = 30

/** Two curved sheets (front + back) that bulge apart in the middle, so the flat sheet reads as a garment with volume. */
function makeCloth(w: number, h: number, depth: number, shorts: boolean) {
  const g = new THREE.PlaneGeometry(w, h, SEG_X, SEG_Y)
  const pos = g.attributes.position
  const base = new Float32Array(pos.count)
  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i) / (w / 2)
    const ny = pos.getY(i) / (h / 2) // -1 bottom .. 1 top
    // torso is the middle 60%; sleeves stay flatter
    const across = Math.max(0, 1 - Math.pow(Math.abs(nx) / (shorts ? 1 : 0.62), 2))
    const down = shorts ? 1 - Math.pow(Math.max(0, ny), 4) : 0.55 + 0.45 * (1 - Math.pow(Math.max(0, ny), 3))
    base[i] = depth * Math.sqrt(across) * down
    pos.setZ(i, base[i])
  }
  g.computeVertexNormals()
  return { g, base }
}

function Hanger({ shorts, tone }: { shorts?: boolean; tone: string }) {
  const metal = <meshStandardMaterial color="#d9d9de" metalness={0.85} roughness={0.25} />
  if (shorts) {
    return (
      <group>
        <mesh position={[0, 0.12, 0]}>
          <torusGeometry args={[0.08, 0.014, 8, 24, Math.PI * 1.6]} />
          {metal}
        </mesh>
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.05, 1.25, 0.05]} />
          <meshStandardMaterial color={tone} roughness={0.5} />
        </mesh>
        {[-0.5, 0.5].map((x) => (
          <mesh key={x} position={[x, -0.05, 0.03]}>
            <boxGeometry args={[0.07, 0.12, 0.05]} />
            {metal}
          </mesh>
        ))}
      </group>
    )
  }
  return (
    <group>
      <mesh position={[0, 0.16, 0]}>
        <torusGeometry args={[0.08, 0.014, 8, 24, Math.PI * 1.6]} />
        {metal}
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.12, 8]} />
        {metal}
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.27, -0.06, -0.01]} rotation={[0, 0, s * (Math.PI / 2 - 0.4)]}>
          <capsuleGeometry args={[0.03, 0.5, 4, 10]} />
          <meshStandardMaterial color={tone} roughness={0.45} />
        </mesh>
      ))}
    </group>
  )
}

function Cloth({
  g,
  index,
  selected,
  slide,
  onSelect,
  ctl,
  flipped,
  reduced,
}: {
  g: Garment
  index: number
  selected: boolean
  slide: MutableRefObject<number>
  onSelect: (i: number) => void
  ctl: MutableRefObject<Ctl>
  flipped: boolean
  reduced: boolean
}) {
  const [front, back] = useLoader(THREE.TextureLoader, [g.front, g.back])
  useMemo(() => {
    for (const t of [front, back]) {
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
    }
  }, [front, back])
  const aspect = front.image ? front.image.width / front.image.height : 1.2
  const w = g.shorts ? 1.45 : 1.85
  const h = w / aspect
  const cloth = useMemo(() => makeCloth(w, h, g.shorts ? 0.1 : 0.16, !!g.shorts), [w, h, g.shorts])
  const backGeo = useMemo(() => cloth.g.clone(), [cloth])
  const swing = useRef<THREE.Group>(null!)
  const lift = useRef<THREE.Group>(null!)
  const hover = useRef(false)
  const seed = useMemo(() => index * 1.7, [index])
  const amp = useRef(0)
  const rip = useRef({ u: 0.5, v: 0.5 })

  useEffect(() => () => {
    cloth.g.dispose()
    backGeo.dispose()
  }, [cloth, backGeo])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    // distance of this garment from the centre of the view, in slots
    const off = index - slide.current
    const near = Math.max(0, 1 - Math.abs(off))
    // swinging on the bar: rack motion pushes the garment, plus idle sway
    const sway = reduced ? 0 : Math.sin(t * 1.1 + seed) * 0.035 + (hover.current ? Math.sin(t * 7) * 0.03 : 0)
    swing.current.rotation.z = THREE.MathUtils.damp(swing.current.rotation.z, sway, 4, dt)
    // garments away from centre turn a little towards the camera, like a shop rail seen in perspective
    const yaw = selected ? ctl.current.yaw + (flipped ? Math.PI : 0) : THREE.MathUtils.clamp(-off * 0.35, -0.9, 0.9)
    swing.current.rotation.y = THREE.MathUtils.damp(swing.current.rotation.y, yaw, selected ? 7 : 4, dt)
    // lift off the bar when selected
    const L = lift.current
    L.position.z = THREE.MathUtils.damp(L.position.z, selected ? 1.5 : 0, 5, dt)
    L.position.y = THREE.MathUtils.damp(L.position.y, selected ? -0.2 : hover.current ? 0.05 : 0, 5, dt)
    const s = selected ? 1.12 : 0.92 + near * 0.08
    L.scale.setScalar(THREE.MathUtils.damp(L.scale.x, s, 6, dt))

    // touch ripple
    const r = ctl.current.ripple
    if (r.id === g.id && r.amp > 0) {
      amp.current = Math.max(amp.current, r.amp)
      rip.current.u = r.u
      rip.current.v = r.v
      r.amp = 0
    }
    if (amp.current > 0.001) {
      amp.current *= Math.pow(0.12, dt)
      const pos = cloth.g.attributes.position
      const bpos = backGeo.attributes.position
      const uv = cloth.g.attributes.uv
      for (let i = 0; i < pos.count; i++) {
        const du = (uv.getX(i) - rip.current.u) * aspect
        const dv = uv.getY(i) - rip.current.v
        const d = Math.sqrt(du * du + dv * dv)
        const wave = Math.sin(d * 28 - t * 14) * Math.exp(-d * 5) * amp.current
        pos.setZ(i, cloth.base[i] - wave * 0.09)
        bpos.setZ(i, cloth.base[i] + wave * 0.05)
      }
      pos.needsUpdate = true
      bpos.needsUpdate = true
      cloth.g.computeVertexNormals()
      backGeo.computeVertexNormals()
    }
  })

  const touch = (e: ThreeEvent<PointerEvent>) => {
    if (!e.uv) return
    // the back sheet is rotated, so mirror u when touching it
    const u = e.object.userData.back ? 1 - e.uv.x : e.uv.x
    ctl.current.ripple = { id: g.id, u, v: e.uv.y, amp: Math.min(1, 0.35 + Math.abs(e.movementX + e.movementY) * 0.02) }
  }

  const handlers = {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      hover.current = true
      document.body.style.cursor = selected ? 'grab' : 'pointer'
    },
    onPointerOut: () => {
      hover.current = false
      document.body.style.cursor = ''
    },
    onPointerMove: touch,
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation()
      if ((e.nativeEvent as MouseEvent & { dragged?: boolean }).dragged) return
      onSelect(index)
    },
  }

  return (
    <group position={[index * GAP, 0, 0]}>
      <group ref={lift}>
        <group ref={swing}>
          <Hanger shorts={g.shorts} tone={g.tone ?? '#c8a77a'} />
          <group position={[0, (g.shorts ? -0.02 : -0.02) - h / 2, 0]}>
            <mesh geometry={cloth.g} {...handlers} castShadow>
              <meshStandardMaterial map={front} alphaTest={0.5} roughness={0.85} side={THREE.FrontSide} />
            </mesh>
            <mesh geometry={backGeo} rotation={[0, Math.PI, 0]} userData={{ back: true }} {...handlers}>
              <meshStandardMaterial map={back} alphaTest={0.5} roughness={0.85} side={THREE.FrontSide} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}

function Rail({ count }: { count: number }) {
  const len = (count - 1) * GAP + 2.4
  const chrome = <meshStandardMaterial color="#e5e5ea" metalness={0.9} roughness={0.18} />
  return (
    <group position={[((count - 1) * GAP) / 2, 0.24, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, len, 20]} />
        {chrome}
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[(s * len) / 2, 0, 0]}>
          <mesh position={[0, -1.75, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 3.5, 16]} />
            {chrome}
          </mesh>
          <mesh position={[0, -3.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 1.2, 16]} />
            {chrome}
          </mesh>
        </group>
      ))}
    </group>
  )
}

function FloorShadow({ count }: { count: number }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 128
    c.height = 128
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, 'rgba(40,10,60,0.35)')
    grad.addColorStop(1, 'rgba(40,10,60,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[((count - 1) * GAP) / 2, -3.26, 0]}>
      <planeGeometry args={[(count - 1) * GAP + 5, 2.4]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  )
}

function RackRig({
  items,
  slide,
  target,
  selected,
  onSelect,
  ctl,
  flipped,
  reduced,
}: {
  items: Garment[]
  slide: MutableRefObject<number>
  target: MutableRefObject<number>
  selected: number | null
  onSelect: (i: number) => void
  ctl: MutableRefObject<Ctl>
  flipped: boolean
  reduced: boolean
}) {
  const rack = useRef<THREE.Group>(null!)
  useFrame((_, dt) => {
    slide.current = THREE.MathUtils.damp(slide.current, target.current, reduced ? 20 : 5, dt)
    rack.current.position.x = -slide.current * GAP
    if (selected === null) ctl.current.yaw = THREE.MathUtils.damp(ctl.current.yaw, 0, 4, dt)
  })
  return (
    <group ref={rack} position={[0, 1.05, 0]}>
      <Rail count={items.length} />
      <FloorShadow count={items.length} />
      {items.map((g, i) => (
        <Cloth
          key={g.id}
          g={g}
          index={i}
          selected={selected === i}
          slide={slide}
          onSelect={onSelect}
          ctl={ctl}
          flipped={selected === i && flipped}
          reduced={reduced}
        />
      ))}
    </group>
  )
}

export default function RackScene({
  items,
  index,
  setIndex,
  selected,
  setSelected,
  flipped,
  reduced = false,
}: {
  items: Garment[]
  index: number
  setIndex: (i: number) => void
  selected: number | null
  setSelected: (i: number | null) => void
  flipped: boolean
  reduced?: boolean
}) {
  const slide = useRef(index)
  const target = useRef(index)
  const ctl = useRef<Ctl>({ ripple: { id: '', u: 0, v: 0, amp: 0 }, yaw: 0 })
  const [, force] = useState(0)
  target.current = index

  // horizontal drag: slides the rail, or spins the garment that is out
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = wrap.current!
    let start: { x: number; y: number; slide: number; yaw: number } | null = null
    let moved = 0
    const down = (e: PointerEvent) => {
      start = { x: e.clientX, y: e.clientY, slide: target.current, yaw: ctl.current.yaw }
      moved = 0
    }
    const move = (e: PointerEvent) => {
      if (!start) return
      const dx = e.clientX - start.x
      moved = Math.max(moved, Math.abs(dx))
      if (moved < 6) return
      if (selectedRef.current !== null) {
        ctl.current.yaw = start.yaw + dx * 0.012
      } else {
        const w = el.clientWidth
        target.current = THREE.MathUtils.clamp(start.slide - (dx / w) * 3.2, 0, items.length - 1)
      }
    }
    const up = () => {
      if (start && moved >= 6 && selectedRef.current === null) {
        const i = Math.round(target.current)
        target.current = i
        setIndexRef.current(i)
        force((n) => n + 1)
      }
      start = null
    }
    // flag clicks that were really drags, so they don't select
    const click = (e: MouseEvent) => {
      if (moved >= 6) (e as MouseEvent & { dragged?: boolean }).dragged = true
    }
    el.addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    el.addEventListener('click', click, true)
    return () => {
      el.removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      el.removeEventListener('click', click, true)
    }
  }, [items.length])
  const selectedRef = useRef(selected)
  selectedRef.current = selected
  const setIndexRef = useRef(setIndex)
  setIndexRef.current = setIndex
  useEffect(() => {
    if (selected !== null) ctl.current.yaw = 0
  }, [selected])

  return (
    <div ref={wrap} className="h-full w-full touch-pan-y select-none">
      <Canvas
        flat
        dpr={[1, 2]}
        camera={{ position: [0, 0.1, 6.4], fov: 40 }}
        gl={{ alpha: true, antialias: true }}
        onPointerMissed={(e) => {
          if (!(e as MouseEvent & { dragged?: boolean }).dragged) setSelected(null)
        }}
        aria-label="3D kit rack"
      >
        <hemisphereLight args={['#ffffff', '#e6d6f0', 1.6]} />
        <directionalLight position={[3, 5, 6]} intensity={1.5} />
        <directionalLight position={[-4, 2, -5]} intensity={0.7} color="#ffd6ea" />
        <Environment resolution={64}>
          <Lightformer intensity={2} position={[0, 4, 4]} scale={[8, 2, 1]} />
          <Lightformer intensity={1} position={[-5, 1, 2]} scale={[2, 6, 1]} color="#ffd1e6" />
        </Environment>
        <Suspense fallback={null}>
          <RackRig
            items={items}
            slide={slide}
            target={target}
            selected={selected}
            onSelect={(i) => {
              if (selected === i) return
              setIndex(i)
              setSelected(i)
            }}
            ctl={ctl}
            flipped={flipped}
            reduced={reduced}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
