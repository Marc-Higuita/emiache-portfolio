import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { canvasDpr, canvasGl } from '../lib/gpu'

export type Face = 'actuar' | 'dibujar' | 'escribir' | 'reto' | 'comodin'

/**
 * Six faces, four categories. Order = BoxGeometry material order (+X, -X, +Y, -Y, +Z, -Z).
 * Actuar, Dibujar, Escribir and Reto get one face each; the two remaining opposite faces
 * are a wildcard with Leo the fish (the game's guide): the player chooses the category.
 */
export const FACES: Face[] = ['actuar', 'dibujar', 'escribir', 'reto', 'comodin', 'comodin']
export const NORMALS = [
  new THREE.Vector3(1, 0, 0),
  new THREE.Vector3(-1, 0, 0),
  new THREE.Vector3(0, 1, 0),
  new THREE.Vector3(0, -1, 0),
  new THREE.Vector3(0, 0, 1),
  new THREE.Vector3(0, 0, -1),
]

/* Hand-drawn icon paths on a 100×100 grid, stroked into the canvas to look engraved. */
const ICONS: Record<Face, string[]> = {
  actuar: [
    // comedy mask
    'M14 22 C26 16 40 16 50 22 C52 40 46 58 32 62 C18 58 12 40 14 22 Z',
    'M22 32 q4 -4 8 0 M36 32 q4 -4 8 0',
    'M22 44 q10 10 20 0',
    // tragedy mask behind
    'M52 34 C62 28 76 28 86 34 C88 52 82 70 68 74 C56 70 50 56 52 40',
    'M60 46 q4 4 8 0 M72 46 q4 4 8 0',
    'M62 62 q8 -8 16 0',
  ],
  dibujar: [
    // palette
    'M50 18 C26 18 14 34 16 50 C18 66 32 78 46 76 C56 74 52 64 58 60 C66 56 78 64 84 52 C90 34 72 18 50 18 Z',
    'M32 36 a4 4 0 1 0 0.1 0 M48 30 a4 4 0 1 0 0.1 0 M64 34 a4 4 0 1 0 0.1 0 M30 54 a4 4 0 1 0 0.1 0',
    // brush
    'M58 86 L88 40 M84 36 l8 6 M54 90 q-6 2 -6 -4 q2 -6 8 -2',
  ],
  escribir: [
    // paper
    'M18 78 L60 84 L66 40 L26 34 Z',
    'M30 46 l26 4 M28 56 l26 4 M26 66 l18 3',
    // pencil
    'M50 70 L84 18 L92 24 L58 76 L48 80 Z',
    'M80 24 l8 6',
  ],
  reto: [
    // star
    'M50 10 L61 37 L90 38 L67 56 L76 85 L50 68 L24 85 L33 56 L10 38 L39 37 Z',
    // bolt
    'M54 30 L42 52 L52 52 L46 70 L60 46 L50 46 Z',
  ],
  comodin: [
    // Leo the fish
    'M14 50 C26 30 52 28 68 42 L86 30 L80 50 L86 70 L68 58 C52 72 26 70 14 50 Z',
    'M30 46 a4 4 0 1 0 0.1 0',
    'M46 38 q6 12 0 24 M54 40 q5 10 0 20',
  ],
}

