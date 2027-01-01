import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Guest } from './DeviceScene'
import { Canvas, useFrame, useLoader, type ThreeEvent } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { FACES, NORMALS, faceTextures, roundedCube, type Face } from './Dice'
import { BACK, CATS, type Cat } from '../data/deck'
import { picture } from '../lib/again'
import { canvasDpr, canvasGl, shadowSize } from '../lib/gpu'

export const DECK_X: Record<Cat, number> = { actuar: -2.1, escribir: -0.7, dibujar: 0.7, reto: 2.1 }
const DECK_Z = -0.1
const CARD_W = 0.9
const CARD_D = CARD_W * (397 / 227)
const LAYER = 0.035

/** The plain texture loader gives up at the first failure, and takes the whole page with it. */
class SureLoader extends THREE.TextureLoader {
  load(url: string, ok?: (t: THREE.Texture<HTMLImageElement>) => void, _?: (e: ProgressEvent) => void, fail?: (e: unknown) => void) {
    const t = new THREE.Texture<HTMLImageElement>()
    picture(url).then((i) => {
      t.image = i
      t.needsUpdate = true
      ok?.(t)
    }, fail)
    return t
  }
}

function Deck({ cat, glow, layers, onPick }: { cat: Cat; glow: boolean; layers: number; onPick: (c: Cat) => void }) {
  const tex = useLoader(SureLoader, BACK[cat])
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const g = useRef<THREE.Group>(null!)
  const [hover, setHover] = useState(false)
  useFrame((_, dt) => {
    const target = hover && !glow ? 0.12 : 0
    g.current.position.y = THREE.MathUtils.damp(g.current.position.y, target, 8, dt)
  })
  return (
    <group
      ref={g}
      position={[DECK_X[cat], 0, DECK_Z]}
      rotation={[0, (CATS.indexOf(cat) - 1.5) * -0.05, 0]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        onPick(cat)
      }}
      onPointerOver={() => {
        setHover(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHover(false)
        document.body.style.cursor = ''
      }}
    >
      {Array.from({ length: layers }, (_, i) => (
        <mesh key={i} position={[(i % 2) * 0.015, LAYER / 2 + i * LAYER, (i % 3) * 0.01]} castShadow receiveShadow>
          <boxGeometry args={[CARD_W, LAYER * 0.9, CARD_D]} />
          <meshStandardMaterial color="#f4f1ea" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, layers * LAYER + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[CARD_W, CARD_D]} />
        <meshStandardMaterial map={tex} roughness={0.55} emissive={glow ? '#ffffff' : '#000000'} emissiveIntensity={glow ? 0.18 : 0} />
      </mesh>
    </group>
  )
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
type Roll = { start: number; target: THREE.Quaternion; axis: THREE.Vector3; from: THREE.Vector3; to: THREE.Vector3; face: Face }

type Throw = {index:number; at:number}
function TableDie({ rollId, layers, onResult, outcome }: { outcome?:Throw; rollId: number; layers: number; onResult: (f: Face) => void }) {
  const mesh = useRef<THREE.Mesh>(null!)
  const SIZE = 0.62
  const geometry = useMemo(() => roundedCube(SIZE, 0.09), [])
  const materials = useMemo(
    () =>
      FACES.map((f) => {
        const { map, bump } = faceTextures(f)
        return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 3, roughness: 0.85 })
      }),
    [],
  )
  const roll = useRef<Roll | null>(null)
  const done = useRef(true)

  useEffect(() => {
    if (rollId === 0) return
    const idx = outcome?.index ?? Math.floor(Math.random() * 6)
    const face = FACES[idx]
    const target = new THREE.Quaternion().setFromUnitVectors(NORMALS[idx], new THREE.Vector3(0, 1, 0))
    target.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (Math.random() - 0.5) * 1.2))
    const top = layers * LAYER + SIZE / 2 + 0.004
    const to = face === 'comodin' ? new THREE.Vector3((Math.random() - 0.5) * 1.2, SIZE / 2, 1.75) : new THREE.Vector3(DECK_X[face], top, DECK_Z + 0.1)
    roll.current = {
      start: outcome?.at ?? performance.now(),
      target,
      axis: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
      from: new THREE.Vector3((Math.random() - 0.5) * 4, 2.6, 3.4),
      to,
      face,
    }
    done.current = false
  }, [rollId, layers, outcome])

  useFrame(() => {
    const m = mesh.current
    const r = roll.current
    if (!r) {
      m.rotation.y += 0.01
      m.rotation.x = 0.6
      m.position.set(0, 0.9 + Math.sin(performance.now() / 500) * 0.08, 1.75)
      return
    }
    const t = Math.min(1, (performance.now() - r.start) / 1600)
    const e = easeOut(t)
    const spin = new THREE.Quaternion().setFromAxisAngle(r.axis, (1 - e) * 4.5 * Math.PI * 2)
    m.quaternion.copy(r.target).multiply(spin)
    const bounce = Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t) * 1.4
    m.position.lerpVectors(r.from, r.to, e)
    m.position.y = THREE.MathUtils.lerp(r.from.y, r.to.y, Math.min(1, t * 2.2)) + bounce
    if (t >= 1 && !done.current) {
      done.current = true
      onResult(r.face)
    }
  })
  return <mesh ref={mesh} geometry={geometry} material={materials} castShadow />
}

function OriginalTable(){
  const {scene}=useGLTF('/models/slim/Mesa.glb')
  // own copy: the cached scene is shared with the computer desk, which must keep its real size
  const desk=useMemo(()=>scene.clone(true),[scene])
  return <primitive object={desk} scale={7.4} position={[0,-5.54,0]}/>
}
function LookAt() {
  useFrame(({camera,size}) => { const fit=Math.max(1,1.55*size.height/size.width); camera.position.set(.4,5.6*fit,4.9*fit); camera.lookAt(0,-.95,.1) })
  return null
}

// top of Mesa.glb's board at the table's scale (board at 0.744, scaled 7.4, moved down 5.54)
const TOP_Y = 0.744 * 7.4 - 5.54

export default function CardTable({
  rollId,
  onResult,
  onPick,
  glow,
  outcome,
}: {
  rollId: number
  onResult: (f: Face) => void
  onPick: (c: Cat) => void
  glow: Cat | null
  felt?: string
  outcome?: Throw
}) {
  const layers = 6
  const reduced = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <Canvas shadows dpr={canvasDpr(2)} camera={{ position: [0, 4.4, 4.3], fov: 36 }} gl={canvasGl({ alpha: true, antialias: true })} aria-label="Comuni table">
      <ambientLight intensity={0.85} />
      <directionalLight position={[3, 7, 3]} intensity={2.3} castShadow shadow-mapSize={[shadowSize(2048), shadowSize(2048)]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} />
      <directionalLight position={[-4, 3, -2]} intensity={0.5} />
      <LookAt />
      <OriginalTable/>
      {CATS.map((c) => (
        <Deck key={c} cat={c} glow={glow === c} layers={layers} onPick={onPick} />
      ))}
      <TableDie rollId={rollId} layers={layers} onResult={onResult} outcome={outcome} />
      <Suspense fallback={null}>
        <Guest reduced={reduced} y={TOP_Y} at={[1.5, 1.95]} scale={1.1} turn={0.15} />
      </Suspense>

    </Canvas>
  )
}
