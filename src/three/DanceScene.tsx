import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { HEAT_GLSL, setType } from '../components/Heat'
import { Ease } from './Ease'
import { canvasDpr, canvasGl, TOUCH } from '../lib/gpu'

/**
 * The EMIACHE of the first home, closing the page: stands still, waves, and dances. The canvas covers the
 * whole closing screen so that the headline behind can shine through: letters turn into heat over the clothes.
 */
const ROUTINE = ['Idle', 'Saludo', 'Floss', 'Idle', 'Dab', 'Player Select', 'Spin 360', 'Idle', 'Take the L', 'Floss']

function Body({ reduced, poke }: { reduced: boolean; poke: React.RefObject<number> }) {
  const { scene, animations } = useGLTF('/models/slim/emiache.glb')
  const turn = useRef<THREE.Group>(null)
  const { body, mixer, acts } = useMemo(() => {
    const body = cloneSkinned(scene)
    body.traverse((o) => {
      o.visible = true
      if ((o as THREE.Mesh).isMesh) o.frustumCulled = false
    })
    const mixer = new THREE.AnimationMixer(body)
    const acts = new Map<string, THREE.AnimationAction>()
    for (const name of new Set(ROUTINE)) {
      const clip = animations.find((a) => a.name.includes(name))
      if (clip) acts.set(name, mixer.clipAction(clip))
    }
    return { body, mixer, acts }
  }, [scene, animations])

  const st = useRef({ k: 0, left: 0, poke: 0 })
  useEffect(() => {
    acts.get('Idle')?.reset().play()
    mixer.setTime(0.4)
    st.current = { k: 0, left: 1.4, poke: poke.current }
    return () => {
      mixer.stopAllAction()
    }
  }, [acts, mixer, poke])

  useFrame(({ pointer }, dt) => {
    if (reduced) return
    const d = Math.min(dt, 0.05)
    const s = st.current
    s.left -= d
    const poked = s.poke !== poke.current
    if (s.left <= 0 || poked) {
      s.poke = poke.current
      const from = acts.get(ROUTINE[s.k])
      do s.k = (s.k + 1) % ROUTINE.length
      while (poked && ROUTINE[s.k] === 'Idle')
      const to = acts.get(ROUTINE[s.k])
      if (to && to !== from) {
        to.reset().fadeIn(0.28).play()
        from?.fadeOut(0.28)
      }
      const len = to?.getClip().duration ?? 2
      s.left = ROUTINE[s.k] === 'Idle' ? 1.8 : Math.max(1, Math.round(3 / len)) * len
    }
    mixer.update(d)
    // a glance towards the mouse, never enough to show the back
    if (turn.current) turn.current.rotation.y += (pointer.x * 0.35 - 0.22 - turn.current.rotation.y) * 0.06
  })
  return (
    <group ref={turn} rotation-y={-0.22}>
      <primitive object={body} />
    </group>
  )
}

const VERT = `varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy*2., 0., 1.); }`
const FRAG = `varying vec2 v; uniform float T; uniform vec4 B; uniform float A, N; uniform sampler2D X;
${HEAT_GLSL}
void main(){
  vec2 q = (v-B.xy)/B.zw;
  if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) discard;
  // seen through him the letters bend a little more than behind
  q.x += sin(q.y*9.+T*1.1)*.014 + sin(q.y*31.-T*1.7)*.004;
  float r = .002 + .03*smoothstep(.5,1.,1.-q.y), g = h(gl_FragCoord.xy+fract(T*7.)*91.), s = 0.;
  for(int i=0;i<8;i++){ float a=float(i)*2.4+g*6.28, d=sqrt((float(i)+g)/8.)*r; s += texture2D(X, q+vec2(cos(a)*A,sin(a))*d).r; }
  s = clamp(s/8.*1.1 + (g-.5)*.2, 0., 1.) * step(.02,s) * (1.-smoothstep(N-.02,N+.015,v.y)); // never over his face
  vec3 c = pal(.8+(heat(vec2(q.x*1.3,q.y))-.45)*.6)+(g-.5)*.16;
  gl_FragColor = vec4(c*s*.94, s*.94); }`

