/**
 * Room sounds. Each one stands for the thing being touched: a switch, a door, paper, a hanger on a rail.
 * They are short bursts of air and small resonances, never notes, and no two plays are quite the same.
 */
export type Sfx = 'door' | 'lampOn' | 'lampOff' | 'plush' | 'tap' | 'paper' | 'paperDown' | 'shuffle' | 'tidy' | 'folder' | 'hanger' | 'cloth' | 'page' | 'dice' | 'card'

type Desk = { c: BaseAudioContext; out: AudioNode; hiss: AudioBuffer }

let live: (Desk & { c: AudioContext }) | null = null
let last = -1e9

/** Everything goes through a small, soft room so nothing sounds glued to the ear. */
export function desk<T extends BaseAudioContext>(c: T): Desk & { c: T } {
  const n = c.sampleRate
  const hiss = c.createBuffer(1, n * 2, n)
  const d = hiss.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const room = c.createBuffer(2, Math.ceil(n * 0.32), n)
  for (let ch = 0; ch < 2; ch++) {
    const r = room.getChannelData(ch)
    for (let i = 0; i < r.length; i++) r[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.055))
  }
  const out = c.createGain()
  const wet = c.createGain()
  const verb = c.createConvolver()
  verb.buffer = room
  wet.gain.value = 0.22
  out.connect(c.destination)
  out.connect(verb).connect(wet).connect(c.destination)
  return { c, out, hiss }
}

const near = (v: number, by = 0.06) => v * (1 + (Math.random() * 2 - 1) * by)

/** Air: noise through a moving band. `rise` is how long it takes to arrive, as a share of its length. */
function air({ c, out, hiss }: Desk, t: number, dur: number, from: number, to: number, vol: number, rise = 0.02, q = 0.8) {
  const s = c.createBufferSource()
  s.buffer = hiss
  s.loop = true
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = q
  f.frequency.setValueAtTime(near(from), t)
  f.frequency.exponentialRampToValueAtTime(near(to), t + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + Math.max(0.0015, dur * rise))
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(f).connect(g).connect(out)
  s.start(t, Math.random() * 1.5)
  s.stop(t + dur + 0.02)
}

/** A solid thing being struck: a few unrelated resonances dying at once. */
function body({ c, out }: Desk, t: number, freqs: number[], dur: number, vol: number) {
  freqs.forEach((hz, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.frequency.value = near(hz, 0.03)
    const d = dur / (1 + i * 0.7)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol / (1 + i), t + 0.002)
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + d + 0.02)
  })
}

/** The snap of a lamp switch: the spring gives, then the contact lands. */
function snap(k: Desk, t: number, down: boolean) {
  air(k, t, 0.009, 3600, 2600, 0.5, 0.05, 1.4)
  body(k, t, [1240, 2130], 0.014, 0.05)
  const u = t + (down ? 0.034 : 0.026)
  air(k, u, 0.016, down ? 2300 : 3000, 1400, 0.9, 0.05, 1.1)
  body(k, u, down ? [210, 540, 1370] : [270, 690, 1720], 0.045, 0.16)
}

/** One sheet moving: a dry rustle made of a few uneven strokes. */
function rustle(k: Desk, t: number, dur: number, vol: number, high = 5200) {
  for (let i = 0; i < 4; i++) air(k, t + dur * (i / 4) * near(1, 0.25), dur * near(0.42, 0.3), near(high, 0.2), near(high * 0.62, 0.2), vol * near(0.7, 0.4), 0.3, 0.7)
}

