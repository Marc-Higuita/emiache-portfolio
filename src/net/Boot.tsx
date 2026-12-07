import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useT } from '../lib/i18n'
import { usePrefs, useReducedMotion } from '../lib/prefs'
import { BOOT_LINES, UIX } from './copy'
import { Glyph } from './Glyph'

/** Files the hero needs before the visitor can "connect". Progress follows real bytes. */
const ESSENTIAL = ['/models/emiache.glb', '/os/poses/ascii/idle.txt', '/brand/symbol.svg']
const NOISE = '.:-=+*#%@0x~'

async function fetchWithProgress(url: string, onBytes: (n: number, total: number) => void) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(url)
  const total = Number(res.headers.get('content-length')) || 0
  if (!res.body) {
    const b = await res.arrayBuffer()
    onBytes(b.byteLength, b.byteLength)
    return
  }
  const reader = res.body.getReader()
  let n = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    n += value.byteLength
    onBytes(n, total || n * 1.2)
  }
  onBytes(n, n)
}

function useEssentialLoad() {
  const [p, setP] = useState(0)
  const [failed, setFailed] = useState(false)
  const [done, setDone] = useState(false)
  const [ascii, setAscii] = useState<string>('')
  useEffect(() => {
    let alive = true
    const parts = ESSENTIAL.map(() => ({ n: 0, t: 1 }))
    const bump = () => alive && setP(parts.reduce((a, x) => a + Math.min(1, x.n / x.t), 0) / parts.length)
    Promise.all([
      ...ESSENTIAL.map((u, i) =>
        fetchWithProgress(u, (n, t) => {
          parts[i] = { n, t }
          bump()
        }),
      ),
      document.fonts?.ready,
    ])
      .then(() => alive && (setP(1), setDone(true)))
      .catch(() => alive && (setFailed(true), setDone(true)))
    fetch('/os/poses/ascii/idle.txt')
      .then((r) => r.text())
      .then((s) => alive && setAscii(s))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])
  return { p, failed, done, ascii }
}

/** ASCII self-portrait that assembles itself as the files arrive. */
function AssemblingAscii({ text, progress, reduced }: { text: string; progress: number; reduced: boolean }) {
  const ref = useRef<HTMLPreElement>(null)
  const seeds = useMemo(() => [...text].map(() => Math.random()), [text])
  const prog = useRef(progress)
  prog.current = progress
  useEffect(() => {
    if (!text) return
    let raf = 0
    let last = 0
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (now - last < 50) return
      last = now
      const p = prog.current
      let out = ''
      for (let i = 0; i < text.length; i++) {
        const c = text[i]
        if (c === '\n' || c === ' ') out += c
        else if (reduced || seeds[i] < p) out += c
        else out += seeds[i] < p + 0.25 ? NOISE[(Math.random() * NOISE.length) | 0] : ' '
      }
      if (ref.current) ref.current.textContent = out
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [text, seeds, reduced])
  return <pre ref={ref} className="boot-ascii" aria-hidden="true" />
}

export function Boot({ onDone }: { onDone: () => void }) {
  const t = useT()
  const reduced = useReducedMotion()
  const { sound, setSound } = usePrefs()
  const returning = useMemo(() => {
    try {
      return localStorage.getItem('emiache-visited') === '1'
    } catch {
      return false
    }
  }, [])
  const { p, failed, done, ascii } = useEssentialLoad()
  const [leaving, setLeaving] = useState(false)
  const lines = BOOT_LINES.filter((_, i) => p >= i / BOOT_LINES.length)
  const bar = 26
  const filled = Math.round(p * bar)

  const enter = useCallback(
    (withSound = sound) => {
      if (leaving) return
      try {
        localStorage.setItem('emiache-visited', '1')
      } catch {
        /* private */
      }
      if (withSound) import('./sound').then((m) => m.play('boot'))
      setLeaving(true)
      setTimeout(onDone, reduced ? 50 : 720)
    },
    [leaving, onDone, reduced, sound],
  )

  // short version for returning visitors: enter as soon as the essentials are in
  useEffect(() => {
    if (returning && done && !failed) {
      const id = setTimeout(() => enter(), 350)
      return () => clearTimeout(id)
    }
  }, [returning, done, failed, enter])

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && done) enter()
      if (e.key === 'Escape') enter()
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [done, enter])

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  return (
    <motion.div
      className="boot-screen crt"
      role="dialog"
      aria-modal="true"
      aria-label="EMIACHE OS"
      initial={false}
      animate={leaving && !reduced ? { scaleY: [1, 0.004, 0.004], scaleX: [1, 1, 0], filter: ['brightness(1)', 'brightness(3)', 'brightness(4)'] } : {}}
      transition={{ duration: 0.65, times: [0, 0.55, 1], ease: 'easeIn' }}
    >
      <div className="boot-grid">
        <div className="boot-left">
          <div className="boot-sym">
            <img src="/brand/symbol.svg" alt="" />
            <span>EMIACHE OS v3.0 (c) 2026</span>
          </div>
          <p className="boot-bar" aria-hidden="true">
            [{'#'.repeat(filled)}
            {'.'.repeat(bar - filled)}] {String(Math.round(p * 100)).padStart(3, ' ')}%
          </p>
          <div className="sr-only" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)} aria-label={t(BOOT_LINES[0])} />
          <ul className="boot-log" aria-live="polite">
            {lines.map((l, i) => (
              <li key={i}>
                <span className="ok">{i < lines.length - 1 || done ? '[ OK ]' : '[ .. ]'}</span> {t(l)}
              </li>
            ))}
            {done && !failed && <li className="hi">{t({ en: 'You’ve got internet!', es: '¡Tienes internet!' })}</li>}
            {failed && <li className="err">Connection lost. Try again.</li>}
          </ul>

          <div className="boot-start">
            {done ? (
              <button className="press" onClick={() => enter()} autoFocus>
                PRESS START
              </button>
            ) : (
              <span className="press dim">PRESS START</span>
            )}
            <p className="boot-hint">{t(UIX.press)}</p>
            <div className="boot-keys">
              <span>[ENTER] {done ? 'connect' : '...'}</span>
              <button onClick={() => enter()}>[ESC] {t(UIX.skip)}</button>
              <button aria-pressed={sound} onClick={() => setSound(!sound)}>
                <Glyph name={sound ? 'sound' : 'mute'} size={11} /> {sound ? t(UIX.soundOff) : t(UIX.soundOn)}
              </button>
            </div>
          </div>
        </div>
        <div className="boot-right">
          <AssemblingAscii text={ascii} progress={reduced ? 1 : p * 1.05} reduced={reduced} />
          <span className="boot-tag">{done ? 'Human detected' : 'Guest detected'}</span>
        </div>
      </div>
      <p className="boot-foot">© 2026 EMIACHE OS — hecho con estilo, píxeles y peces</p>
    </motion.div>
  )
}
