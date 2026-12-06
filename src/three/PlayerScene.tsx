import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

export type RenderMode = '3d' | 'ascii' | 'wire'

/** Emote playlist for the idle loop. Clip names are matched by substring ("05 • Idle"). */
export const EMOTES = ['Saludo', 'Player Select', 'Floss', 'Dab', 'Spin 360', 'Take the L'] as const
export type Emote = (typeof EMOTES)[number] | 'Idle'
const TRACKABLE = new Set<Emote>(['Idle', 'Saludo', 'Player Select'])

type Props = {
  mode: RenderMode
  yaw: number
  onYaw: (v: number) => void
  request: { clip: Emote; n: number } | null
  onClip: (clip: Emote) => void
  onToggleAscii: () => void
  active: boolean
  reduced: boolean
}

/* ── ASCII pass ─────────────────────────────────────────────────────────── */
const GLYPHS = ' .:-=+*o#%@'
function glyphAtlas() {
  const s = 32
  const c = document.createElement('canvas')
  c.width = s * GLYPHS.length
  c.height = s
  const g = c.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = '#fff'
  g.font = `bold ${s * 0.92}px "Geist Mono Variable", monospace`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  ;[...GLYPHS].forEach((ch, i) => g.fillText(ch, i * s + s / 2, s / 2 + 1))
  const t = new THREE.CanvasTexture(c)
  t.minFilter = THREE.LinearFilter
  t.generateMipmaps = false
  return t
}

const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`
const frag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene; uniform sampler2D tGlyphs;
uniform vec2 res; uniform float cell; uniform float mixA; uniform float n; uniform float time;
uniform vec3 cLo; uniform vec3 cHi;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
void main(){
  vec4 base = texture2D(tScene, vUv);
  base.rgb = pow(max(base.rgb, 0.), vec3(1./2.2)); // render target is linear: encode like the screen
  vec2 px = vUv*res;
  vec2 id = floor(px/cell);
  vec2 cu = fract(px/cell);
  vec4 s = texture2D(tScene, (id+.5)*cell/res);
  float lum = dot(pow(max(s.rgb, 0.), vec3(1./2.2)), vec3(.299,.587,.114));
  float l = clamp(.34 + lum*.9, 0., .999); // every covered cell gets a dense glyph
  float k = floor(l*n);
  float g = smoothstep(.15, .55, texture2D(tGlyphs, vec2((k + cu.x)/n, 1.-cu.y)).r);
  float on = step(.08, s.a);
  vec3 col = mix(cLo, cHi, smoothstep(.1,.6,lum));
  vec3 back = vec3(.03,.05,.32);
  float a = on * max(g, .38);
  vec4 ascii = vec4(mix(back, col, g) * a, a); // premultiplied
  // dissolve: each cell flips at its own moment, with a bright edge
  float r = hash(id);
  float edge = smoothstep(mixA-.08, mixA, r) - smoothstep(mixA, mixA+.02, r);
  float m = step(r, mixA);
  vec4 outc = mix(base, ascii, m);
  outc.rgb += edge*on*vec3(.85,1.,.25);
  outc.a = max(outc.a, edge*on);
  gl_FragColor = outc;
}`

