import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../lib/prefs'

/* One small shader for everything that burns on the site: moving heat with film grain, and letters
 * that are drawn into a texture first so they can melt, wave and glow like the posters they come from. */

const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`

/** Noise, palette and field; needs a uniform float T for the time. */
export const HEAT_GLSL = `float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
float fb(vec2 p){ return n(p)*.55+n(p*2.03+7.1)*.28+n(p*4.1+3.7)*.17; }
vec3 pal(float x){
  vec3 c = mix(vec3(.05,.01,.01), vec3(.44,.03,.015), smoothstep(.0,.24,x));
  c = mix(c, vec3(.90,.12,.03), smoothstep(.2,.46,x));
  c = mix(c, vec3(1.,.36,.03), smoothstep(.44,.66,x));
  c = mix(c, vec3(1.,.66,.12), smoothstep(.64,.86,x));
  return mix(c, vec3(1.,.84,.42), smoothstep(.86,1.05,x)); }
float heat(vec2 u){
  vec2 q = mat2(.94,-.34,.34,.94)*u;
  vec2 w = vec2(fb(q*vec2(1.1,1.9)+T*.05), fb(q*vec2(1.5,1.2)-T*.04+9.));
  float a = fb(q*vec2(.7,2.4)+w*2.2+T*.03);
  float s = n(vec2(q.x*1.4+w.y*3., q.y*13.+w.x*4.));      // long exposure streaks
  return smoothstep(.2,.78,a)*.92 + (s-.5)*.13; }
`

const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform vec2 R; uniform float T, F, W, B, L, E; uniform vec2 M; uniform vec2 D; uniform vec4 K; uniform sampler2D X;
${HEAT_GLSL}void main(){
  float asp = R.x/R.y; vec2 u = vec2(v.x*asp, v.y);
  float g = h(gl_FragCoord.xy+fract(T*7.)*91.);
  vec2 m = vec2(M.x*asp, M.y); float near = E*exp(-dot(u-m,u-m)*(F>.5?9.:5.));
  if(F<.5){ float x = heat(u*1.15); x = (L>.2 ? .43+x*.45 : x+L)+near*.2; // bright fields stay warm, text sits on them
    if(L>.2){ // wide, blurred pools of red, with a darker heart
      vec2 z = u*vec2(.95,1.25)+vec2(T*.03,-T*.022);
      float pool = n(z+n(z*.8+4.)*1.3)*.72+n(z*1.9+11.)*.28;
      x -= smoothstep(.4,.82,pool)*.66; }
    o = vec4(pal(x)+(g-.5)*.17, 1.); return; }
  vec2 q = v;
  q.x += W*(sin(v.y*8.+T*.9+v.x*3.)*.012+sin(v.y*19.-T*.6)*.004);
  q.x += near*sin(v.y*26.+T*3.)*.012;
  float ax = mix(v.x, 1.-v.y, D.x);
  float r = B*pow(smoothstep(D.y,1.,ax),1.6) + B*.22*smoothstep(.62,.86,fb(u*2.1+T*.07))+near*.03+.0012;
  float s = 0.; float lod = clamp(log2(r*R.y*.35+1.),0.,5.);
  for(int i=0;i<12;i++){ float a=float(i)*2.4+g*6.28, d=sqrt((float(i)+g)/12.)*r;
    s += textureLod(X, q+vec2(cos(a)*1.9/asp,sin(a))*d, lod).r; }
  s /= 12.;
  float wide = textureLod(X,q,min(6.,log2(R.y*.05))).r, far = textureLod(X,q,min(7.5,log2(R.y*.16))).r;
  if(K.a>.5){ s = clamp(s*1.08+(g-.5)*.22*s*(1.-s)*4.,0.,1.); o = vec4(K.rgb*s,s); return; }
  float x = .4+(heat(u*.9)-.45)*.62+(1.-wide)*.3+near*.35+L;
  s = clamp(s*1.06+(g-.5)*.3*s*(1.-s)*4.,0.,1.);
  vec3 c = (pal(x)+(g-.5)*.14)*s;
  vec2 rim = smoothstep(vec2(0.),vec2(.07,.07),v)*smoothstep(vec2(0.),vec2(.07,.07),1.-v);
  float gl = far*.34*(1.-s)*rim.x*rim.y;
  o = vec4(c+vec3(1.,.3,.05)*gl, s+gl); }`

const PAD = 0.07 // room around the letters for the glow, as a share of the box height and width

/** Letters into a canvas: every line stretched to the box, or all at one size. */
export function setType(cv: HTMLCanvasElement, lines: string[], font: string, track: number, same: boolean, w: number, h: number, colour = '#fff') {
  cv.width = w
  cv.height = h
  const c = cv.getContext('2d', { willReadFrequently: false })!
  c.fillStyle = colour
  c.font = `200px ${font}`
  const [bw, bh] = [w / (1 + 2 * PAD), h / (1 + 2 * PAD)]
  const gap = lines.length > 1 ? bh * 0.018 : 0
  const row = (bh - gap * (lines.length - 1)) / lines.length
  const set = lines.map((l) => {
    const at = [...l].map((_, i) => c.measureText(l.slice(0, i)).width + i * track * 200)
    const m = c.measureText(l)
    return { l, at, w: m.width + (l.length - 1) * track * 200, up: m.actualBoundingBoxAscent, down: /[gjpqy,]/.test(l) ? m.actualBoundingBoxDescent : 0 }
  })
  const most = Math.max(...set.map((s) => s.w))
  const up = Math.max(...set.map((s) => s.up))
  set.forEach((s, i) => {
    const tall = same ? up : s.up + s.down
    c.setTransform(bw / (same ? most : s.w), 0, 0, row / tall, bw * PAD, bh * PAD + i * (row + gap) + (row * (same ? up : s.up)) / tall)
    ;[...s.l].forEach((ch, k) => c.fillText(ch, s.at[k], 0))
  })
}

