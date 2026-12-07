/**
 * EMIACHE OS sound kit — every sound is synthesised here (no console samples).
 * The motif is a short major-ninth arpeggio played on a soft square + sine pair.
 */
export type Sfx = 'boot' | 'open' | 'close' | 'select' | 'hover' | 'slap' | 'peel' | 'error' | 'confirm' | 'whoosh'

let ctx: AudioContext | null = null
let master: GainNode | null = null

function audio() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return { ctx, out: master! }
}

function tone(freq: number, at: number, dur: number, type: OscillatorType, vol: number, glide?: number) {
  const { ctx, out } = audio()
  const t = ctx.currentTime + at
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + dur + 0.02)
}

function noise(at: number, dur: number, vol: number, hp = 1200) {
  const { ctx, out } = audio()
  const t = ctx.currentTime + at
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const src = ctx.createBufferSource()
  src.buffer = buf
  const f = ctx.createBiquadFilter()
  f.type = 'highpass'
  f.frequency.value = hp
  const g = ctx.createGain()
  g.gain.value = vol
  src.connect(f).connect(g).connect(out)
  src.start(t)
}

export function play(s: Sfx) {
  try {
    switch (s) {
      case 'boot': {
        // E·M·I·A·C·H·E — seven notes, the system's signature
        const notes = [329.6, 415.3, 493.9, 622.3, 740, 830.6, 987.8]
        notes.forEach((f, i) => {
          tone(f, i * 0.085, 0.5, 'square', 0.035)
          tone(f * 2, i * 0.085, 0.35, 'sine', 0.03)
        })
        tone(164.8, 0, 1.6, 'sine', 0.08)
        tone(1975.5, 0.66, 1.2, 'sine', 0.025)
        break
      }
      case 'open':
        tone(660, 0, 0.09, 'square', 0.03)
        tone(990, 0.06, 0.14, 'square', 0.03)
        break
      case 'close':
        tone(880, 0, 0.08, 'square', 0.03)
        tone(587, 0.05, 0.12, 'square', 0.03)
        break
      case 'select':
        tone(740, 0, 0.07, 'square', 0.03, 1110)
        break
      case 'hover':
        tone(1480, 0, 0.03, 'sine', 0.012)
        break
      case 'slap':
        noise(0, 0.08, 0.25, 600)
        tone(220, 0, 0.1, 'sine', 0.08, 110)
        break
      case 'peel':
        noise(0, 0.22, 0.12, 2400)
        break
      case 'error':
        tone(196, 0, 0.18, 'square', 0.04)
        tone(185, 0.16, 0.26, 'square', 0.04)
        break
      case 'confirm':
        tone(988, 0, 0.08, 'square', 0.03)
        tone(1319, 0.07, 0.18, 'square', 0.03)
        break
      case 'whoosh':
        noise(0, 0.35, 0.06, 300)
        break
    }
  } catch {
    /* audio unavailable */
  }
}
