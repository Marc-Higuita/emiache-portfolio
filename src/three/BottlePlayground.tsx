import { Suspense, forwardRef, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js'
import * as THREE from 'three'
import { canvasDpr, canvasGl } from '../lib/gpu'

const URL = '/models/cerveza-3cordilleras.glb'
const SCALE = 2.5

export type StickerDef = { id: string; src: string; aspect: number }
/** A sticker stuck on the bottle, in the bottle mesh's local space. */
export type Stuck = { key: number; id: string; p: [number, number, number]; n: [number, number, number]; rot: number; size: number }

export type Tool = 'stick' | 'move' | 'rotate' | 'erase'

export type PlaygroundApi = {
  /** Stick at a client (screen) point. Returns false when the point misses the bottle. */
  dropAt: (clientX: number, clientY: number, id: string) => boolean
  /** Show a see-through preview where the sticker would land (null hides it). Returns whether it hits. */
  preview: (clientX: number, clientY: number, id: string | null) => boolean
  /** Stick at a preset spot on the visible face (keyboard / "Stick something cool"). */
  stickPreset: (id: string, slot: number) => void
  rotate: (delta: number) => void
}

type Props = {
  stickers: StickerDef[]
  stuck: Stuck[]
  onStick: (s: Omit<Stuck, 'key'>) => void
  onPeel: (key: number) => void
  /** move / rotate edits to a stuck sticker */
  onEdit: (key: number, patch: Partial<Stuck>, commit: boolean) => void
  selected: string | null
  tool: Tool
  active: boolean
  reduced: boolean
  /** called when the visitor touches the bottle (pauses the slow spin) */
  onTouch?: () => void
}

/** Sticker textures load on first use, so 40+ stickers cost nothing until they are stuck. */
const cache = new Map<string, THREE.Texture>()
const loader = new THREE.TextureLoader()
function tex(src: string) {
  let t = cache.get(src)
  if (!t) {
    t = loader.load(src)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    cache.set(src, t)
  }
  return t
}

type DecalProps = {
  mesh: THREE.Mesh
  space: THREE.Object3D
  s: Stuck
  map: THREE.Texture
  aspect: number
  order: number
  reduced: boolean
  ghost?: boolean
  onDown?: (e: ThreeEvent<PointerEvent>, s: Stuck) => void
}
function Decal({ mesh, space, s, map, aspect, order, reduced, ghost, onDown }: DecalProps) {
  const ref = useRef<THREE.Mesh>(null!)
  const t = useRef(reduced || ghost ? 1 : 0)
  const top = ghost ? 0.6 : 1
  const geo = useMemo(() => {
    mesh.updateMatrixWorld(true)
    const p = mesh.localToWorld(new THREE.Vector3(...s.p))
    const n = new THREE.Vector3(...s.n).transformDirection(mesh.matrixWorld)
    const helper = new THREE.Object3D()
    helper.position.copy(p)
    helper.lookAt(p.clone().add(n))
    helper.rotateZ(s.rot)
    const w = aspect >= 1 ? s.size : s.size * aspect
    const g = new DecalGeometry(mesh, p, helper.rotation, new THREE.Vector3(w, w / aspect, s.size * 0.9))
    space.updateMatrixWorld(true)
    g.applyMatrix4(space.matrixWorld.clone().invert()) // decals live in the spinning group
    return g
  }, [mesh, space, s, aspect])
  useLayoutEffect(() => () => geo.dispose(), [geo])
  useLayoutEffect(() => {
    ;(ref.current.material as THREE.MeshStandardMaterial).opacity = t.current * top
  }, [top])
  useFrame((_, dt) => {
    if (t.current >= 1) return
    t.current = Math.min(1, t.current + dt * 5)
    const m = ref.current.material as THREE.MeshStandardMaterial
    m.opacity = t.current * top
  })
  return (
    <mesh
      ref={ref}
      geometry={geo}
      renderOrder={10 + order}
      raycast={ghost ? () => null : undefined}
      onPointerDown={
        onDown &&
        ((e) => {
          e.stopPropagation()
          onDown(e, s)
        })
      }
    >
      <meshStandardMaterial map={map} transparent alphaTest={ghost ? 0.1 : 0.25} depthTest depthWrite={false} polygonOffset polygonOffsetFactor={-4 - order} roughness={0.35} metalness={0} />
    </mesh>
  )
}

const Rig = forwardRef<PlaygroundApi, Props>(function Rig({ stickers, stuck, onStick, onPeel, onEdit, selected, tool, reduced, onTouch }, api) {
  const { scene } = useGLTF(URL)
  const aspects = useMemo(() => Object.fromEntries(stickers.map((s) => [s.id, s.aspect])), [stickers])
  const srcs = useMemo(() => Object.fromEntries(stickers.map((s) => [s.id, s.src])), [stickers])
  const body = useMemo(() => {
    let best: THREE.Mesh | null = null
    let count = 0
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) {
        const c = m.geometry.attributes.position.count
        if (c > count) {
          count = c
          best = m
        }
      }
    })
    return best as unknown as THREE.Mesh
  }, [scene])
  const spin = useRef<THREE.Group>(null!)
  const yaw = useRef(0)
  const goal = useRef(0)
  const lastTouch = useRef(-10)
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null)
  const moving = useRef<{ key: number } | null>(null)
  const [ghost, setGhost] = useState<Stuck | null>(null)
  const [ready, setReady] = useState(false)
  const { camera, gl, size, clock } = useThree()
  const ray = useMemo(() => new THREE.Raycaster(), [])

  const touch = () => {
    lastTouch.current = clock.elapsedTime
    onTouch?.()
  }

  useFrame((state, dt) => {
    if (!ready) setReady(true)
    // slow spin, paused while the visitor interacts and for a moment after
    const idleFor = state.clock.elapsedTime - lastTouch.current
    if (!reduced && !drag.current && !moving.current && !ghost && idleFor > 2.6) goal.current += dt * 0.22 * Math.min(1, (idleFor - 2.6) / 1.5)
    yaw.current = THREE.MathUtils.damp(yaw.current, goal.current, 7, dt)
    spin.current.rotation.y = yaw.current
  })

  const fromHit = (hit: THREE.Intersection) => {
    const local = body.worldToLocal(hit.point.clone())
    const nWorld = hit.face!.normal.clone().transformDirection(hit.object.matrixWorld)
    const nLocal = nWorld.transformDirection(body.matrixWorld.clone().invert())
    return { p: [local.x, local.y, local.z] as Stuck['p'], n: [nLocal.x, nLocal.y, nLocal.z] as Stuck['n'] }
  }
  const stickFromHit = (hit: THREE.Intersection, id: string) => {
    onStick({ id, ...fromHit(hit), rot: (Math.random() - 0.5) * 0.7, size: 0.34 + Math.random() * 0.1 })
  }
  const castClient = (cx: number, cy: number) => {
    const r = gl.domElement.getBoundingClientRect()
    ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), camera)
    return ray.intersectObject(body, false)[0]
  }

  useImperativeHandle(api, () => ({
    dropAt(cx, cy, id) {
      setGhost(null)
      const hit = castClient(cx, cy)
      if (!hit) return false
      touch()
      stickFromHit(hit, id)
      return true
    },
    preview(cx, cy, id) {
      if (!id) {
        setGhost(null)
        return false
      }
      const hit = castClient(cx, cy)
      touch()
      if (!hit) {
        setGhost(null)
        return false
      }
      const f = fromHit(hit)
      setGhost((g) => (g && g.id === id && Math.hypot(g.p[0] - f.p[0], g.p[1] - f.p[1], g.p[2] - f.p[2]) < 0.004 ? g : { key: -1, id, ...f, rot: 0, size: 0.38 }))
      return true
    },
    stickPreset(id, slot) {
      // aim at the face turned to the camera: offsets around the axis, heights on the body
      const spots = [[0, 0.42], [-0.45, 0.3], [0.45, 0.55], [0.25, 0.22], [-0.3, 0.6], [0.5, 0.36]]
      const [off, y] = spots[slot % spots.length]
      const th = -spin.current.rotation.y + off
      spin.current.updateMatrixWorld(true)
      const from = spin.current.localToWorld(new THREE.Vector3(Math.sin(th) * 2, y, Math.cos(th) * 2))
      const to = spin.current.localToWorld(new THREE.Vector3(0, y, 0))
      ray.set(from, to.sub(from).normalize())
      const hit = ray.intersectObject(body, false)[0]
      touch()
      if (hit) stickFromHit(hit, id)
    },
    rotate(d) {
      touch()
      goal.current += d
    },
  }))

  const onDecalDown = (e: ThreeEvent<PointerEvent>, s: Stuck) => {
    touch()
    if (tool === 'erase') onPeel(s.key)
    else if (tool === 'rotate') onEdit(s.key, { rot: s.rot + Math.PI / 6 }, true)
    else if (tool === 'move') {
      moving.current = { key: s.key }
      ;(e.target as Element | null)?.setPointerCapture?.(e.pointerId)
    } else {
      // stick tool: start a normal bottle drag so the decal doesn't block spinning
      drag.current = { x: e.clientX, start: goal.current, moved: false }
    }
  }

  return (
    <group position={[0, -1.12, 0]}>
      <group
        ref={spin}
        scale={SCALE}
        onPointerDown={(e) => {
          touch()
          drag.current = { x: e.clientX, start: goal.current, moved: false }
        }}
        onPointerMove={(e) => {
          if (moving.current) {
            const hit = e.intersections.find((i) => i.object === body)
            if (hit) onEdit(moving.current.key, fromHit(hit), false)
            touch()
            return
          }
          if (!drag.current) return
          const dx = e.clientX - drag.current.x
          if (Math.abs(dx) > 5) drag.current.moved = true
          if (drag.current.moved) {
            goal.current = drag.current.start + (dx / size.width) * (e.pointerType === 'mouse' ? 5 : 8)
            touch()
          }
        }}
        onPointerUp={(e: ThreeEvent<PointerEvent>) => {
          if (moving.current) {
            onEdit(moving.current.key, {}, true)
            moving.current = null
            return
          }
          const d = drag.current
          drag.current = null
          const hit = e.intersections.find((i) => i.object === body)
          if (d && !d.moved && tool === 'stick' && selected && hit) stickFromHit(hit, selected)
        }}
        onPointerLeave={() => {
          drag.current = null
          if (moving.current) {
            onEdit(moving.current.key, {}, true)
            moving.current = null
          }
        }}
      >
        <primitive object={scene} />
        {ready &&
          stuck.map((s, i) =>
            srcs[s.id] ? <Decal key={s.key} mesh={body} space={spin.current} s={s} map={tex(srcs[s.id])} aspect={aspects[s.id]} order={i} reduced={reduced} onDown={onDecalDown} /> : null,
          )}
        {ready && ghost && srcs[ghost.id] && <Decal key="ghost" mesh={body} space={spin.current} s={ghost} map={tex(srcs[ghost.id])} aspect={aspects[ghost.id]} order={stuck.length} reduced ghost />}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <circleGeometry args={[0.95, 48]} />
        <meshBasicMaterial color="#000" transparent opacity={0.16} depthWrite={false} />
      </mesh>
    </group>
  )
})

function Fit() {
  const { camera, size } = useThree()
  const a = size.width / size.height
  camera.position.set(0, 0.3, a < 0.8 ? 6.6 : 5.6)
  camera.lookAt(0, 0.05, 0)
  return null
}

const BottlePlayground = forwardRef<PlaygroundApi, Props>(function BottlePlayground(props, ref) {
  return (
    <Canvas frameloop={props.active ? 'always' : 'never'} dpr={canvasDpr(2)} camera={{ fov: 32, position: [0, 0.35, 5.4] }} style={{ touchAction: 'pan-y' }} gl={canvasGl({ alpha: true, antialias: true })}>
      <Fit />
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 5, 6]} intensity={1.8} />
      <Environment resolution={64}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 4]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={2} position={[-5, 1, 2]} scale={[2, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#d7ff3a" position={[5, 0, 1]} scale={[2, 6, 1]} />
      </Environment>
      <Suspense fallback={null}>
        <Rig ref={ref} {...props} />
      </Suspense>
    </Canvas>
  )
})
export default BottlePlayground

useGLTF.preload(URL)
