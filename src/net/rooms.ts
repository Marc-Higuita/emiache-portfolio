/**
 * Three quiet rooms of sound, written for this site and synthesised here: warm detuned chords for the studio,
 * a crooked music box for the loose files, a muffled pulse behind the clothes rack.
 * Each is drawn once, off to the side, into a loop whose tail folds back over its own beginning.
 */
export type Room = 'studio' | 'files' | 'rack'

const RATE = 24000
const TAIL = 8
const LEN: Record<Room, number> = { studio: 48, files: 41.6, rack: 45.7142857 }

const hz = (midi: number, cents = 0) => 440 * 2 ** ((midi - 69 + cents / 100) / 12)

/** The same dice every time, so a room always sounds like itself. */
const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

function studioOf(c: OfflineAudioContext, r: () => number) {
  const out = c.createGain()
  out.connect(c.destination)
  const ir = c.createBuffer(2, RATE * 3, RATE)
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch)
    let low = 0
    // the room gets darker as it dies
    for (let i = 0; i < d.length; i++) {
      const k = i / RATE
      low += (r() * 2 - 1 - low) * (0.5 * Math.exp(-k * 0.9) + 0.04)
      d[i] = low * Math.exp(-k * 1.9)
    }
  }
  const verb = c.createConvolver()
  verb.buffer = ir
  const send = c.createGain()
  send.connect(verb).connect(out)
  // worn tape: everything drifts a few cents together
  const drift = c.createGain()
  for (const [f, d] of [[0.11, 5], [0.43, 2.5]]) {
    const o = c.createOscillator()
    const g = c.createGain()
    o.frequency.value = f
    g.gain.value = d
    o.connect(g).connect(drift)
    o.start()
  }
  const hiss = c.createBuffer(1, RATE * 2, RATE)
  const h = hiss.getChannelData(0)
  for (let i = 0; i < h.length; i++) h[i] = r() * 2 - 1

  const voice = (dry: number, wet: number, pan: number) => {
    const g = c.createGain()
    const p = c.createStereoPanner()
    const d = c.createGain()
    const w = c.createGain()
    p.pan.value = pan
    d.gain.value = dry
    w.gain.value = wet
    g.connect(p)
    p.connect(d).connect(out)
    p.connect(w).connect(send)
    return g
  }
  /** A chord note that swells and leaves, two strings slightly out of tune with each other. */
  const pad = (t: number, dur: number, m: number, vol: number, bright: number) => {
    const g = voice(0.55, 0.6, r() * 1.2 - 0.6)
    const f = c.createBiquadFilter()
    f.type = 'lowpass'
    f.Q.value = 0.4
    f.frequency.setValueAtTime(bright * 0.45, t)
    f.frequency.linearRampToValueAtTime(bright, t + dur * 0.5)
    f.frequency.linearRampToValueAtTime(bright * 0.4, t + dur)
    f.connect(g)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.38)
    g.gain.linearRampToValueAtTime(vol * 0.8, t + dur * 0.6)
    g.gain.linearRampToValueAtTime(0, t + dur)
    for (const [type, off] of [['triangle', -5], ['sawtooth', 6]] as const) {
      const o = c.createOscillator()
      o.type = type
      o.frequency.value = hz(m, off + r() * 4 - 2)
      drift.connect(o.detune)
      const mix = c.createGain()
      mix.gain.value = type === 'triangle' ? 1 : 0.28
      o.connect(mix).connect(f)
      o.start(t)
      o.stop(t + dur)
    }
  }
  /** A struck tine, glassy at first and round straight after. */
  const tine = (t: number, m: number, vol: number, dur: number, ratio: number, bend: number, wet = 0.8) => {
    const g = voice(0.5, wet, r() * 1.4 - 0.7)
    const o = c.createOscillator()
    const mod = c.createOscillator()
    const depth = c.createGain()
    const f = hz(m, bend)
    o.frequency.value = f
    mod.frequency.value = f * ratio
    depth.gain.setValueAtTime(f * 1.1, t)
    depth.gain.exponentialRampToValueAtTime(f * 0.01, t + dur * 0.4)
    drift.connect(o.detune)
    mod.connect(depth).connect(o.frequency)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g)
    o.start(t)
    mod.start(t)
    o.stop(t + dur)
    mod.stop(t + dur)
  }
  const breath = (t: number, dur: number, f0: number, vol: number, wet = 0.3, attack = 0.004) => {
    const g = voice(0.8, wet, r() * 1.2 - 0.6)
    const s = c.createBufferSource()
    const f = c.createBiquadFilter()
    s.buffer = hiss
    s.loop = true
    f.type = 'bandpass'
    f.Q.value = 0.9
    f.frequency.value = f0
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    s.connect(f).connect(g)
    s.start(t, r() * 1.5)
    s.stop(t + dur)
  }
  const thud = (t: number, vol: number) => {
    const g = voice(0.9, 0.12, 0)
    const o = c.createOscillator()
    o.frequency.setValueAtTime(96, t)
    o.frequency.exponentialRampToValueAtTime(47, t + 0.09)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34)
    o.connect(g)
    o.start(t)
    o.stop(t + 0.36)
  }
  return { pad, tine, breath, thud }
}

