import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import type { MotionValue } from 'framer-motion'

const URL = '/models/cerveza-3cordilleras.glb'
/** Yaw (radians) at which the illustrated character faces the camera. */
export const FRONT = 0

function Bottle({ progress, spin }: { progress: MotionValue<number>; spin: React.RefObject<number> }) {
  const { scene } = useGLTF(URL)
  const g = useRef<THREE.Group>(null!)
  const wire = useMemo(() => {
    const group = new THREE.Group()
    scene.updateMatrixWorld(true)
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) {
        const w = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0 }))
        w.applyMatrix4(m.matrixWorld)
        group.add(w)
      }
    })
    return group
  }, [scene])
  const mats = useMemo(() => {
    const out: THREE.MeshStandardMaterial[] = []
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) {
        const mat = m.material as THREE.MeshStandardMaterial
        mat.transparent = true
        out.push(mat)
      }
    })
    return out
  }, [scene])

  useFrame((_, dt) => {
    const p = progress.get()
    // scroll drives the yaw; a drag adds its own spin that decays
    spin.current *= Math.pow(0.04, dt)
    const yaw = FRONT + p * Math.PI * 6 + spin.current
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, yaw, 6, dt)
    g.current.rotation.z = Math.sin(p * Math.PI * 4) * 0.12
    g.current.position.y = -1.25 + Math.sin(performance.now() / 900) * 0.05
    // x-ray between 55% and 78% of the page: the modeling chapter
    const xray = THREE.MathUtils.smoothstep(p, 0.52, 0.58) * (1 - THREE.MathUtils.smoothstep(p, 0.74, 0.8))
    mats.forEach((m) => (m.opacity = 1 - xray * 0.85))
    wire.children.forEach((c) => (((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = xray * 0.9))
  })
  return (
    <group ref={g} scale={2.5}>
      <primitive object={scene} />
      <primitive object={wire} />
    </group>
  )
}

/** A blurred ellipse under the bottle; no render-target edges. */
function SoftShadow() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, 'rgba(0,0,0,0.55)')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.27, 0]}>
      <planeGeometry args={[2.2, 2.2]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  )
}

export default function BottleStage({ progress }: { progress: MotionValue<number> }) {
  const spin = useRef(0)
  const drag = useRef<number | null>(null)
  useEffect(() => {
    const up = () => (drag.current = null)
    const move = (e: PointerEvent) => {
      if (drag.current === null) return
      spin.current += (e.clientX - drag.current) * 0.012
      drag.current = e.clientX
    }
    addEventListener('pointerup', up)
    addEventListener('pointermove', move)
    return () => {
      removeEventListener('pointerup', up)
      removeEventListener('pointermove', move)
    }
  }, [])
  return (
    <div className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" onPointerDown={(e) => (drag.current = e.clientX)}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0.2, 5.6], fov: 34 }} gl={{ alpha: true }} aria-label="3 Cordilleras bottle, drag to spin">
        <ambientLight intensity={0.5} />
        <Suspense fallback={null}>
          <Bottle progress={progress} spin={spin} />
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={3} position={[0, 3, 2]} scale={[6, 2, 1]} />
            <Lightformer form="rect" intensity={2} position={[-4, 0, 1]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
            <Lightformer form="rect" intensity={1.5} position={[4, 0, -1]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
          </Environment>
        </Suspense>
        <SoftShadow />
      </Canvas>
    </div>
  )
}

useGLTF.preload(URL)
