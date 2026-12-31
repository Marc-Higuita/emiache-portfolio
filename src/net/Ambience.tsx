import { useEffect } from 'react'
import { usePrefs } from '../lib/prefs'
import type { Room } from './rooms'
import { context } from './sound'

const ROOMS: { id: Room; at: string; vol: number }[] = [
  { id: 'files', at: '.recap', vol: 0.95 },
  { id: 'rack', at: '#wardrobe', vol: 0.62 },
  { id: 'studio', at: '.intro', vol: 0.6 },
]
const loops = new Map<Room, Promise<AudioBuffer>>()

type Playing = { id: Room; gain: GainNode; shade: BiquadFilterNode; src: AudioBufferSourceNode }

/** Background sound of the zone in the middle of the screen. Silent unless the site's sound is on. */
export function Ambience() {
  const { sound } = usePrefs()
  useEffect(() => {
    if (!sound) return
    let now: Playing | null = null
    let asked: Room | null = null
    let dead = false

    const leave = (s: number) => {
      if (!now) return
      const { gain, src } = now
      const t = context().currentTime
      gain.gain.cancelScheduledValues(t)
      gain.gain.setTargetAtTime(0, t, s / 3)
      src.stop(t + s * 1.6)
      now = null
    }
    const enter = async (id: Room, vol: number) => {
      if (!loops.has(id)) loops.set(id, import('./rooms').then((m) => m.compose(id)))
      const buffer = await loops.get(id)!
      if (dead || asked !== id) return
      const c = context()
      const src = c.createBufferSource()
      const shade = c.createBiquadFilter()
      const gain = c.createGain()
      src.buffer = buffer
      src.loop = true
      shade.type = 'lowpass'
      shade.Q.value = 0.3
      shade.frequency.value = 9000
      gain.gain.value = 0
      gain.gain.setTargetAtTime(vol, c.currentTime, 1.1)
      src.connect(shade).connect(gain).connect(c.destination)
      // as if it had been playing all along
      src.start(0, c.currentTime % buffer.duration)
      now = { id, gain, shade, src }
    }
    const look = () => {
      if (document.hidden || navigator.userActivation?.hasBeenActive === false) return
      const talking = [...document.querySelectorAll('video')].some((v) => !v.paused && !v.muted)
      const zone = talking
        ? undefined
        : ROOMS.find((z) => {
            const r = document.querySelector(z.at)?.getBoundingClientRect()
            return r && r.top < innerHeight / 2 && r.bottom > innerHeight / 2
          })
      if ((zone?.id ?? null) !== asked) {
        asked = zone?.id ?? null
        leave(talking ? 0.6 : 2.4)
        if (zone) enter(zone.id, zone.vol).catch(() => {})
      }
      // with the red light on the studio sounds as if from the next room
      if (now?.id === 'studio') now.shade.frequency.setTargetAtTime(document.querySelector('.stu.dark') ? 480 : 9000, context().currentTime, 0.35)
    }
    const wake = () => {
      if (context().state !== 'running') void context().resume()
      look()
    }
    const away = () => void (document.hidden ? context().suspend() : wake())
    const id = setInterval(look, 450)
    look()
    addEventListener('click', wake)
    document.addEventListener('visibilitychange', away)
    return () => {
      dead = true
      clearInterval(id)
      removeEventListener('click', wake)
      document.removeEventListener('visibilitychange', away)
      leave(0.5)
    }
  }, [sound])
  return null
}