export function perform(k: Desk, s: Sfx, t: number) {
  switch (s) {
    case 'door': // the latch gives, the studio door swings, and the room is there
      air(k, t, 0.012, 3100, 2200, 0.55, 0.05, 1.2)
      body(k, t, [340, 910, 2260], 0.05, 0.1)
      air(k, t + 0.085, 0.02, 1900, 1100, 0.7, 0.05, 1)
      body(k, t + 0.085, [165, 430, 1180], 0.09, 0.17)
      air(k, t + 0.13, 0.75, 260, 720, 0.26, 0.45, 0.6)
      body(k, t + 0.8, [72, 118], 0.22, 0.2)
      air(k, t + 0.8, 0.09, 420, 180, 0.35, 0.04, 0.7)
      break
    case 'lampOn': {
      snap(k, t, true)
      // the neon paint striking: mains hum that stutters exactly as the light does, then settles into nothing
      const { c, out } = k
      const g = c.createGain()
      const f = c.createBiquadFilter()
      f.type = 'lowpass'
      f.frequency.value = 900
      const at = (dt: number, v: number) => g.gain.setTargetAtTime(v, t + 0.05 + dt, 0.012)
      g.gain.setValueAtTime(0, t)
      ;[[0, 0.05], [0.08, 0.002], [0.17, 0.045], [0.24, 0.006], [0.36, 0.05], [0.43, 0.018], [0.52, 0.045]].forEach(([d, v]) => at(d, v))
      g.gain.setTargetAtTime(0, t + 0.75, 0.32)
      for (const hz of [120, 240.6]) {
        const o = c.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = hz
        o.connect(f)
        o.start(t)
        o.stop(t + 2.4)
      }
      f.connect(g).connect(out)
      break
    }
    case 'lampOff':
      snap(k, t, false)
      break
    case 'plush': // two pats on a stuffed bear
      for (const d of [0, 0.15]) {
        air(k, t + d, 0.085, 420, 190, d ? 0.5 : 0.75, 0.08, 0.6)
        body(k, t + d, [92], 0.08, d ? 0.12 : 0.18)
      }
      break
    case 'tap': // a fingertip on a table
      air(k, t, 0.014, 1700, 900, 0.7, 0.08, 0.8)
      body(k, t, [230, 610], 0.04, 0.12)
      break
    case 'paper':
      rustle(k, t, 0.2, 0.38)
      break
    case 'paperDown':
      rustle(k, t, 0.1, 0.24, 4200)
      air(k, t + 0.11, 0.04, 900, 380, 0.45, 0.06, 0.7)
      break
    case 'shuffle':
      for (let i = 0; i < 6; i++) rustle(k, t + i * near(0.065, 0.3), 0.09, 0.24, near(4800, 0.25))
      break
    case 'tidy': // the pile knocked straight against the desk
      rustle(k, t, 0.14, 0.15, 4300)
      for (const d of [0.17, 0.31]) {
        air(k, t + d, 0.03, 1300, 520, 0.6, 0.05, 0.8)
        body(k, t + d, [180, 410], 0.05, 0.1)
      }
      break
    case 'folder': // cardboard flap
      air(k, t, 0.12, 1100, 2300, 0.3, 0.6, 0.8)
      air(k, t + 0.11, 0.035, 1100, 480, 0.6, 0.05, 0.8)
      body(k, t + 0.11, [150, 330], 0.045, 0.08)
      break
    case 'hanger': // the hook slides along the rail and knocks the next one
      air(k, t, 0.17, 3400, 4600, 0.12, 0.6, 2.6)
      air(k, t + 0.16, 0.008, 4200, 3300, 0.4, 0.05, 1.5)
      body(k, t + 0.16, [2350, 3710, 5480], 0.12, 0.045)
      air(k, t + 0.05, 0.24, 900, 480, 0.2, 0.5, 0.6)
      break
    case 'cloth':
      air(k, t, 0.26, 620, 1500, 0.34, 0.45, 0.6)
      air(k, t + 0.14, 0.2, 1300, 520, 0.24, 0.3, 0.6)
      break
    case 'page': // a heavy page of a magazine
      air(k, t, 0.3, 1500, 3600, 0.24, 0.6, 0.7)
      air(k, t + 0.27, 0.07, 1000, 360, 0.5, 0.08, 0.7)
      break
    case 'dice': // knocks on a table, closer and closer together
      for (let i = 0, d = 0; i < 7; i++, d += 0.17 * 0.78 ** i) {
        air(k, t + d, 0.012, 2600, 1500, 0.6 * 0.86 ** i, 0.05, 1)
        body(k, t + d, [near(420, 0.15), near(1130, 0.15)], 0.035, 0.12 * 0.86 ** i)
      }
      break
    case 'card':
      air(k, t, 0.05, 3000, 5200, 0.22, 0.7, 0.9)
      air(k, t + 0.05, 0.022, 2300, 1100, 0.6, 0.05, 0.9)
      break
  }
}

/** The one audio context of the site; effects and background share it. */
export const context = () => (live ??= desk(new AudioContext())).c

export function play(s: Sfx) {
  try {
    context()
    if (live!.c.state !== 'running') void live!.c.resume()
    last = performance.now()
    perform(live!, s, live!.c.currentTime + 0.004)
  } catch {
    /* audio unavailable */
  }
}

/** Whether something already answered this very click, so the plain tap keeps quiet. */
export const answered = () => performance.now() - last < 60
