import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLang } from '../lib/i18n'
import { useReducedMotion } from '../lib/prefs'

export function Sticker({
  file,
  name,
  loose = false,
}: {
  file: string
  name: string
  loose?: boolean
}) {
  const [falling, setFalling] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  const es = useLang() === 'es'
  useEffect(() => {
    if (!loose || reduced) return
    let timer: ReturnType<typeof setTimeout>
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer)
        if (entry.isIntersecting)
          timer = setTimeout(() => {
            setFalling(true)
            observer.disconnect()
          }, 1700)
      },
      { threshold: 0.8 },
    )
    observer.observe(ref.current!)
    return () => {
      observer.disconnect()
      clearTimeout(timer)
    }
  }, [loose, reduced])
  return (
    <button
      ref={ref}
      style={
        { '--sticker-mask': 'url("/stickers/' + file + '")' } as CSSProperties
      }
      className={'peel' + (falling ? ' falling' : '')}
      aria-label={(es ? 'Despegar ' : 'Peel ') + name}
      onClick={() => {
        if (!reduced) setFalling(true)
      }}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setFalling(false)
      }}
    >
      <img loading="lazy" src={'/stickers/' + file} alt="" />
      {falling && !reduced && (
        <span aria-hidden="true" className="paper-strips">
          {Array.from({ length: 8 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  '--strip': i,
                  '--bend': (i - 3) * 8 + 'deg',
                  backgroundPosition: 'center ' + (i / 7) * 100 + '%',
                } as CSSProperties
              }
            />
          ))}
        </span>
      )}
    </button>
  )
}