function RenderPipeline({ mode, reduced }: { mode: RenderMode; reduced: boolean }) {
  const { gl, scene, camera, size, viewport } = useThree()
  const target = useMemo(() => new THREE.WebGLRenderTarget(4, 4, { samples: 4 }), [])
  const atlas = useMemo(glyphAtlas, [])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthTest: false,
        uniforms: {
          tScene: { value: target.texture },
          tGlyphs: { value: atlas },
          res: { value: new THREE.Vector2() },
          cell: { value: 9 },
          mixA: { value: 0 },
          n: { value: GLYPHS.length },
          time: { value: 0 },
          cLo: { value: new THREE.Color('#8fa0ff') },
          cHi: { value: new THREE.Color('#e9ff8a') },
        },
      }),
    [target, atlas],
  )
  const quad = useMemo(() => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)
    m.frustumCulled = false
    const s = new THREE.Scene()
    s.add(m)
    return s
  }, [mat])
  const ortho = useMemo(() => new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), [])
  const wire = useMemo(() => new THREE.MeshBasicMaterial({ color: '#d7ff3a', wireframe: true }), [])
  const amount = useRef(0)

  useEffect(() => {
    const dpr = viewport.dpr
    target.setSize(Math.max(4, size.width * dpr), Math.max(4, size.height * dpr))
    mat.uniforms.res.value.set(size.width * dpr, size.height * dpr)
    mat.uniforms.cell.value = Math.round(Math.max(8, Math.min(14, size.width / 56)) * dpr)
  }, [size, viewport.dpr, target, mat])
  useEffect(() => () => {
    target.dispose()
    atlas.dispose()
    mat.dispose()
    wire.dispose()
  }, [target, atlas, mat, wire])

  useFrame((_, dt) => {
    const goal = mode === 'ascii' ? 1.05 : 0
    amount.current = reduced ? goal : THREE.MathUtils.damp(amount.current, goal, 3.2, dt)
    scene.overrideMaterial = mode === 'wire' ? wire : null
    if (amount.current < 0.002) {
      gl.setRenderTarget(null)
      gl.render(scene, camera)
      return
    }
    mat.uniforms.mixA.value = amount.current
    gl.setRenderTarget(target)
    gl.setClearColor(0x000000, 0)
    gl.clear()
    gl.render(scene, camera)
    gl.setRenderTarget(null)
    gl.clear()
    gl.render(quad, ortho)
  }, 1)
  return null
}

/* ── Character ──────────────────────────────────────────────────────────── */
function Player({ yaw, onYaw, request, onClip, onToggleAscii, reduced }: Omit<Props, 'mode' | 'active'>) {
  const { scene, animations } = useGLTF('/models/emiache.glb')
  const root = useRef<THREE.Group>(null!)
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  const head = useMemo(() => scene.getObjectByName('Head') ?? null, [scene])
  const neck = useMemo(() => scene.getObjectByName('Neck') ?? null, [scene])
  const actions = useMemo(() => {
    const find = (k: string) => animations.find((a) => a.name.includes(k))
    const map = new Map<Emote, THREE.AnimationAction>()
    for (const k of ['Idle', ...EMOTES] as Emote[]) {
      const clip = find(k)
      if (clip) map.set(k, mixer.clipAction(clip))
    }
    return map
  }, [animations, mixer])
  const state = useRef<{ cur: Emote; loops: number; next: number }>({ cur: 'Idle', loops: 0, next: 1 })
  const look = useRef(new THREE.Vector2())
  const yawNow = useRef(yaw)
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null)
  const track = useRef(1)

  const playClip = (name: Emote, fade = 0.45) => {
    const a = actions.get(name)
    if (!a) return
    const prev = actions.get(state.current.cur)
    a.reset()
    a.setLoop(name === 'Idle' ? THREE.LoopRepeat : THREE.LoopOnce, Infinity)
    a.clampWhenFinished = name !== 'Idle'
    a.setEffectiveWeight(1)
    a.play()
    if (prev && prev !== a) a.crossFadeFrom(prev, fade, true)
    state.current.cur = name
    state.current.loops = 0
    onClip(name)
  }

  useEffect(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) m.frustumCulled = false
    })
    // first contact: say hi
    playClip(reduced ? 'Idle' : 'Saludo', 0)
    const finished = () => playClip('Idle', 0.5)
    const loop = (e: { action: THREE.AnimationAction }) => {
      const st = state.current
      if (e.action !== actions.get('Idle') || st.cur !== 'Idle' || reduced) return
      st.loops++
      if (st.loops >= 2) {
        const name = EMOTES[st.next % EMOTES.length]
        st.next++
        playClip(name, 0.5)
      }
    }
    mixer.addEventListener('finished', finished)
    mixer.addEventListener('loop', loop)
    return () => {
      mixer.removeEventListener('finished', finished)
      mixer.removeEventListener('loop', loop)
      mixer.stopAllAction()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mixer, actions, scene])

  useEffect(() => {
    if (request) playClip(request.clip, 0.3)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.n])

  useFrame((st, dt) => {
    mixer.update(Math.min(dt, 0.05))
    // turntable
    yawNow.current = reduced ? yaw : THREE.MathUtils.damp(yawNow.current, yaw, 6, dt)
    root.current.rotation.y = yawNow.current
    // gaze: head + neck follow the pointer, damped and clamped, only on calm clips
    const want = TRACKABLE.has(state.current.cur) && !reduced ? 1 : 0
    track.current = THREE.MathUtils.damp(track.current, want, 4, dt)
    look.current.x = THREE.MathUtils.damp(look.current.x, THREE.MathUtils.clamp(st.pointer.x, -1, 1), 5, dt)
    look.current.y = THREE.MathUtils.damp(look.current.y, THREE.MathUtils.clamp(st.pointer.y, -1, 1), 5, dt)
    const k = track.current
    const relYaw = look.current.x * 0.55 - Math.sin(yawNow.current) * 0.4
    if (head) {
      head.rotation.y += THREE.MathUtils.clamp(relYaw, -0.6, 0.6) * 0.6 * k
      head.rotation.x += -look.current.y * 0.22 * k
    }
    if (neck) neck.rotation.y += THREE.MathUtils.clamp(relYaw, -0.6, 0.6) * 0.3 * k
  })

  return (
    <group
      ref={root}
      position={[0, -0.82, 0]}
      onPointerDown={(e) => {
        e.stopPropagation()
        drag.current = { x: e.clientX, start: yaw, moved: false }
        ;(e.target as Element | null)?.setPointerCapture?.(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!drag.current) return
        const dx = e.clientX - drag.current.x
        if (Math.abs(dx) > 5) drag.current.moved = true
        if (drag.current.moved) onYaw(drag.current.start + dx * 0.012)
      }}
      onPointerUp={() => {
        if (drag.current && !drag.current.moved) onToggleAscii()
        drag.current = null
      }}
      onPointerOver={() => (document.body.style.cursor = 'grab')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <primitive object={scene} />
    </group>
  )
}

