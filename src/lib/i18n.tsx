import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { Link, useLocation, type LinkProps } from 'react-router-dom'

export type Lang = 'en' | 'es'
export type L = { en: string; es: string }

const LangContext = createContext<Lang>('en')

export function LangProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const lang: Lang = pathname === '/es' || pathname.startsWith('/es/') ? 'es' : 'en'
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)

/** Translate a bilingual string. */
export function useT() {
  const lang = useLang()
  return (s: L | string) => (typeof s === 'string' ? s : s[lang])
}

/** Prefix an app path with the current language. */
export function useHref() {
  const lang = useLang()
  return (path: string) => (lang === 'es' ? `/es${path === '/' ? '' : path}` : path)
}

/** Same page in the other language. */
export function useSwitchLangPath() {
  const { pathname, search, hash } = useLocation()
  const lang = useLang()
  if (lang === 'es') return (pathname.replace(/^\/es/, '') || '/') + search + hash
  return `/es${pathname === '/' ? '' : pathname}${search}${hash}`
}

export function LLink({ to, ...rest }: LinkProps & { to: string }) {
  const href = useHref()
  return <Link to={href(to)} {...rest} />
}

export const UI = {
  work: { en: 'Work', es: 'Trabajo' },
  play: { en: 'Play', es: 'Jugar' },
  about: { en: 'About', es: 'Sobre mí' },
  contact: { en: 'Contact', es: 'Contacto' },
  pressStart: { en: 'Press start', es: 'Presiona start' },
  based: { en: 'Based in Medellín, CO', es: 'Desde Medellín, CO' },
  lead: { en: 'Design Lead at Nexos (EAFIT)', es: 'Líder de diseño en Nexos (EAFIT)' },
  role: { en: 'Interactive Designer', es: 'Diseñador Interactivo' },
  heroLine: {
    en: 'Interactive designer and digital artist from Medellín, turning ideas into things you can see, explore and feel.',
    es: 'Diseñador interactivo y artista digital de Medellín. Convierto ideas en cosas que se pueden ver, explorar y sentir.',
  },
  newCharacter: { en: 'New character unlocked', es: 'Nuevo personaje desbloqueado' },
  aboutShort: {
    en: "I work where art meets code. Illustration, 3D, motion, interfaces and VR are my tools for telling stories people can step into. I've led design for a student newspaper, made posters for the Giro d'Italia Women, branded a national underwater-hockey team and built a VR journey through Tairona culture.",
    es: 'Trabajo donde el arte se cruza con el código. La ilustración, el 3D, el motion, las interfaces y la realidad virtual son mis herramientas para contar historias en las que la gente pueda entrar. He liderado el diseño de un periódico estudiantil, hecho pósters para el Giro d’Italia Women, creado la marca de una selección nacional de hockey subacuático y construido un viaje en VR por la cultura Tairona.',
  },
  dragTags: { en: 'Drag the tags around', es: 'Arrastra las etiquetas' },
  selectLevel: { en: 'Select level', es: 'Elige un nivel' },
  bonusStages: { en: 'Bonus stages · interactive', es: 'Niveles extra · interactivos' },
  bonusIntro: {
    en: 'Projects you can touch: roll the die, spin the bottle, flip the kit.',
    es: 'Proyectos que se pueden tocar: lanza el dado, gira la botella, voltea la camiseta.',
  },
  allWork: { en: 'All work', es: 'Todo el trabajo' },
  all: { en: 'All', es: 'Todo' },
  pieces: { en: 'pieces', es: 'piezas' },
  role_: { en: 'Role', es: 'Rol' },
  year: { en: 'Year', es: 'Año' },
  tools: { en: 'Tools', es: 'Herramientas' },
  client: { en: 'Client', es: 'Cliente' },
  next: { en: 'Next', es: 'Siguiente' },
  back: { en: 'Back', es: 'Volver' },
  close: { en: 'Close', es: 'Cerrar' },
  open: { en: 'Open', es: 'Abrir' },
  visitSite: { en: 'Visit live site', es: 'Ver sitio en vivo' },
  watchVideo: { en: 'Watch full video', es: 'Ver video completo' },
  videoSoon: { en: 'Full video coming soon', es: 'Video completo pronto' },
  sayHi: { en: "Let's make something you can play with.", es: 'Hagamos algo con lo que se pueda jugar.' },
  sound: { en: 'Sound', es: 'Sonido' },
  theme: { en: 'Theme', es: 'Tema' },
  loading: { en: 'Loading', es: 'Cargando' },
  dragToRotate: { en: 'Drag to rotate', es: 'Arrastra para girar' },
  notFound: { en: 'Level not found', es: 'Nivel no encontrado' },
  continue: { en: 'Continue', es: 'Continuar' },
  workIntro: { en: 'Five levels of work. Scroll, drag, open.', es: 'Cinco niveles de trabajo. Baja, arrastra, abre.' },
  saveFile: { en: 'Save file · experience', es: 'Partida guardada · experiencia' },
  scrollToRead: { en: 'Keep scrolling to read', es: 'Sigue bajando para leer' },
} satisfies Record<string, L>
