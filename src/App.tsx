import { lazy, Suspense, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { FishSchool } from './components/Fish'
import { Logo } from './components/Logo'
import { LangProvider } from './lib/i18n'
import { PrefsProvider } from './lib/prefs'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

const Work = lazy(() => import('./pages/Work'))
const WorkProject = lazy(() => import('./pages/WorkProject'))
const Play = lazy(() => import('./pages/Play').then((m) => ({ default: m.PlayIndex })))
const PlayProject = lazy(() => import('./pages/Play').then((m) => ({ default: m.PlayProject })))

const routes = [
  { path: '', el: <Home /> },
  { path: 'work', el: <Work /> },
  { path: 'work/:slug', el: <WorkProject /> },
  { path: 'play', el: <Play /> },
  { path: 'play/:slug', el: <PlayProject /> },
]

function Boot() {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem('emiache-booted')
    } catch {
      return false
    }
  })
  useEffect(() => {
    if (!show) return
    const id = setTimeout(() => {
      setShow(false)
      try {
        sessionStorage.setItem('emiache-booted', '1')
      } catch {
        /* storage blocked */
      }
    }, 1100)
    return () => clearTimeout(id)
  }, [show])
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="tone-brand fixed inset-0 z-[100] grid place-items-center"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.6, ease: [0.7, 0, 0.3, 1] }}
        >
          <div className="text-center">
            <Logo className="mx-auto size-20 animate-spin [animation-duration:2.4s]" />
            <p className="label mt-6">System ready<span className="blink">_</span></p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  const location = useLocation()
  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0 })
    else document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [location.pathname, location.hash])

  return (
    <PrefsProvider>
      <LangProvider>
        <Boot />
        <Header />
        <FishSchool />
        <AnimatePresence mode="wait">
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Suspense fallback={<div className="min-h-dvh" />}>
              <Routes location={location}>
                {routes.map((r) => (
                  <Route key={r.path} path={`/${r.path}`} element={r.el} />
                ))}
                {routes.map((r) => (
                  <Route key={`es-${r.path}`} path={`/es${r.path ? `/${r.path}` : ''}`} element={r.el} />
                ))}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </motion.main>
        </AnimatePresence>
        <Footer />
      </LangProvider>
    </PrefsProvider>
  )
}
