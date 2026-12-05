import { motion } from 'framer-motion'

export function PageHead({ kicker, title, children }: { kicker?: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-10 max-w-5xl">
      {kicker && <p className="label text-accent">{kicker}</p>}
      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 22 }}
        className="mt-2 text-5xl leading-[0.9] font-semibold tracking-tighter text-balance md:text-8xl"
      >
        {title}
      </motion.h1>
      {children}
    </header>
  )
}

export function Meta({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 md:grid-cols-4">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className="label text-muted">{k}</dt>
          <dd className="mt-1">{v}</dd>
        </div>
      ))}
    </dl>
  )
}
