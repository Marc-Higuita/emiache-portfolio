import charge from './audio/charge.wav?url'
import confirm from './audio/confirm.wav?url'
import tap from './audio/tap.wav?url'
import chord from './audio/chord.wav?url'
import sweep from './audio/sweep.wav?url'
import swipe from './audio/swipe.wav?url'

export type Sfx = 'boot' | 'open' | 'close' | 'select' | 'hover' | 'slap' | 'peel' | 'error' | 'confirm' | 'whoosh' | 'pageTurn' | 'hanger'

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

// Short, mono edits of the six Epidemic Sound files supplied for this interface.
const samples: Partial<Record<Sfx, readonly [string, number]>> = {
  boot: [charge, 0.17],
  confirm: [confirm, 0.24],
  select: [tap, 0.13],
  hanger: [chord, 0.18],
  pageTurn: [sweep, 0.12],
  whoosh: [swipe, 0.17],
}
const buffers = new Map<string, Promise<AudioBuffer>>()
let generation = 0

export function setKitEnabled(enabled: boolean) {
  generation++
  if (ctx && master) master.gain.setTargetAtTime(enabled ? 0.5 : 0, ctx.currentTime, 0.008)
}

async function playSample(url: string, volume: number) {
  const { ctx, out } = audio()
  const version = generation
  const started = performance.now()
  let buffer = buffers.get(url)
  if (!buffer) {
    buffer = fetch(url).then(async response => {
      if (!response.ok) throw new Error('Unavailable UI sound')
      return ctx.decodeAudioData(await response.arrayBuffer())
    })
    buffers.set(url, buffer)
  }
  try {
    const decoded = await buffer
    if (version !== generation || ctx.state !== 'running' || performance.now() - started > 450) return
    const source = ctx.createBufferSource()
    source.buffer = decoded
    const gain = ctx.createGain()
    gain.gain.value = volume
    source.connect(gain).connect(out)
    source.start()
  } catch {
    buffers.delete(url)
  }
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
    const sample = samples[s]
    if (sample) {
      void playSample(...sample)
      if (s !== 'boot') return
    }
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
    }
  } catch {
    /* audio unavailable */
  }
}
