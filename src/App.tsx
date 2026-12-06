import { lazy, Suspense, useEffect } from 'react'
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom'
import { NetShell } from './net/NetShell'
import './net/net.css'
import { Footer } from './components/Footer'
import { LangProvider, useHref } from './lib/i18n'
import { PrefsProvider } from './lib/prefs'
import Home from './pages/Home'
import {Project} from './components/Gallery'
import NotFound from './pages/NotFound'

const WorkProject = lazy(() => import('./pages/WorkProject'))
const stops: Record<string, string> = {
  comuni: 'comuni',
  'nexos-fc': 'nexos-fc',
  'tres-cordilleras': 'tres-cordilleras',
  'barro-ancestral': 'barro-ancestral',
  abraxas: 'terminal',
  pelotonsync: 'pelotonsync',
}
function GalleryLink() {
  const { slug } = useParams(),
    href = useHref()
  if (slug && !stops[slug]) return <NotFound />
  return (
    <Navigate replace to={href('/') + '#' + (slug ? stops[slug] : 'gallery')} />
  )
}
export default function App() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
      else window.scrollTo(0, 0)
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])
  return (
    <PrefsProvider>
      <LangProvider>
        <NetShell />
        <main>
          <Suspense fallback={<div className="min-h-dvh" />}>
            <Routes>
              {['', '/es'].flatMap((prefix) => [
                <Route
                  key={prefix + '/home'}
                  path={prefix || '/'}
                  element={<Home />}
                />,
                <Route
                  key={prefix + '/work'}
                  path={prefix + '/work'}
                  element={<GalleryLink />}
                />,
                <Route
                  key={prefix + '/detail'}
                  path={prefix + '/work/:slug'}
                  element={<WorkProject />}
                />,
                <Route
                  key={prefix + '/play'}
                  path={prefix + '/play'}
                  element={<GalleryLink />}
                />,
                <Route
                  key={prefix + '/stop'}
                  path={prefix + '/play/:slug'}
                  element={<Project />}
                />,
              ])}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </LangProvider>
    </PrefsProvider>
  )
}
