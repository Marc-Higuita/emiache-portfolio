import { useEffect } from 'react'
import { usePrefs } from '../lib/prefs'
import type { Room } from './rooms'
import { context } from './sound'

const ROOMS: { id: Room; at: string; vol: number }[] = [
  { id: 'studio', at: '.intro', vol: 0.6 },
  { id: 'files', at: '.recap', vol: 0.95 },
  { id: 'rack', at: '#wardrobe', vol: 0.62 },
]
const loops = new Map<Room, AudioBuffer>()
let writing: Promise<void> | null = null

/** All three are written in one go, the one being looked at first, so no zone is ever waited for. */
function write(first: Room) {
  writing ??= import('./rooms')
    .then(async ({ compose }) => {
      for (const id of [first, ...ROOMS.map((r) => r.id)]) if (!loops.has(id)) loops.set(id, await compose(id))
    })
    .catch(() => {})
    .finally(() => (writing = null))
}

type Playing = { gain: GainNode; shade: BiquadFilterNode; src: AudioBufferSourceNode; quiet: number }

/**
 * Background sound of the zones. Each one is as loud as the share of the screen it fills, so scrolling
 * from one to the next blends them. Silent unless the site's sound is on.
 */
export function Ambience() {
  const { sound } = usePrefs()
  useEffect(() => {
    if (!sound) return
    const on = new Map<Room, Playing>()
    let bus: GainNode | null = null
    let nap = 0

    const start = (id: Room, buffer: AudioBuffer) => {
      const c = context()
      if (!bus) {
        bus = c.createGain()
        bus.connect(c.destination)
      }
      const src = c.createBufferSource()
      const shade = c.createBiquadFilter()
      const gain = c.createGain()
      src.buffer = buffer
      src.loop = true
      shade.type = 'lowpass'
      shade.Q.value = 0.3
      shade.frequency.value = 9000
      gain.gain.value = 0
      src.connect(shade).connect(gain).connect(bus)
      src.start(0, c.currentTime % buffer.duration) // as if it had been playing all along
      const p = { gain, shade, src, quiet: 0 }
      on.set(id, p)
      return p
    }
    const look = () => {
      if (document.hidden || navigator.userActivation?.hasBeenActive === false) return
      const talking = !!document.querySelector('video[data-talk]') || [...document.querySelectorAll('video')].some((v) => !v.paused && !v.muted)
      const t = context().currentTime
      for (const { id, at, vol } of ROOMS) {
        const r = document.querySelector(at)?.getBoundingClientRect()
        const share = r ? Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / innerHeight : 0
        const k = talking ? 0 : Math.min(1, Math.max(0, (share - 0.12) / 0.7))
        if (k > 0 && !loops.has(id)) write(id)
        const p = on.get(id) ?? (k > 0 && loops.has(id) ? start(id, loops.get(id)!) : undefined)
        if (!p) continue
        // equal power: two zones at half share add up to one, with no dip between them
        p.gain.gain.setTargetAtTime(vol * Math.sin((k * Math.PI) / 2), t, talking ? 0.25 : k > p.gain.gain.value / vol ? 0.9 : 0.7)
        // with the red light on the studio sounds as if from the next room
        if (id === 'studio') p.shade.frequency.setTargetAtTime(document.querySelector('.stu.dark') ? 480 : 9000, t, 0.35)
        p.quiet = k > 0 ? 0 : p.quiet + 1
        if (p.quiet > 20) {
          p.src.stop()
          p.gain.disconnect()
          on.delete(id)
        }
      }
    }
    const wake = () => {
      clearTimeout(nap)
      if (context().state !== 'running') void context().resume()
      bus?.gain.setTargetAtTime(1, context().currentTime, 0.4)
      look()
    }
    const away = () => {
      if (!document.hidden) return wake()
      bus?.gain.setTargetAtTime(0, context().currentTime, 0.12)
      nap = window.setTimeout(() => void context().suspend(), 700)
    }
    const id = setInterval(look, 250)
    look()
    addEventListener('click', wake)
    document.addEventListener('visibilitychange', away)
    return () => {
      clearInterval(id)
      clearTimeout(nap)
      removeEventListener('click', wake)
      document.removeEventListener('visibilitychange', away)
      if (!on.size) return
      const t = context().currentTime
      bus?.gain.setTargetAtTime(0, t, 0.18)
      on.forEach((p) => p.src.stop(t + 1.2))
    }
  }, [sound])
  return null
}
