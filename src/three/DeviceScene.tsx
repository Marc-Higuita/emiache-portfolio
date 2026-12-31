import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import * as THREE from 'three'
import { Glyph } from '../net/Glyph'
import { canvasDpr, canvasGl } from '../lib/gpu'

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
    // portrait: frame the computer bigger (desk ends may crop a little) so the site on screen is readable
    const d = Math.min(3.2, Math.max(1.4, (a < 1 ? 1.95 : 2.4) / a))
    camera.position.set(0, DESK_Y + 0.42, d)
    camera.lookAt(0, DESK_Y + 0.17, 0)
    camera.updateProjectionMatrix()
  }, [camera, size, narrow])
  return null
}

function Setup({ screen, reduced }: { screen: RefObject<HTMLDivElement | null>; reduced: boolean }) {
  // own copies, so another scene that rescales the cached GLB (the Comuni table) can't move this desk
  const deskSrc = useGLTF('/models/slim/Mesa.glb').scene
  const termSrc = useGLTF('/models/slim/Terminal.glb').scene
  const desk = useMemo(() => deskSrc.clone(true), [deskSrc])
  const term = useMemo(() => termSrc.clone(true), [termSrc])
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

/**
 * EMIACHE as a desk figurine: he drops in from above as the desk scrolls into view (the hero's fall clip,
 * scrubbed by scroll), lands next to the computer, then idles. Tap him for a random emote.
 */
const FUN = ['Saludo', 'Floss', 'Dab', 'Spin 360', 'Take the L', 'Player Select']
export function Guest({ reduced, y = DESK_Y, at = [-0.38, 0.12], scale = 0.2, turn = 0.35 }: { reduced: boolean; y?: number; at?: [number, number]; scale?: number; turn?: number }) {
  const gl = useThree((s) => s.gl)
  const { scene, animations } = useGLTF('/models/slim/emiache.glb')
  const body = useMemo(() => cloneSkinned(scene), [scene])
  const mixer = useMemo(() => new THREE.AnimationMixer(body), [body])
  const g = useRef<THREE.Group>(null!)
  const st = useRef({ landed: false, fun: null as THREE.AnimationAction | null })
  const act = useMemo(() => {
    const get = (k: string) => {
      const c = animations.find((a) => a.name.includes(k))
      return c ? mixer.clipAction(c) : null
    }
    return { fall: get('Caída'), idle: get('Idle'), get }
  }, [animations, mixer])
  useEffect(() => {
    body.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = true
    })
    if (act.fall) {
      act.fall.play()
      act.fall.paused = true
    }
    const done = (e: { action: THREE.AnimationAction }) => {
      if (e.action === st.current.fun) {
        st.current.fun = null
        act.idle?.reset().fadeIn(0.4).play()
        e.action.fadeOut(0.4)
      }
    }
    mixer.addEventListener('finished', done)
    return () => {
      mixer.removeEventListener('finished', done)
      mixer.stopAllAction()
    }
  }, [act, body, mixer])
  useFrame((_, dt) => {
    const r = gl.domElement.getBoundingClientRect()
    const vh = innerHeight
    // 0 when the desk's top enters the screen, 1 once the desk sits in the middle
    const p = reduced ? 1 : THREE.MathUtils.clamp((vh - r.top) / (vh * 0.5 + r.height * 0.5), 0, 1)
    const fallT = THREE.MathUtils.smootherstep(p, 0, 0.85)
    g.current.position.y = y + (1 - fallT) * 8 * scale
    g.current.rotation.y = (1 - fallT) * 2.4 + turn
    const s = st.current
    if (p < 0.85) {
      if (s.landed) {
        s.landed = false
        act.idle?.fadeOut(0.2)
        s.fun?.fadeOut(0.2)
        s.fun = null
        act.fall?.reset().play()
      }
      if (act.fall) {
        act.fall.paused = true
        act.fall.time = Math.min(2.1, p * 2.4)
        act.fall.setEffectiveWeight(1)
      }
    } else if (!s.landed) {
      s.landed = true
      act.fall?.fadeOut(0.35)
      act.idle?.reset().fadeIn(0.35).play()
      const hi = act.get('Saludo')
      if (hi && !reduced) {
        hi.reset().setLoop(THREE.LoopOnce, 1)
        hi.clampWhenFinished = true
        hi.fadeIn(0.3).play()
        s.fun = hi
      }
    }
    mixer.update(dt)
  })
  const emote = () => {
    const s = st.current
    if (!s.landed || reduced) return
    const a = act.get(FUN[Math.floor(Math.random() * FUN.length)])
    if (!a) return
    s.fun?.fadeOut(0.2)
    a.reset().setLoop(THREE.LoopOnce, 1)
    a.clampWhenFinished = true
    a.fadeIn(0.25).play()
    act.idle?.fadeOut(0.25)
    s.fun = a
  }
  return (
    <group ref={g} position={[at[0], y + 8 * scale, at[1]]} scale={scale} onClick={(e) => { e.stopPropagation(); emote() }}>
      <primitive object={body} />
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
  /** EMIACHE drops onto the desk as you scroll in */
  guest?: boolean
}

export default function DeviceScene(props: Props) {
  const [on, setOn] = useState(false)
  const screen = useRef<HTMLDivElement>(null)
  return (
    <div className="flex h-full w-full flex-col">
      <div className="relative min-h-0 flex-1">
      <Canvas dpr={canvasDpr(2)} camera={{ fov: 34 }} gl={canvasGl({ alpha: true })} aria-label="3D terminal">
        <hemisphereLight args={['#ffffff', '#6b665e', 1.5]} />
        <directionalLight position={[2, 4, 3]} intensity={2} />
        <Fit narrow={false} />
        <Setup screen={screen} reduced={!!props.reduced} />
        {props.guest && (
          <Suspense fallback={null}>
            <Guest reduced={!!props.reduced} />
          </Suspense>
        )}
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

useGLTF.preload('/models/slim/Terminal.glb')
useGLTF.preload('/models/slim/Mesa.glb')
