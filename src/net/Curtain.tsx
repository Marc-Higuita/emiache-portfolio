import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../lib/prefs'
import { HEAT_GLSL } from '../components/Heat'

/* The loading screen of the whole site. The page is the orange heat with blue letters; a fish of bones
 * swims through once. It bends, melts and inverts what it crosses, and leaves the page blue with
 * letters of heat. */

const TYPE = "'EMI Wide', sans-serif"
/** Red: light on the bones, green: where there is bone, blue: the soft body around them. */
const FISH = new Image()
FISH.src = '/studio/fish.webp'

const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`

const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform vec2 R; uniform float T, P; uniform vec4 N; uniform sampler2D X, Y, Z;
${HEAT_GLSL}
vec3 sea(float x){
  vec3 c = mix(vec3(.02,.05,.36), vec3(.043,.22,.80), smoothstep(0.,.38,x));
  c = mix(c, vec3(.07,.50,1.), smoothstep(.34,.66,x));
  c = mix(c, vec3(.15,.78,1.), smoothstep(.62,.88,x));
  return mix(c, vec3(.74,.95,1.), smoothstep(.88,1.1,x)); }
float fx(float x){ float b = 1.-x; return sin(b*4.6-T*6.)*.085*b*b; }          // the tail whips, the head does not
vec2 fuv(vec2 q, float x0, float W, float H){ float x = (q.x*R.x-x0)/W; return vec2(x, (q.y*R.y-R.y*.5)/H+.5-fx(x)-sin(T*2.4)*.012); }
float inside(vec2 f){ vec2 s = step(vec2(0.),f)*step(f,vec2(1.)); return s.x*s.y; }
float body(vec2 f, float lod){ return textureLod(Z, clamp(f,0.,1.), lod).b*inside(f); }
float type(vec2 q, float lod){
  float a = textureLod(X, q, lod).r;
  vec2 m = (q-N.xy)/N.zw; if(N.z>0.) a = max(a, textureLod(Y, clamp(m,0.,1.), max(0.,lod-.6)).r*inside(m));
  return a; }
void main(){
  float asp = R.x/R.y; vec2 u = vec2(v.x*asp, v.y);
  float g = h(gl_FragCoord.xy+fract(T*7.)*91.);
  float H = R.y*1.1, W = H*2.; float x0 = P*(R.x+W*1.02)-W;
  vec2 f = fuv(v,x0,W,H);
  float b = body(f,0.), e = .03;
  // which way the soft side of the body leans: the letters bend along it, like behind a lens
  vec2 d = vec2(body(f+vec2(e,0),4.)-body(f-vec2(e,0),4.), body(f+vec2(0,e*2.),4.)-body(f-vec2(0,e*2.),4.));
  float rip = (sin(v.y*21.+T*3.)*.016+sin(v.y*47.-T*4.)*.005);
  float past = .72-f.x;                                                          // how long ago the head went by
  float wake = smoothstep(0.,.05,past)*(1.-smoothstep(.25,1.15,past))*step(P,.999);
  float turned = max(smoothstep(.3,.7,b), smoothstep(-.012,.012, past+rip*1.4));
  vec2 q = v - d*vec2(.05/asp*1.8,.05) + vec2(rip,0.)*(wake*1.5+b*.5+.16);
  q += (vec2(n(u*3.+T*.5),n(u*3.-T*.4+7.))-.5)*wake*.05;
  // blur: always on the last letters, and wherever the water still moves
  float tame = min(1.,asp*.42)*(N.z>0. ? 1.-smoothstep(N.y-.06,N.y,v.y) : 1.);
  float r = .05*tame*pow(smoothstep(.55,1.,v.x),1.7)+wake*.03*min(1.,asp*.6)*n(u*2.2-T*.3)*1.5+abs(d.x)*.012+.0012;
  float s = 0., lod = clamp(log2(r*R.y*.3+1.),0.,5.);
  for(int i=0;i<10;i++){ float a=float(i)*2.4+g*6.28, k=sqrt((float(i)+g)/10.)*r; s += type(q+vec2(cos(a)*1.7/asp,sin(a))*k, lod); }
  s = clamp(s/10.*1.05,0.,1.);
  float far = type(q,5.5);
  float w1 = heat(u*.95), w2 = heat(u*.8+vec2(5.,2.)+q*.6);
  vec3 A = mix(pal(.36+w1*.4)*vec3(.97,.82,.8), sea(.34+w2*.72), s);             // heat, letters of water
  vec3 B = mix(sea(.04+w1*.52), pal(.42+w2*.52), s) + vec3(1.,.3,.05)*far*.13*(1.-s); // water, letters of heat
  vec3 c = mix(A, B, turned);
  float rim = b*(1.-b)*4.*smoothstep(.12,.3,f.x);
  c += (1.-s)*vec3(.05,.32,.5)*rim*step(P,.999)*.9 + sea(.75)*b*.1*smoothstep(.05,.3,f.x);
  float blurry = 2.6*smoothstep(.45,.05,f.x);                                     // bones melt towards the tail
  vec3 t = textureLod(Z, clamp(f,0.,1.), blurry).rgb; float k = t.g*inside(f);
  float lit = clamp(t.r/max(t.g,.35),0.,1.);
  // over the water the bones are pale, over a letter they take the opposite colour
  vec3 cold = mix(sea(.5), vec3(.90,.98,1.), smoothstep(.2,.85,lit+w1*.18)), warm = sea(.55+lit*.45);
  c = mix(c, mix(cold, warm, s), k*.94);
  o = vec4(c+(g-.5)*.13, 1.); }`

