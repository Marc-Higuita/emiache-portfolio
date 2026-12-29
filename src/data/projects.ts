import type { L } from '../lib/i18n'
import { FILES } from '../net/copy'

/** The selected projects, in the order they are shown: digital product first, then brand, VR and print. */
export type Project = {
  id: string
  title: string
  kind: L
  body: L
  /** Where the main button goes. */
  href: string
  cta: 'behance' | 'site'
  group: 'uiux' | 'brand' | 'play'
  /** Case page inside this site, when there is one. */
  play?: string
  alt: L
}

/** Frames per project: /covers/<id>-1..3.webp, the first one is the cover. */
export const FRAMES = [1, 2, 3]

export const GROUPS: { id: Project['group'] | 'all'; label: L }[] = [
  { id: 'all', label: { en: 'All', es: 'Todos' } },
  { id: 'uiux', label: { en: 'UI/UX', es: 'UI/UX' } },
  { id: 'brand', label: { en: 'Brand', es: 'Marca' } },
  { id: 'play', label: { en: 'VR and games', es: 'VR y juegos' } },
]

const short = (slug: string) => FILES.find((f) => f.slug === slug)!.short

export const PROJECTS: Project[] = [
  {
    id: 'sergio',
    group: 'uiux',
    title: 'Sergio Higuita',
    kind: { en: 'UI/UX · Web portfolio', es: 'UI/UX · Portafolio web' },
    body: {
      en: 'The official website of the professional cyclist: his career, his results, the race calendar and his life off the bike, in one place.',
      es: 'El sitio oficial del ciclista profesional: su carrera, su palmarés, el calendario de competencias y su vida fuera de la bici, en un solo lugar.',
    },
    href: 'https://sergiohiguita.vercel.app/',
    cta: 'site',
    alt: { en: 'Home page of the Sergio Higuita website', es: 'Página de inicio del sitio de Sergio Higuita' },
  },
  {
    id: 'pelotonsync',
    group: 'uiux',
    title: 'PelotonSync',
    kind: { en: 'UI/UX · App prototype', es: 'UI/UX · Prototipo de app' },
    body: short('pelotonsync'),
    href: 'https://pelotonsync.vercel.app/',
    cta: 'site',
    play: 'pelotonsync',
    alt: { en: 'Three PelotonSync app screens', es: 'Tres pantallas de la app PelotonSync' },
  },
  {
    id: 'abraxas',
    group: 'uiux',
    title: 'Museo Abraxas',
    kind: { en: 'UI/UX · Digital museum', es: 'UI/UX · Museo digital' },
    body: short('abraxas'),
    href: 'https://abraxas-cop.vercel.app/salas/sala-4',
    cta: 'site',
    play: 'abraxas',
    alt: { en: 'Room 4 of the Abraxas digital museum', es: 'Sala 4 del museo digital Abraxas' },
  },
  {
    id: 'hapax',
    group: 'brand',
    title: '2HAPAX',
    kind: { en: 'Visual universe', es: 'Universo visual' },
    body: {
      en: 'The visual universe of a DJ, applied to the poster and story for Siete Pulgadas, a vinyl set at a listening bar.',
      es: 'El universo visual de un proyecto de DJ, aplicado al póster y la historia de Siete Pulgadas, un set en vinilo en un listening bar.',
    },
    href: 'https://www.behance.net/gallery/260606281/2HAPAX-Universo-visual',
    cta: 'behance',
    alt: { en: '2HAPAX poster and story in red and black', es: 'Póster e historia de 2HAPAX en rojo y negro' },
  },
  {
    id: 'barro',
    group: 'play',
    title: 'Barro Ancestral',
    kind: { en: 'Virtual reality · 3D', es: 'Realidad virtual · 3D' },
    body: short('barro-ancestral'),
    href: 'https://www.behance.net/gallery/260144311/Barro-Ancestral-I-ALFAR',
    cta: 'behance',
    play: 'barro-ancestral',
    alt: { en: 'Drawings of Tairona clay objects held in hands', es: 'Dibujos de objetos de barro tairona sostenidos en las manos' },
  },
  {
    id: 'lauduque',
    group: 'brand',
    title: 'LauDuque',
    kind: { en: 'Brand identity', es: 'Identidad de marca' },
    body: {
      en: 'Identity for a personal shopping brand, with the guides and social pieces that explain how to order, step by step.',
      es: 'Identidad para una marca de compras por encargo, con las guías y piezas de redes que explican paso a paso cómo hacer un pedido.',
    },
    href: 'https://www.behance.net/gallery/260523979/LauDuque-Identidad-de-marca',
    cta: 'behance',
    alt: { en: 'LauDuque social pieces in burgundy and white', es: 'Piezas de redes de LauDuque en vinotinto y blanco' },
  },
  {
    id: 'nova',
    group: 'brand',
    title: 'NOVA',
    kind: { en: 'Brand and campaigns', es: 'Marca y campañas' },
    body: {
      en: 'Brand and social campaigns for NOVA, a student group at EAFIT University.',
      es: 'Marca y campañas en redes para NOVA, un grupo estudiantil de la Universidad EAFIT.',
    },
    href: 'https://www.behance.net/gallery/260559883/NOVA-Marca-y-campanas',
    cta: 'behance',
    alt: { en: 'NOVA campaign poster about coworking spaces', es: 'Póster de campaña de NOVA sobre coworkings' },
  },
  {
    id: 'comuni',
    group: 'play',
    title: 'Comuni',
    kind: { en: 'Card game', es: 'Juego de cartas' },
    body: short('comuni'),
    href: 'https://www.behance.net/gallery/260186815/Comuni-Juego-de-cartas',
    cta: 'behance',
    play: 'comuni',
    alt: { en: 'Four Comuni cards', es: 'Cuatro cartas de Comuni' },
  },
]