/** The headline once more, painted only where the figure already is (destination alpha). */
function Through({ lines, box }: { lines: string[]; box: React.RefObject<HTMLElement | null> }) {
  const { gl, size } = useThree()
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: { T: { value: 0 }, A: { value: 1 }, N: { value: 1 }, B: { value: new THREE.Vector4(0, 0, 1, 1) }, X: { value: null } },
        depthTest: false,
        depthWrite: false,
        transparent: true,
        toneMapped: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.DstAlphaFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.OneFactor,
      }),
    [],
  )
  const key = lines.join('|')
  useEffect(() => {
    const el = box.current
    if (!el) return
    let tex: THREE.CanvasTexture | undefined
    let dead = false
    document.fonts.load("200px 'EMI Wide'", key).then(() => {
      if (dead) return
      const a = el.getBoundingClientRect()
      const cv = document.createElement('canvas')
      const k = Math.min(1, 1024 / a.width)
      setType(cv, key.split('|'), "'EMI Wide'", -0.045, true, Math.round(a.width * k), Math.round(a.height * k))
      tex = new THREE.CanvasTexture(cv)
      tex.generateMipmaps = false
      tex.minFilter = THREE.LinearFilter
      mat.uniforms.X.value = tex
      mat.uniforms.A.value = a.height / a.width
    }, () => {})
    return () => {
      dead = true
      tex?.dispose()
    }
  }, [box, gl, key, mat, size.width, size.height])
  useFrame((_, dt) => {
    mat.uniforms.T.value += Math.min(dt, 0.05)
    if (!box.current) return
    const [tall, , foot] = stand(size.width / size.height)
    mat.uniforms.N.value = foot + tall * 0.8
    // the headline slides in with the scroll
    const [a, b] = [box.current.getBoundingClientRect(), gl.domElement.getBoundingClientRect()]
    mat.uniforms.B.value.set((a.left - b.left) / b.width, 1 - (a.bottom - b.top) / b.height, a.width / b.width, a.height / b.height)
  })
  return (
    <mesh material={mat} renderOrder={99} frustumCulled={false}>
      <planeGeometry />
    </mesh>
  )
}

/** Share of the canvas height the figure takes, where across it stands, and the room under the shoes. */
const stand = (wide: number) => (wide > 1 ? [0.85, 0.72, 0.05] : [0.56, 0.62, 0.045])

function Eye() {
  const { camera, size } = useThree()
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    const [tall, x, foot] = stand(size.width / size.height)
    const h = 1.62 / tall
    cam.position.set(0, 0.95, h / (2 * Math.tan((cam.fov * Math.PI) / 360)))
    cam.lookAt(0, 0.95, 0)
    const y = 0.5 - foot - 0.95 / h
    cam.setViewOffset(size.width, size.height, (0.5 - x) * size.width, -y * size.height, size.width, size.height)
  }, [camera, size])
  return null
}

export default function DanceScene({ active, reduced, lines, box }: { active: boolean; reduced: boolean; lines: string[]; box: React.RefObject<HTMLElement | null> }) {
  const poke = useRef(0)
  return (
    <Canvas frameloop={active ? 'always' : 'demand'} dpr={canvasDpr(1.5)} camera={{ fov: 24, position: [0, 1, 5] }} gl={canvasGl({ alpha: true, antialias: true })} aria-hidden="true" onClick={() => poke.current++}>
      <ambientLight intensity={1.1} />
      <hemisphereLight args={['#fff3e6', '#ff5a1c', 1.6]} />
      <directionalLight position={[-3, 4, 4]} intensity={2.6} color="#fff1e4" />
      <directionalLight position={[4, 2.5, -2]} intensity={4.5} color="#ffb46b" />
      <directionalLight position={[-4, 2, -2]} intensity={3} color="#ff6a2b" />
      <Eye />
      <Suspense fallback={null}>
        <Body reduced={reduced} poke={poke} />
        <ContactShadows resolution={TOUCH ? 128 : 512} position={[0, 0.002, 0]} opacity={0.6} scale={4} blur={2.2} far={1.4} color="#3a0800" />
        <Through lines={lines} box={box} />
        <Ease />
      </Suspense>
    </Canvas>
  )
}

useGLTF.preload('/models/slim/emiache.glb')