const sheet = (w: number, h: number) => {
  const cv = document.createElement('canvas')
  cv.width = Math.max(1, Math.round(w))
  cv.height = Math.max(1, Math.round(h))
  return cv
}

/** White letters stretched to a box. */
function letters(c: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, h: number) {
  const track = 9
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.font = `200px ${TYPE}`
  const at = [...text].map((_, i) => c.measureText(text.slice(0, i)).width - i * track)
  const m = c.measureText(text)
  c.setTransform(w / (m.width - (text.length - 1) * track), 0, 0, h / m.actualBoundingBoxAscent, x, y + h)
  c.fillStyle = '#fff'
  ;[...text].forEach((l, i) => c.fillText(l, at[i], 0))
}

/** `go` is asked on every frame for the progress, 0 to 1; without it the fish crosses on its own clock. */
export function Curtain({ go, quiet = false }: { go?: () => number; /** between pages: no number */ quiet?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const ask = useRef(go)
  useEffect(() => {
    ask.current = go
  })
  const still = useReducedMotion()
  useEffect(() => {
    const el = ref.current!
    const born = performance.now()
    const gl = el.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
    let raf = 0
    let dead = false
    let shown = -1
    let fish = false
    const u: Record<string, WebGLUniformLocation | null> = {}
    const tex: WebGLTexture[] = []
    const name = sheet(2, 2)
    const count = sheet(2, 2)

    const put = (unit: number, src: TexImageSource) => {
      if (!gl) return
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, (tex[unit] ??= gl.createTexture()!))
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    }
    if (gl) {
      const prog = gl.createProgram()!
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const s = gl.createShader(type)!
        gl.shaderSource(s, src)
        gl.compileShader(s)
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
        gl.attachShader(prog, s)
      }
      gl.linkProgram(prog)
      gl.useProgram(prog)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      gl.enableVertexAttribArray(gl.getAttribLocation(prog, 'p'))
      gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0)
      for (const n of ['R', 'T', 'P', 'N', 'X', 'Y', 'Z']) u[n] = gl.getUniformLocation(prog, n)
      ;['X', 'Y', 'Z'].forEach((n, i) => gl.uniform1i(u[n], i))
      put(2, sheet(1, 1))
    }

    /** Where the number lives, in shares of the page. */
    const spot = () => (el.width > el.height ? [0.58, 0.62, 0.4025, 0.335] : [0.3, 0.8, 0.665, 0.16])
    const number = (n: number) => {
      const c = count.getContext('2d')!
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.clearRect(0, 0, count.width, count.height)
      const text = String(n)
      const each = count.width * 0.31
      letters(c, text, count.width - each * text.length, count.height * 0.06, each * text.length - 4, count.height * 0.86)
      put(1, count)
      shown = n
    }
    let scale = 1 // comes down by itself on a machine that cannot keep up
    let slow = 0
    const lay = () => {
      const k = Math.min(devicePixelRatio, 1.25) * scale
      const w = (el.width = Math.max(2, Math.round(el.clientWidth * k)))
      const h = (el.height = Math.max(2, Math.round(el.clientHeight * k)))
      const wide = w > h
      const pad = w * 0.0175
      const rows = wide ? ['EMIACHE'] : ['EMI', 'ACHE']
      const top = wide ? h * 0.045 : h * 0.03
      const room = quiet ? h - top * 2 : h * (wide ? 0.54 : 0.54)
      const gap = h * 0.018
      const tall = (room - gap * (rows.length - 1)) / rows.length
      name.width = w
      name.height = h
      const c = name.getContext('2d')!
      rows.forEach((r, i) => letters(c, r, pad, top + i * (tall + gap), w - pad * 2, tall))
      const [, , nw, nh] = spot()
      count.width = Math.round(w * nw)
      count.height = Math.round(h * nh)
      shown = -1
      if (!gl) {
        // no WebGL: the same page, flat
        const f = el.getContext('2d')
        if (!f) return
        f.fillStyle = '#0b3fd6'
        f.fillRect(0, 0, w, h)
        f.drawImage(name, 0, 0)
        return
      }
      gl.viewport(0, 0, w, h)
      put(0, name)
    }
    const draw = (now: number) => {
      const t = (now - born) / 1000
      const p = Math.min(1, ask.current ? ask.current() : t / 1.9)
      if (!gl) return
      if (!fish && FISH.complete && FISH.naturalWidth) {
        put(2, FISH)
        fish = true
      }
      const n = Math.round(p * 100)
      if (!quiet && n !== shown) number(n)
      gl.uniform2f(u.R, el.width, el.height)
      gl.uniform1f(u.T, 20 + (still ? 0 : t))
      gl.uniform1f(u.P, still ? (p < 1 ? 0 : 1) : p)
      gl.uniform4f(u.N, ...((quiet ? [0, 0, 0, 0] : spot()) as [number, number, number, number]))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    let last = 0
    const loop = (now: number) => {
      if (dead) return
      if (now - last > 14) {
        if (last && now - last > 70 && scale > 0.4 && ++slow > 2) {
          scale *= 0.6
          slow = 0
          lay()
        }
        last = now
        draw(now)
      }
      if (!still || shown < 100) raf = requestAnimationFrame(loop)
    }
    lay()
    const again = () => !dead && lay()
    const ro = new ResizeObserver(again)
    ro.observe(el)
    raf = requestAnimationFrame(loop)
    document.fonts.load(`200px ${TYPE}`, 'EMIACHE0123456789').then(again, () => {})
    return () => {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      // give the context back once the canvas is really gone
      setTimeout(() => !el.isConnected && gl?.getExtension('WEBGL_lose_context')?.loseContext(), 0)
    }
  }, [still, quiet])
  return <canvas ref={ref} className="curtain" aria-hidden="true" />
}