export function faceTextures(face: Face) {
  const size = 512
  const make = (bg: string, ink: string, blur: number) => {
    const c = document.createElement('canvas')
    c.width = c.height = size
    const g = c.getContext('2d')!
    g.fillStyle = bg
    g.fillRect(0, 0, size, size)
    // subtle clay grain
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`
      g.fillRect(Math.random() * size, Math.random() * size, 2, 2)
    }
    g.save()
    g.translate(size * 0.14, size * 0.14)
    g.scale((size * 0.72) / 100, (size * 0.72) / 100)
    g.filter = `blur(${blur}px)`
    g.strokeStyle = ink
    g.lineWidth = 4.2
    g.lineCap = 'round'
    g.lineJoin = 'round'
    ICONS[face].forEach((d) => g.stroke(new Path2D(d)))
    g.restore()
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = bg === '#000' ? THREE.NoColorSpace : THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }
  return {
    map: make(({ actuar: '#ffbc44', dibujar: '#9eda6c', escribir: '#aaa5f1', reto: '#fa7382', comodin: '#69d8db' })[face], '#27243b', 0.4),
    bump: make('#fff', '#000', 1.2),
  }
}

/** Box with rounded edges that keeps per-face material groups and UVs. */
export function roundedCube(size = 1, radius = 0.14, seg = 12) {
  const g = new THREE.BoxGeometry(size, size, size, seg, seg, seg)
  const pos = g.attributes.position
  const h = size / 2
  const inner = h - radius
  const v = new THREE.Vector3()
  const c = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    c.set(THREE.MathUtils.clamp(v.x, -inner, inner), THREE.MathUtils.clamp(v.y, -inner, inner), THREE.MathUtils.clamp(v.z, -inner, inner))
    v.sub(c).normalize().multiplyScalar(radius).add(c)
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

type Roll = { start: number; target: THREE.Quaternion; axis: THREE.Vector3; turns: number; from: THREE.Vector3; face: number }

function Die({ rollId, onResult, onClick }: { rollId: number; onResult: (f: Face) => void; onClick: () => void }) {
  const mesh = useRef<THREE.Mesh>(null!)
  const geometry = useMemo(() => roundedCube(1.4, 0.2), [])
  const materials = useMemo(
    () =>
      FACES.map((f) => {
        const { map, bump } = faceTextures(f)
        return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 4, roughness: 0.85, color: '#ffffff' })
      }),
    [],
  )
  const roll = useRef<Roll | null>(null)
  const done = useRef(true)

  useEffect(() => {
    if (rollId === 0) return
    const face = Math.floor(Math.random() * 6)
    const target = new THREE.Quaternion().setFromUnitVectors(NORMALS[face], new THREE.Vector3(0, 1, 0))
    target.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (Math.random() - 0.5) * 0.9))
    roll.current = {
      start: performance.now(),
      target,
      axis: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
      turns: 3 + Math.random() * 2,
      from: new THREE.Vector3((Math.random() - 0.5) * 3, 0, 2),
      face,
    }
    done.current = false
  }, [rollId])

  useFrame((_, dt) => {
    const m = mesh.current
    const r = roll.current
    if (!r) {
      // idle: slow float before the first throw
      m.rotation.y += dt * 0.4
      m.rotation.x = 0.5
      m.position.y = 0.9 + Math.sin(performance.now() / 600) * 0.08
      return
    }
    const t = Math.min(1, (performance.now() - r.start) / 1700)
    const e = easeOut(t)
    const spin = new THREE.Quaternion().setFromAxisAngle(r.axis, (1 - e) * r.turns * Math.PI * 2)
    m.quaternion.copy(r.target).multiply(spin)
    // three decaying bounces
    const bounce = Math.abs(Math.sin(t * Math.PI * 3.2)) * (1 - t) * 1.8
    m.position.set(r.from.x * (1 - e), 0.7 + bounce, r.from.z * (1 - e))
    if (t >= 1 && !done.current) {
      done.current = true
      onResult(FACES[r.face])
    }
  })

  return (
    <mesh
      ref={mesh}
      geometry={geometry}
      material={materials}
      castShadow
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        onClick()
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    />
  )
}

function LookAt() {
  useFrame(({ camera }) => camera.lookAt(0, 0.5, 0))
  return null
}

export default function DiceScene(props: { rollId: number; onResult: (f: Face) => void; onClick: () => void }) {
  return (
    <Canvas shadows dpr={canvasDpr(2)} camera={{ position: [0, 4.2, 4.6], fov: 35 }} gl={canvasGl({ alpha: true })} aria-label="Comuni die">
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 6, 2]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-3, 2, -2]} intensity={0.6} />
      <LookAt />
      <Die {...props} />
      <ContactShadows position={[0, 0, 0]} opacity={0.5} scale={8} blur={2} far={3} />
    </Canvas>
  )
}
