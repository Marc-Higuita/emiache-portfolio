import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { Glyph } from '../net/Glyph'

/**
 * The studio desk (Mesa.glb) with the terminal (Terminal.glb) on it. The terminal's "WebScreen" is real DOM:
 * a poster until you switch it on, then the live site in an iframe rendered at desktop width and scaled down.
 */
const DESK_Y = 0.74
const IFRAME_W = 1280

function Fit({ narrow }: { narrow: boolean }) {
  const { camera, size } = useThree()
  useEffect(() => {
    const a = size.width / size.height
    // keep the whole desk (about 1.45 wide with margin) inside the horizontal field of view
    const d = Math.min(3.6, Math.max(1.4, 2.4 / a))
    camera.position.set(0, DESK_Y + 0.42, d)
    camera.lookAt(0, DESK_Y + 0.17, 0)
    camera.updateProjectionMatrix()
  }, [camera, size, narrow])
  return null
}

function Setup({ screen, reduced }: { screen: RefObject<HTMLDivElement | null>; reduced: boolean }) {
  const desk = useGLTF('/models/Mesa.glb').scene
  const term = useGLTF('/models/Terminal.glb').scene
  const g = useRef<THREE.Group>(null!)
  // the glass of Terminal.glb, in the terminal's own space (measured in Blender: 4:3, facing +z)
  const corners = useMemo(() => [[-0.192, 0.454], [0.192, 0.454], [0.192, 0.166], [-0.192, 0.166]], [])
  const v = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => {
    desk.traverse((o) => {
      // keep the desk clear in the middle so it reads as a workstation
      if (/^(CardMat|CardOrigin|Base)$/.test(o.name)) o.visible = false
    })
  }, [desk])
  useEffect(() => {
    // the live DOM screen replaces the model's placeholder plane, which otherwise paints over the keyboard
    term.traverse((o) => {
      if (o.name === 'WebScreen') o.visible = false
    })
  }, [term])
  useFrame(({ camera, size, pointer }, dt) => {
    if (!reduced) {
      g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, pointer.x * 0.12, 3, dt)
    }
    const el = screen.current
    if (!el) return
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (const [x, y] of corners) {
      term.localToWorld(v.set(x, y, 0.164)).project(camera)
      const px = ((v.x + 1) / 2) * size.width
      const py = ((1 - v.y) / 2) * size.height
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py)
    }
    const w = x1 - x0, h = y1 - y0
    el.style.left = `${x0}px`
    el.style.top = `${y0}px`
    el.style.width = `${w}px`
    el.style.height = `${h}px`
    el.style.setProperty('--s', String(w / IFRAME_W))
    el.style.setProperty('--ih', `${(h / w) * IFRAME_W}px`)
  })
  return (
    <group ref={g}>
      <primitive object={desk} />
      <primitive object={term} position={[0, DESK_Y, -0.02]} />
    </group>
  )
}

type Props = {
  url: string
  poster: ReactNode
  accent: string
  visitLabel: string
  powerLabel: string
  reduced?: boolean
}

export default function DeviceScene(props: Props) {
  const [on, setOn] = useState(false)
  const screen = useRef<HTMLDivElement>(null)
  return (
    <div className="flex h-full w-full flex-col">
      <div className="relative min-h-0 flex-1">
      <Canvas dpr={[1, 2]} camera={{ fov: 34 }} gl={{ alpha: true }} aria-label="3D terminal">
        <hemisphereLight args={['#ffffff', '#6b665e', 1.5]} />
        <directionalLight position={[2, 4, 3]} intensity={2} />
        <Fit narrow={false} />
        <Setup screen={screen} reduced={!!props.reduced} />
        <ContactShadows position={[0, 0, 0]} opacity={0.35} scale={4} blur={2.4} far={1} />
      </Canvas>
      <div ref={screen} className="dev-screen absolute top-0 left-0 overflow-hidden bg-black [container-type:size] [contain:strict] [clip-path:inset(0)]" style={{ width: 0, height: 0 }}>
        {on ? (
          <iframe src={props.url} title="Live site" loading="lazy" className="dev-iframe" />
        ) : (
          <button onClick={() => setOn(true)} className="block h-full w-full">
            {props.poster}
          </button>
        )}
      </div>
      </div>
      <div className="flex flex-none flex-wrap justify-center gap-2 pt-3 pb-20">
        <a href={props.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold shadow-[0_6px_0_rgba(0,0,0,0.35)] transition-transform active:translate-y-1 active:shadow-none" style={{ background: props.accent, color: '#111' }}>
          {props.visitLabel} <Glyph name="ext" size={14} />
        </a>
        <button onClick={() => setOn(!on)} className="inline-flex items-center gap-2 rounded-full bg-white/90 px-5 py-3 font-semibold text-black shadow-[0_6px_0_rgba(0,0,0,0.25)] active:translate-y-1">
          <span className={'inline-block h-2.5 w-2.5 rounded-full ' + (on ? 'bg-[#3dd56d]' : 'bg-[#999]')} /> {props.powerLabel}
        </button>
      </div>
    </div>
  )
}

useGLTF.preload('/models/Terminal.glb')
useGLTF.preload('/models/Mesa.glb')
