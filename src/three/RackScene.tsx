import { Suspense, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

export type Garment = { id: string; front: string; back?: string; name: string; shorts?: boolean }

/** A shirt: a slightly curved, gently swaying plane with the flat design as texture. Click flips it. */
function Shirt({ g, x, onPick, picked }: { g: Garment; x: number; onPick: () => void; picked: boolean }) {
  const [front, back] = useLoader(THREE.TextureLoader, [g.front, g.back ?? g.front])
  ;[front, back].forEach((t) => (t.colorSpace = THREE.SRGBColorSpace))
  const group = useRef<THREE.Group>(null!)
  const [hover, setHover] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const aspect = front.image ? front.image.width / front.image.height : 1.2
  const w = g.shorts ? 1.25 : 1.7
  const h = w / aspect
  const geo = useMemo(() => {
    const p = new THREE.PlaneGeometry(w, h, 24, 1)
    const pos = p.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i)
      pos.setZ(i, -Math.pow(px / (w / 2), 2) * 0.12) // drape curve
    }
    p.computeVertexNormals()
    return p
  }, [w, h])
  const seed = useMemo(() => Math.random() * 10, [])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const gr = group.current
    const sway = Math.sin(t * 1.3 + seed) * 0.04 + (hover ? Math.sin(t * 6) * 0.05 : 0)
    gr.rotation.z = THREE.MathUtils.lerp(gr.rotation.z, sway, 0.1)
    const targetY = flipped ? Math.PI : 0
    gr.rotation.y = THREE.MathUtils.damp(gr.rotation.y, targetY + (picked ? 0 : 0), 6, dt)
    const s = picked ? 1.12 : hover ? 1.05 : 1
    gr.scale.setScalar(THREE.MathUtils.damp(gr.scale.x, s, 8, dt))
    gr.position.z = THREE.MathUtils.damp(gr.position.z, picked ? 0.6 : 0, 6, dt)
  })

  return (
    <group position={[x, 1.55, 0]}>
      {/* hanger */}
      <mesh position={[0, 0.12, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.1, 0.018, 8, 24, Math.PI * 1.5]} />
        <meshStandardMaterial color="#c9c9c9" metalness={0.8} roughness={0.25} />
      </mesh>
      <group ref={group}>
        <mesh position={[0, -0.06, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.02, g.shorts ? 0.9 : 1.2, 4, 8]} />
          <meshStandardMaterial color="#d8c8a8" roughness={0.6} />
        </mesh>
        <group position={[0, -0.08 - h / 2, 0]}>
          <mesh
            geometry={geo}
            onClick={(e) => {
              e.stopPropagation()
              if (picked && g.back) setFlipped((f) => !f)
              onPick()
            }}
            onPointerOver={(e) => {
              e.stopPropagation()
              setHover(true)
              document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
              setHover(false)
              document.body.style.cursor = ''
            }}
          >
            <meshStandardMaterial map={front} transparent alphaTest={0.4} side={THREE.FrontSide} roughness={0.8} />
          </mesh>
          <mesh geometry={geo} rotation={[0, Math.PI, 0]}>
            <meshStandardMaterial map={back} transparent alphaTest={0.4} side={THREE.FrontSide} roughness={0.8} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

function Rack({ items, picked, setPicked }: { items: Garment[]; picked: string | null; setPicked: (id: string | null) => void }) {
  const gap = 1.95
  const width = (items.length - 1) * gap
  return (
    <group position={[0, -0.2, 0]}>
      <mesh position={[0, 1.7, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, width + 1.6, 16]} />
        <meshStandardMaterial color="#bdbdbd" metalness={0.9} roughness={0.2} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (width / 2 + 0.8), 0.1, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 3.2, 16]} />
          <meshStandardMaterial color="#bdbdbd" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
      {items.map((g, i) => (
        <Shirt key={g.id} g={g} x={i * gap - width / 2} picked={picked === g.id} onPick={() => setPicked(g.id)} />
      ))}
    </group>
  )
}

function CameraPan({ target }: { target: number }) {
  useFrame(({ camera }, dt) => {
    camera.position.x = THREE.MathUtils.damp(camera.position.x, target, 3, dt)
    camera.lookAt(camera.position.x, 0.6, 0)
  })
  return null
}

export default function RackScene({ items, picked, setPicked }: { items: Garment[]; picked: string | null; setPicked: (id: string | null) => void }) {
  const idx = items.findIndex((g) => g.id === picked)
  const gap = 1.95
  const target = idx < 0 ? 0 : idx * gap - ((items.length - 1) * gap) / 2
  return (
    <Canvas flat dpr={[1, 2]} camera={{ position: [0, 0.4, 6.2], fov: 42 }} gl={{ alpha: true }} onPointerMissed={() => setPicked(null)} aria-label="Kit rack">
      <ambientLight intensity={0.9} />
      <directionalLight position={[2, 4, 5]} intensity={1.6} />
      <Suspense fallback={null}>
        <Rack items={items} picked={picked} setPicked={setPicked} />
      </Suspense>
      <ContactShadows position={[0, -1.5, 0]} opacity={0.35} scale={14} blur={2.5} far={4} />
      <CameraPan target={idx < 0 ? 0 : target * 0.6} />
    </Canvas>
  )
}