export async function compose(room: Room) {
  const len = LEN[room]
  const c = new OfflineAudioContext(2, Math.ceil((len + TAIL) * RATE), RATE)
  const r = dice({ studio: 7, files: 23, rack: 41 }[room])
  const { pad, tine, breath, thud } = studioOf(c, r)
  if (room === 'studio') {
    const chords = [[39, 58, 62, 65, 70], [36, 55, 62, 63, 70], [44, 55, 60, 63, 70], [41, 56, 60, 63, 67]]
    chords.forEach((ch, i) => ch.forEach((m, k) => pad(i * 12 + k * 0.35, 15.5, m, k ? 0.05 : 0.1, k ? 1050 : 420)))
    // a phrase that never quite finishes
    for (const [t, m] of [[5.2, 77], [7.1, 74], [15.6, 75], [16.9, 74], [19.7, 70], [29.3, 79], [31.4, 75], [41.1, 72], [43.6, 74]]) tine(t, m, 0.045, 3.6, 2, -7)
  }
  if (room === 'files') {
    const step = 0.26
    const line = [74, 0, 81, 0, 77, 72, 0, 0, 69, 0, 76, 0, 0, 74, 0, 67]
    const walk = [0, 0, -2, -2, -5, -5, 3, -2, 0, 0]
    for (let b = 0; b < 10; b++)
      line.forEach((m, k) => {
        if (!m || r() < 0.24) return
        const t = (b * 16 + k) * step + r() * 0.035
        tine(t, m + walk[b], 0.05 + r() * 0.025, 1.5 + r(), 3.01, r() * 26 - 13, 0.55)
        if (r() < 0.4) breath(t, 0.018, 1900 + r() * 1500, 0.07, 0.2) // the little hammer
      })
    walk.forEach((w, b) => b % 2 === 0 && [38, 57, 64].forEach((m, k) => pad(b * 16 * step, 10.5, m + w, k ? 0.03 : 0.075, 520)))
  }
  if (room === 'rack') {
    const beat = 60 / 84
    for (let b = 0; b < 16; b++) {
      const t = b * 4 * beat
      thud(t, 0.26)
      thud(t + 2.5 * beat, 0.17)
      if (b % 4 === 3) thud(t + 3.75 * beat, 0.12)
      for (const s of [1, 3]) breath(t + s * beat + 0.012, 0.13, 1350, 0.09, 0.5)
      for (let k = 0; k < 16; k++) if (r() < 0.42) breath(t + (k * beat) / 4 + (k % 2 ? 0.035 : 0), 0.035 + r() * 0.03, 5200 + r() * 1800, 0.02 + r() * 0.025, 0.15)
      if (b % 4 === 3) for (let k = 0; k < 6; k++) breath(t + 3 * beat + (k * beat) / 6, 0.03, 2600 + k * 420, 0.045 - k * 0.004, 0.3)
    }
    const chords = [[33, 57, 60, 64, 71], [29, 57, 60, 67, 72], [36, 55, 62, 64, 71], [31, 57, 59, 62, 66]]
    chords.forEach((ch, i) => ch.forEach((m, k) => pad(i * 16 * beat, 14, m, k ? 0.04 : 0.1, k ? 820 : 300)))
    for (const [b, m] of [[6, 76], [9.5, 71], [22, 74], [25, 67], [38, 76], [41.5, 79], [54, 71], [57, 69]]) tine(b * beat, m, 0.035, 2.8, 1.5, 9)
  }
  const wide = await c.startRendering()
  const n = Math.round(len * RATE)
  const loop = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: RATE })
  for (let ch = 0; ch < 2; ch++) {
    const from = wide.getChannelData(ch)
    const to = loop.getChannelData(ch)
    to.set(from.subarray(0, n))
    for (let i = n; i < from.length; i++) to[i - n] += from[i]
  }
  return loop
}
