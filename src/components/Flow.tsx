import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../lib/prefs'

/* Moving colour made from a picture: the tiny blurred cover is stretched, folded and smeared like wet paint,
 * with film grain on top. Every panel on the page shares ONE WebGL context and copies its frame to a 2D canvas. */

const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform float T, A, E, S; uniform vec2 M; uniform sampler2D X;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
float fb(vec2 p){ return n(p)*.55+n(p*2.03+7.1)*.28+n(p*4.1+3.7)*.17; }
void main(){
  vec2 u = vec2(v.x*A, v.y)+S; vec2 d = vec2(v.x-M.x, v.y-M.y)*vec2(A,1.);
  float near = E*exp(-dot(d,d)*7.);
  vec2 w = vec2(fb(u*1.5+T*.09), fb(u*1.7-T*.07+5.)) - .5;
  vec2 q = vec2(fb(u*vec2(.8,2.6)+w*2.6+T*.05), fb(u*vec2(2.2,.9)-w*2.4-T*.06+11.)) - .5;
  q += near*vec2(sin(d.y*22.-T*4.), cos(d.x*18.+T*3.))*.16;
  vec3 c = textureLod(X, .5+(v-.5)*.55+q*1.15, 0.).rgb;
  float l = dot(c, vec3(.3,.59,.11));
  c = mix(vec3(l), c, 1.45);
  float s = n(vec2(u.x*1.2+w.y*4., u.y*22.+w.x*7.));            // streaks of a long exposure
  float fold = smoothstep(.42,.9, fb(u*vec2(1.1,2.1)+q*2.4+T*.04));
  c = c*(.52+fold*.62)+(s-.5)*.13*(.4+l);
  c += near*.16*c;
  c *= mix(.62, 1., smoothstep(0.,.55, abs(v.y-.46)*1.3+.18));   // calmer where the words sit
  c = c/(1.+max(max(c.r,c.g),c.b)*.42);
  float g = h(gl_FragCoord.xy+fract(T*5.)*77.);
  o = vec4(c+(g-.5)*.2, 1.); }`
const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`

type Kit = { cv: HTMLCanvasElement; gl: WebGL2RenderingContext; u: Record<string, WebGLUniformLocation | null> }
let kit: Kit | null | undefined
function getKit(): Kit | null {
  if (kit !== undefined && !kit?.gl.isContextLost()) return kit
  const cv = document.createElement('canvas')
  const gl = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' })
  if (!gl) return (kit = null)
  const prog = gl.createProgram()!
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (import.meta.env.DEV && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return (kit = null)
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(gl.getAttribLocation(prog, 'p'))
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  const u: Kit['u'] = {}
  for (const n of ['T', 'A', 'E', 'S', 'M']) u[n] = gl.getUniformLocation(prog, n)
  return (kit = { cv, gl, u })
}

export function Flow({ src, seed = 0, className = '' }: { src: string; seed?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const still = useReducedMotion()
  useEffect(() => {
    const el = ref.current!
    const host = el.parentElement!
    const c = el.getContext('2d')!
    let tex: WebGLTexture | null = null
    let of: Kit | null = null
    let raf = 0
    let last = 0
    let seen = false
    let dead = false
    const m = { x: 0.5, y: 0.5, e: 0, tx: 0.5, ty: 0.5, te: 0 }
    const img = new Image()
    img.src = src
    const draw = (now: number) => {
      const k = getKit()
      if (!k) return void c.drawImage(img, 0, 0, el.width, el.height)
      const { gl, u, cv } = k
      if (of !== k) {
        of = k
        tex = gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT)
      }
      const [w, h] = [el.width, el.height]
      if (cv.width < w || cv.height < h) [cv.width, cv.height] = [Math.max(cv.width, w), Math.max(cv.height, h)]
      m.x += (m.tx - m.x) * 0.12
      m.y += (m.ty - m.y) * 0.12
      m.e += (m.te - m.e) * 0.07
      gl.viewport(0, 0, w, h)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1f(u.T, seed * 31 + 10 + (still ? 0 : now / 1000))
      gl.uniform1f(u.A, w / h)
      gl.uniform1f(u.E, m.e)
      gl.uniform1f(u.S, seed * 3.7)
      gl.uniform2f(u.M, m.x, m.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      c.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h)
    }
    const loop = (now: number) => {
      raf = 0
      if (!seen || dead) return
      if (now - last > 38 && !document.documentElement.dataset.hold) {
        last = now
        draw(now)
      }
      raf = requestAnimationFrame(loop)
    }
    const size = () => {
      const k = Math.min(0.75, 900 / Math.max(1, el.clientWidth))
      el.width = Math.max(2, Math.round(el.clientWidth * k))
      el.height = Math.max(2, Math.round(el.clientHeight * k))
      if (img.complete && img.naturalWidth) draw(performance.now())
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      Object.assign(m, { tx: (e.clientX - r.left) / r.width, ty: 1 - (e.clientY - r.top) / r.height, te: 1 })
    }
    const out = () => (m.te = 0)
    const ro = new ResizeObserver(size)
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen && !still && !raf) raf = requestAnimationFrame(loop)
    }, { rootMargin: '10% 0px' })
    img.decode().then(() => {
      if (dead) return
      ro.observe(el)
      io.observe(el)
    }, () => {})
    host.addEventListener('pointermove', move, { passive: true })
    host.addEventListener('pointerleave', out)
    return () => {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', out)
      if (tex) of?.gl.deleteTexture(tex)
    }
  }, [src, seed, still])
  return <canvas ref={ref} className={className} aria-hidden="true" />
}
