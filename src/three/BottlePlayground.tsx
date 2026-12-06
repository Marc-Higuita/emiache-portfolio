import { Suspense, forwardRef, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js'
import * as THREE from 'three'

const URL = '/models/cerveza-3cordilleras.glb'
const SCALE = 2.5

export type StickerDef = { id: string; src: string; aspect: number }
/** A sticker stuck on the bottle, in the bottle mesh's local space. */
export type Stuck = { key: number; id: string; p: [number, number, number]; n: [number, number, number]; rot: number; size: number }

export type PlaygroundApi = {
  /** Stick at a client (screen) point. Returns false when the point misses the bottle. */
  dropAt: (clientX: number, clientY: number, id: string) => boolean
  /** Stick at a preset spot on the visible face (keyboard / "Stick something cool"). */
  stickPreset: (id: string, slot: number) => void
  rotate: (delta: number) => void
}

type Props = {
  stickers: StickerDef[]
  stuck: Stuck[]
  onStick: (s: Omit<Stuck, 'key'>) => void
  onPeel: (key: number) => void
  selected: string | null
  active: boolean
  reduced: boolean
}

function useMaps(stickers: StickerDef[]) {
  const tex = useLoader(THREE.TextureLoader, stickers.map((s) => s.src))
  return useMemo(() => {
    const m: Record<string, THREE.Texture> = {}
    stickers.forEach((s, i) => {
      tex[i].colorSpace = THREE.SRGBColorSpace
      tex[i].anisotropy = 4
      m[s.id] = tex[i]
    })
    return m
  }, [tex, stickers])
}

function Decal({ mesh, space, s, map, aspect, order, onPeel, reduced }: { mesh: THREE.Mesh; space: THREE.Object3D; s: Stuck; map: THREE.Texture; aspect: number; order: number; onPeel: (k: number) => void; reduced: boolean }) {
  const ref = useRef<THREE.Mesh>(null!)
  const t = useRef(reduced ? 1 : 0)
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
    ;(ref.current.material as THREE.MeshStandardMaterial).opacity = t.current
  }, [])
  useFrame((_, dt) => {
    if (t.current >= 1) return
    t.current = Math.min(1, t.current + dt * 5)
    const m = ref.current.material as THREE.MeshStandardMaterial
    m.opacity = t.current
  })
  return (
    <mesh
      ref={ref}
      geometry={geo}
      renderOrder={10 + order}
      onClick={(e) => {
        e.stopPropagation()
        onPeel(s.key)
      }}
    >
      <meshStandardMaterial map={map} transparent alphaTest={0.25} depthTest depthWrite={false} polygonOffset polygonOffsetFactor={-4 - order} roughness={0.35} metalness={0} />
    </mesh>
  )
}

const Rig = forwardRef<PlaygroundApi, Props>(function Rig({ stickers, stuck, onStick, onPeel, selected, reduced }, api) {
  const { scene } = useGLTF(URL)
  const maps = useMaps(stickers)
  const aspects = useMemo(() => Object.fromEntries(stickers.map((s) => [s.id, s.aspect])), [stickers])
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
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null)
  const { camera, gl, size } = useThree()
  const ray = useMemo(() => new THREE.Raycaster(), [])

  useFrame((state, dt) => {
    const idle = reduced || drag.current ? 0 : Math.sin(state.clock.elapsedTime * 0.5) * 0.08
    yaw.current = THREE.MathUtils.damp(yaw.current, goal.current + idle, 7, dt)
    spin.current.rotation.y = yaw.current
  })

  const stickFromHit = (hit: THREE.Intersection, id: string) => {
    const local = body.worldToLocal(hit.point.clone())
    const nWorld = hit.face!.normal.clone().transformDirection(hit.object.matrixWorld)
    const nLocal = nWorld.transformDirection(body.matrixWorld.clone().invert())
    onStick({ id, p: [local.x, local.y, local.z], n: [nLocal.x, nLocal.y, nLocal.z], rot: (Math.random() - 0.5) * 0.7, size: 0.34 + Math.random() * 0.1 })
  }
  const castAt = (ndc: THREE.Vector2) => {
    ray.setFromCamera(ndc, camera)
    return ray.intersectObject(body, false)[0]
  }

  useImperativeHandle(api, () => ({
    dropAt(cx, cy, id) {
      const r = gl.domElement.getBoundingClientRect()
      const hit = castAt(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1))
      if (!hit) return false
      stickFromHit(hit, id)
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
      if (hit) stickFromHit(hit, id)
    },
    rotate(d) {
      goal.current += d
    },
  }))

  return (
    <group position={[0, -1.12, 0]}>
      <group
        ref={spin}
        scale={SCALE}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, start: goal.current, moved: false }
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          const dx = e.clientX - drag.current.x
          if (Math.abs(dx) > 5) drag.current.moved = true
          if (drag.current.moved) goal.current = drag.current.start + (dx / size.width) * 5
        }}
        onPointerUp={(e: ThreeEvent<PointerEvent>) => {
          const d = drag.current
          drag.current = null
          if (d && !d.moved && selected && e.intersections[0]?.object === body) stickFromHit(e.intersections[0], selected)
        }}
        onPointerLeave={() => (drag.current = null)}
      >
        <primitive object={scene} />
        {stuck.map((s, i) =>
          maps[s.id] && spin.current ? <Decal key={s.key} mesh={body} space={spin.current} s={s} map={maps[s.id]} aspect={aspects[s.id]} order={i} onPeel={onPeel} reduced={reduced} /> : null,
        )}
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
  camera.position.set(0, 0.35, a < 0.8 ? 6.6 : 5.4)
  camera.lookAt(0, 0.05, 0)
  return null
}

const BottlePlayground = forwardRef<PlaygroundApi, Props>(function BottlePlayground(props, ref) {
  return (
    <Canvas frameloop={props.active ? 'always' : 'never'} dpr={[1, 2]} camera={{ fov: 32, position: [0, 0.35, 5.4] }} style={{ touchAction: 'pan-y' }} gl={{ alpha: true, antialias: true }}>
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
