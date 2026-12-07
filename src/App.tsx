import { Suspense, useEffect } from 'react'
import {
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { NetShell } from './net/NetShell'
import { PageLoader } from './net/PageLoader'
import './net/net.css'
import { LangProvider, useHref } from './lib/i18n'
import { PrefsProvider } from './lib/prefs'
import Home from './pages/Home'
import { FileFrame } from './net/FileFrame'
import NotFound from './pages/NotFound'

function GalleryLink({ to }: { to: string }) {
  const href = useHref()
  return <Navigate replace to={href('/') + '#' + to} />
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
        <PageLoader />
        <main>
          <Suspense fallback={<div className="min-h-dvh grid place-items-center font-mono text-sm opacity-60">LOADING...</div>}>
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
                  element={<GalleryLink to="world" />}
                />,
                <Route
                  key={prefix + '/detail'}
                  path={prefix + '/work/:slug'}
                  element={<GalleryLink to="world" />}
                />,
                <Route
                  key={prefix + '/play'}
                  path={prefix + '/play'}
                  element={<GalleryLink to="files" />}
                />,
                // retired experiences: the old bottle page and the old wardrobe page
                <Route key={prefix + '/tc'} path={prefix + '/play/tres-cordilleras'} element={<GalleryLink to="stickers" />} />,
                <Route key={prefix + '/nx'} path={prefix + '/play/nexos-fc'} element={<GalleryLink to="wardrobe" />} />,
                <Route
                  key={prefix + '/stop'}
                  path={prefix + '/play/:slug'}
                  element={<FileFrame />}
                />,
              ])}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
      </LangProvider>
    </PrefsProvider>
  )
}