function Platform() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    const r = g.createRadialGradient(128, 128, 10, 128, 128, 128)
    r.addColorStop(0, 'rgba(215,255,58,0.95)')
    r.addColorStop(0.55, 'rgba(215,255,58,0.35)')
    r.addColorStop(1, 'rgba(215,255,58,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(c)
  }, [])
  const ring = useRef<THREE.Mesh>(null!)
  useFrame((s) => {
    ring.current.rotation.z = s.clock.elapsedTime * 0.25
  })
  return (
    <group position={[0, -0.815, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <circleGeometry args={[0.62, 48]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.58, 0.6, 64, 1, 0, Math.PI * 1.6]} />
        <meshBasicMaterial color="#d7ff3a" transparent opacity={0.9} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Fit() {
  const { camera, size } = useThree()
  useEffect(() => {
    const a = size.width / size.height
    const cam = camera as THREE.PerspectiveCamera
    cam.position.set(0, 0.05, a < 0.75 ? 4.3 : 3.55)
    cam.lookAt(0, -0.02, 0)
    cam.updateProjectionMatrix()
  }, [camera, size])
  return null
}

export default function PlayerScene(props: Props) {
  return (
    <Canvas
      frameloop={props.active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ fov: 30, position: [0, 0.05, 3.55] }}
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: false }}
      style={{ touchAction: 'pan-y' }}
      aria-label="EMIACHE · Player 01"
    >
      <Fit />
      <hemisphereLight args={['#fff6e8', '#3240c8', 1.7]} />
      <directionalLight position={[2.5, 4, 3.5]} intensity={2.2} />
      <directionalLight position={[-3, 1.5, -2]} intensity={1.4} color="#d7ff3a" />
      <Player {...props} />
      <Platform />
      <RenderPipeline mode={props.mode} reduced={props.reduced} />
    </Canvas>
  )
}

useGLTF.preload('/models/emiache.glb')
