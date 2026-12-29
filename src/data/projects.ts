import type { L } from '../lib/i18n'

/**
 * Covers (public/covers/<id>.webp, 16:9), texts and colours come from the user's project sheet.
 * The name is drawn inside each cover: never crop it or write over it.
 * The selected projects, in the order they are shown: digital product first, then brand, VR and print.
 */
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
  /** Colour the row takes while the mouse is on it, from the project's own palette, and the ink that reads on it. */
  tone: [bg: string, ink: string]
}

export const GROUPS: { id: Project['group'] | 'all'; label: L }[] = [
  { id: 'all', label: { en: 'All', es: 'Todos' } },
  { id: 'uiux', label: { en: 'UI/UX', es: 'UI/UX' } },
  { id: 'brand', label: { en: 'Brand', es: 'Marca' } },
  { id: 'play', label: { en: 'VR and games', es: 'VR y juegos' } },
]

export const PROJECTS: Project[] = [
  {
    id: 'sergio',
    group: 'uiux',
    title: 'Sergio Higuita',
    kind: { en: 'Official portfolio', es: 'Portafolio oficial' },
    body: {
      en: 'Web portfolio of the Colombian cyclist Sergio Higuita: an interactive experience with his career, his results and his calendar.',
      es: 'Portafolio web del ciclista colombiano Sergio Higuita: una experiencia interactiva con su trayectoria, su palmarés y su calendario.',
    },
    href: 'https://sergiohiguita.vercel.app/',
    cta: 'site',
    alt: {
      en: 'Sergio Higuita celebrates a win with his arms up, in blue tones, with the word Higuita in coral letters',
      es: 'Sergio Higuita celebra una victoria con los brazos en alto, en tonos azules, con la palabra Higuita en letras coral',
    },
    tone: ['#136CFC', '#ffffff'],
  },
  {
    id: 'pelotonsync',
    group: 'uiux',
    title: 'PelotonSync',
    kind: { en: 'App prototype', es: 'Prototipo de app' },
    body: {
      en: 'App prototype that brings the training, nutrition and schedule of a cyclist and their support team into one place.',
      es: 'Prototipo de app que reúne en un solo lugar el entrenamiento, la nutrición y la agenda de un ciclista y su equipo técnico.',
    },
    href: 'https://pelotonsync.vercel.app/',
    cta: 'site',
    play: 'pelotonsync',
    alt: {
      en: 'A cycling team celebrates lifting its leader, in lime green tones, with the name PelotonSync in light violet letters',
      es: 'Equipo de ciclismo celebra alzando a su líder, en tonos verde lima, con el nombre PelotonSync en letras violeta claro',
    },
    tone: ['#CCFF00', '#090B08'],
  },
  {
    id: 'abraxas',
    group: 'uiux',
    title: 'Museo Abraxas',
    kind: { en: 'Room 04', es: 'Sala 04' },
    body: {
      en: 'The room of Abraxas Aguilar exists again, on the internet. An archive of photos, documents and books becomes a digital journey.',
      es: 'La habitación de Abraxas Aguilar vuelve a existir en internet. Su archivo de fotos, documentos y libros se convierte en un recorrido digital.',
    },
    href: 'https://abraxas-cop.vercel.app/salas/sala-4',
    cta: 'site',
    play: 'abraxas',
    alt: {
      en: 'Portrait of Abraxas Aguilar holding two books, in orange tones, with the name Abraxas in light blue letters',
      es: 'Retrato de Abraxas Aguilar con dos libros en las manos, en tonos naranja, con el nombre Abraxas en letras azul claro',
    },
    tone: ['#F2B90F', '#121110'],
  },
  {
    id: 'hapax',
    group: 'brand',
    title: '2HAPAX',
    kind: { en: 'Visual universe', es: 'Universo visual' },
    body: {
      en: '2HAPAX is a duo that mixes music, design and animation. The project takes their universe to an experience of nine circles inspired by Dante’s Inferno.',
      es: '2HAPAX es un dúo que mezcla música, diseño y animación. El proyecto lleva su universo a una experiencia de nueve círculos inspirados en el Infierno de Dante.',
    },
    href: 'https://www.behance.net/gallery/260606281/2HAPAX-Universo-visual',
    cta: 'behance',
    alt: {
      en: 'A DJ’s hand on a vinyl record in red tones, with the name 2HAPAX in pale blue letters',
      es: 'Mano de DJ sobre un vinilo en tonos rojos con el nombre 2HAPAX en letras celestes',
    },
    tone: ['#E5231B', '#0A0A0A'],
  },
  {
    id: 'barro',
    group: 'play',
    title: 'Barro Ancestral',
    kind: { en: 'ALFAR, virtual reality', es: 'ALFAR, realidad virtual' },
    body: {
      en: 'Virtual reality experience about Tairona culture, shown at ALFAR, Arqueologías del barro, in the Centro de Artes EAFIT.',
      es: 'Experiencia de realidad virtual sobre la cultura tairona, presentada en ALFAR, Arqueologías del barro, en el Centro de Artes EAFIT.',
    },
    href: 'https://www.behance.net/gallery/260144311/Barro-Ancestral-I-ALFAR',
    cta: 'behance',
    play: 'barro-ancestral',
    alt: {
      en: 'Tairona figure with a jaguar head on an orange background, with the name Barro Ancestral in lime green',
      es: 'Figura tairona con cabeza de jaguar sobre fondo naranja y el nombre Barro Ancestral en verde lima',
    },
    tone: ['#D6F089', '#14100E'],
  },
  {
    id: 'lauduque',
    group: 'brand',
    title: 'LauDuque',
    kind: { en: 'Brand identity', es: 'Identidad de marca' },
    body: {
      en: 'LauDuque shops to order in the United States and Europe and brings it to Colombia. The project covers logo, colour, type, patterns, packaging, social media, merch and campaign.',
      es: 'LauDuque compra por encargo en Estados Unidos y Europa y lo trae hasta Colombia. El proyecto reúne logo, color, tipografía, estampados, empaque, redes, merch y campaña.',
    },
    href: 'https://www.behance.net/gallery/260523979/LauDuque-Identidad-de-marca',
    cta: 'behance',
    alt: {
      en: 'Horse wearing sunglasses in pink and wine tones with the LauDuque logo',
      es: 'Caballo con gafas de sol en tonos rosa y vino con el logo de LauDuque',
    },
    tone: ['#D9B3C4', '#4A1C22'],
  },
  {
    id: 'nova',
    group: 'brand',
    title: 'NOVA',
    kind: { en: 'Brand and campaigns', es: 'Marca y campañas' },
    body: {
      en: 'Brand, campaigns and events for NOVA, the technology and innovation student group at EAFIT University, from 2023 to 2025.',
      es: 'Marca, campañas y eventos para NOVA, el grupo estudiantil de tecnología e innovación de la Universidad EAFIT, entre 2023 y 2025.',
    },
    href: 'https://www.behance.net/gallery/260559883/NOVA-Marca-y-campanas',
    cta: 'behance',
    alt: {
      en: 'Geometric raccoon in violet and orange with the NOVA logo in lime green',
      es: 'Mapache geométrico en violeta y naranja con el logo de NOVA en verde lima',
    },
    tone: ['#542CB3', '#ffffff'],
  },
  {
    id: 'comuni',
    group: 'play',
    title: 'Comuni',
    kind: { en: 'Card game', es: 'Juego de cartas' },
    body: {
      en: 'A card game for the Technical Program in Social Communication at the Institución Educativa y Cultural Jesús Amigo, in Medellín.',
      es: 'Un juego de cartas para la Media Técnica en Comunicación Social de la Institución Educativa y Cultural Jesús Amigo, en Medellín.',
    },
    href: 'https://www.behance.net/gallery/260186815/Comuni-Juego-de-cartas',
    cta: 'behance',
    play: 'comuni',
    alt: {
      en: 'Comuni characters in violet and yellow with the name of the game in blue letters',
      es: 'Personajes de Comuni en violeta y amarillo con el nombre del juego en letras azules',
    },
    tone: ['#FF8AD4', '#2E0F66'],
  },
]
