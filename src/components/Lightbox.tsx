import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Img } from '../data/work'
import { UI, useT } from '../lib/i18n'

export function Lightbox({ images, index, onChange, title }: { images: Img[]; index: number | null; onChange: (i: number | null) => void; title: string }) {
  const t = useT()
  useEffect(() => {
    if (index === null) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onChange(null)
      if (e.key === 'ArrowRight') onChange((index + 1) % images.length)
      if (e.key === 'ArrowLeft') onChange((index - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = ''
    }
  }, [index, images.length, onChange])

  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div
          role="dialog"
          aria-modal
          aria-label={title}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onChange(null)}
        >
          <motion.img
            key={index}
            src={images[index].src}
            alt={`${title} ${index + 1}`}
            className="max-h-full max-w-full object-contain"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          />
          <button className="label absolute top-4 right-4 rounded-full bg-white px-3 py-1.5 text-black" onClick={() => onChange(null)}>
            {t(UI.close)} ✕
          </button>
          {images.length > 1 && (
            <>
              <button
                aria-label="Previous"
                className="absolute left-3 grid size-11 place-items-center rounded-full bg-white/15 text-2xl text-white hover:bg-white/30"
                onClick={(e) => {
                  e.stopPropagation()
                  onChange((index - 1 + images.length) % images.length)
                }}
              >
                ‹
              </button>
              <button
                aria-label="Next"
                className="absolute right-3 grid size-11 place-items-center rounded-full bg-white/15 text-2xl text-white hover:bg-white/30"
                onClick={(e) => {
                  e.stopPropagation()
                  onChange((index + 1) % images.length)
                }}
              >
                ›
              </button>
              <span className="label absolute bottom-4 text-white/70">
                {index + 1} / {images.length}
              </span>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