export type HeatProps = {
  /** without lines it is a full field of heat */
  lines?: string[]
  /** solid colour for the letters instead of heat, 0-1 rgb */
  ink?: [number, number, number]
  font?: string
  track?: number
  /** all lines at the size of the longest one */
  same?: boolean
  /** how far the letters dissolve, where it starts (0-1), and whether it runs down instead of across */
  melt?: number
  from?: number
  down?: boolean
  wave?: number
  /** brighter (+) or darker (-) heat */
  light?: number
  className?: string
}

export function Heat({ lines, ink, font = "'EMI Wide'", track = -0.045, same = false, melt = 0.05, from = 0.6, down = false, wave = 0.5, light = 0, className = '' }: HeatProps) {
  const cv = useRef<HTMLCanvasElement>(null)
  const still = useReducedMotion()
  const key = lines?.join('|')
  useEffect(() => {
    const el = cv.current!
    const words = key?.split('|')
    const host = el.parentElement!
    let gl: WebGL2RenderingContext | null = null
    let raf = 0
    let seen = false
    let dead = false
    let last = 0
    let ready = !words
    const m = { x: 0.5, y: 0.5, e: 0, tx: 0.5, ty: 0.5, te: 0 }
    const u: Record<string, WebGLUniformLocation | null> = {}
    const born = Math.random() * 60

    const size = () => {
      const k = words ? Math.min(devicePixelRatio, 1.5) : 0.55
      return [Math.max(2, Math.round(el.clientWidth * k)), Math.max(2, Math.round(el.clientHeight * k))]
    }
    const start = () => {
      gl = el.getContext('webgl2', { alpha: !!words, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' })
      if (!gl) return false
      const prog = gl.createProgram()!
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const s = gl.createShader(type)!
        gl.shaderSource(s, src)
        gl.compileShader(s)
        if (import.meta.env.DEV && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
        gl.attachShader(prog, s)
      }
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false
      gl.useProgram(prog)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      gl.enableVertexAttribArray(gl.getAttribLocation(prog, 'p'))
      gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0)
      for (const n of ['R', 'T', 'F', 'W', 'B', 'L', 'E', 'M', 'D', 'K']) u[n] = gl.getUniformLocation(prog, n)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.uniform1f(u.F, words ? 1 : 0)
      gl.uniform1f(u.W, still ? wave * 0.6 : wave)
      gl.uniform1f(u.B, melt)
      gl.uniform1f(u.L, light)
      gl.uniform2f(u.D, down ? 1 : 0, from)
      gl.uniform4f(u.K, ...(ink ?? [0, 0, 0]), ink ? 1 : 0)
      return true
    }
    const lay = () => {
      const [w, h] = size()
      if (!gl) {
        // no WebGL: the same letters, flat
        if (words) setType(el, words, font, track, same, w, h, ink ? `rgb(${ink.map((v) => v * 255).join(' ')})` : '#e8431a')
        return
      }
      el.width = w
      el.height = h
      gl.viewport(0, 0, w, h)
      gl.uniform2f(u.R, w, h)
      if (words) {
        const t = document.createElement('canvas')
        setType(t, words, font, track, same, w, h)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t)
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        t.width = 0
      }
      draw(performance.now())
    }
    const draw = (now: number) => {
      if (!gl || !ready) return
      m.x += (m.tx - m.x) * 0.1
      m.y += (m.ty - m.y) * 0.1
      m.e += (m.te - m.e) * 0.06
      gl.uniform1f(u.T, born + (still ? 0 : now / 1000))
      gl.uniform2f(u.M, m.x, m.y)
      gl.uniform1f(u.E, m.e)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now: number) => {
      raf = 0
      if (!seen || dead) return
      if (now - last > 30 && !document.documentElement.dataset.hold) {
        last = now
        draw(now)
      }
      raf = requestAnimationFrame(loop)
    }
    const move = (e: PointerEvent) => {
      if (!seen || e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      m.tx = (e.clientX - r.left) / r.width
      m.ty = 1 - (e.clientY - r.top) / r.height
      m.te = m.tx > -0.1 && m.tx < 1.1 && m.ty > -0.2 && m.ty < 1.2 ? 1 : 0
    }
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen && !gl && !el.dataset.flat) {
        if (!start()) {
          gl = null
          el.dataset.flat = '1'
        }
        lay()
      }
      if (seen && !still && !raf && gl) raf = requestAnimationFrame(loop)
    }, { rootMargin: '20% 0px' })
    const ro = new ResizeObserver(() => (gl || el.dataset.flat) && lay())
    const go = () => {
      if (dead) return
      ready = true
      io.observe(el)
      ro.observe(host)
    }
    if (words) document.fonts.load(`100px ${font}`).then(go, go)
    else go()
    if (!still) addEventListener('pointermove', move, { passive: true })
    return () => {
      dead = true
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      removeEventListener('pointermove', move)
      const was = gl
      gl = null
      // give the context back once the canvas is really gone
      setTimeout(() => !el.isConnected && was?.getExtension('WEBGL_lose_context')?.loseContext(), 0)
    }
  }, [key, still, font, track, same, melt, from, down, wave, light, ink?.join()]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span className={(key ? 'heat-type ' : 'heat ') + className} aria-hidden="true">
      <canvas ref={cv} key={key ?? 'field'} />
    </span>
  )
}
