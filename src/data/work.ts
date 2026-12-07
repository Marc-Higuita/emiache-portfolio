import type { L } from '../lib/i18n'
import { SIZES } from './sizes'

export type Discipline = 'illustration' | 'graphic' | 'branding' | '3d' | 'motion'

export const DISCIPLINES: { id: Discipline; level: string; name: L }[] = [
  { id: 'illustration', level: '01', name: { en: 'Illustration', es: 'Ilustración' } },
  { id: 'graphic', level: '02', name: { en: 'Graphic & Sports', es: 'Gráfico y deporte' } },
  { id: 'branding', level: '03', name: { en: 'Branding', es: 'Marcas' } },
  { id: '3d', level: '04', name: { en: '3D', es: '3D' } },
  { id: 'motion', level: '05', name: { en: 'Motion', es: 'Motion' } },
]

export type Img = { src: string; thumb: string; w: number; h: number }
export type Video = { poster: string; preview: string; /** full cut with sound, for the viewer */ full?: string; url?: string; ratio: number }

export type Layout = 'wall' | 'deck' | 'bento' | 'spread' | 'video'

export type WorkProject = {
  slug: string
  /** How the project is composed on the page. */
  layout: Layout
  folder?: string
  discipline: Discipline
  title: string
  client?: string
  year: string
  role: L
  tools: string[]
  summary: L
  /** Optional embed (Sketchfab, YouTube). */
  embed?: { url: string; title: string }
  video?: Video
  images: Img[]
}

const imgs = (folder: string): Img[] =>
  (SIZES[folder] ?? []).map(([slug, w, h]) => ({
    src: `/work/${folder}/${slug}.webp`,
    thumb: `/work/${folder}/${slug}-sm.webp`,
    w,
    h,
  }))

const p = (x: Omit<WorkProject, 'images'> & { images?: Img[] }): WorkProject => ({
  ...x,
  images: x.images ?? imgs(x.folder ?? x.slug),
})

export const WORK: WorkProject[] = [
  // 01 Illustration
  p({
    slug: 'nexi',
    layout: 'bento',
    discipline: 'illustration',
    title: 'Nexi',
    client: 'Nexos · EAFIT',
    year: '2024',
    role: { en: 'Character design', es: 'Diseño de personaje' },
    tools: ['Procreate', 'Illustrator', 'Photoshop'],
    summary: {
      en: 'The official mascot of Nexos, the EAFIT student newspaper. From model sheet and color tests to the final poses used across print and social.',
      es: 'La mascota oficial de Nexos, el periódico estudiantil de EAFIT. Desde el model sheet y las pruebas de color hasta las poses finales para impreso y redes.',
    },
  }),
  p({
    slug: 'nexos-illustration',
    layout: 'wall',
    discipline: 'illustration',
    title: 'Nexos editorial illustration',
    client: 'Nexos · EAFIT',
    year: '2023–2026',
    role: { en: 'Illustration & layout', es: 'Ilustración y diagramación' },
    tools: ['Procreate', 'Photoshop', 'InDesign'],
    summary: {
      en: 'Covers, posters, comics and double-page spreads for the newspaper: Retro Chimba, Colombia 1986, Manifiesto sincopado, Paro Cívico and more.',
      es: 'Portadas, pósters, cómics y páginas dobles para el periódico: Retro Chimba, Colombia 1986, Manifiesto sincopado, Paro Cívico y más.',
    },
  }),
  p({
    slug: 'characters',
    layout: 'deck',
    discipline: 'illustration',
    title: 'Characters',
    year: '2023–2025',
    role: { en: 'Character illustration', es: 'Ilustración de personajes' },
    tools: ['Procreate', 'Photoshop'],
    summary: {
      en: 'A cast of characters drawn for editorial pieces and personal play.',
      es: 'Un elenco de personajes para piezas editoriales y exploración personal.',
    },
  }),
  // 02 Graphic & Sports
  p({
    slug: 'cycling',
    layout: 'wall',
    discipline: 'graphic',
    title: "Giro d'Italia Women & cycling",
    client: 'RCS Sports & Events',
    year: '2025',
    role: { en: 'Sports visual designer (freelance)', es: 'Diseñador visual deportivo (freelance)' },
    tools: ['Photoshop', 'Illustrator'],
    summary: {
      en: "Athlete posters and race-day visuals for the Giro d'Italia Women 2025, Gran Piemonte and the Tour.",
      es: "Pósters de atletas y piezas de carrera para el Giro d'Italia Women 2025, el Gran Piemonte y el Tour.",
    },
  }),
  p({
    slug: 'nexos-design',
    layout: 'wall',
    discipline: 'graphic',
    title: 'Nexos social & campaigns',
    client: 'Nexos · EAFIT',
    year: '2023–2026',
    role: { en: 'Design lead', es: 'Líder de diseño' },
    tools: ['Photoshop', 'Illustrator', 'Figma'],
    summary: {
      en: 'The visual voice of a student newspaper: campaigns, covers, events and the 2026 board.',
      es: 'La voz visual de un periódico estudiantil: campañas, portadas, eventos y la junta 2026.',
    },
  }),
  p({
    slug: 'tarot',
    layout: 'deck',
    discipline: 'graphic',
    title: 'Zainua tarot',
    client: 'Editorial Amado',
    year: '2025',
    role: { en: 'Illustration & card design', es: 'Ilustración y diseño de cartas' },
    tools: ['Illustrator', 'Photoshop'],
    summary: { en: 'Illustrated tarot cards for the four directions.', es: 'Cartas de tarot ilustradas para las cuatro direcciones.' },
  }),
  p({
    slug: 'servid',
    layout: 'spread',
    discipline: 'graphic',
    title: 'Servid infographics',
    client: 'Editorial Amado',
    year: '2025',
    role: { en: 'Editorial design', es: 'Diseño editorial' },
    tools: ['Illustrator', 'InDesign'],
    summary: {
      en: 'Medical infographics on intellectual disability and inclusion, made clear and kind.',
      es: 'Infografías médicas sobre discapacidad intelectual e inclusión, claras y amables.',
    },
  }),
  p({
    slug: 'hapax',
    layout: 'spread',
    discipline: 'graphic',
    title: 'DJ Hapax · Siete Pulgadas',
    year: '2025',
    role: { en: 'Poster design', es: 'Diseño de póster' },
    tools: ['Photoshop'],
    summary: { en: 'Poster and story for a vinyl listening session.', es: 'Póster e historia para una sesión de vinilos.' },
  }),
  p({
    slug: 'eafit-groups',
    layout: 'spread',
    discipline: 'graphic',
    title: 'EAFIT groups',
    client: 'Omega Lab · NOVA · TVU FC',
    year: '2023–2025',
    role: { en: 'Graphic design', es: 'Diseño gráfico' },
    tools: ['Photoshop', 'Illustrator'],
    summary: { en: 'Pieces for student groups and labs at EAFIT.', es: 'Piezas para grupos estudiantiles y laboratorios de EAFIT.' },
  }),
  p({
    slug: 'trip-burger',
    layout: 'spread',
    discipline: 'graphic',
    title: 'Trip Burger',
    year: '2025',
    role: { en: 'Graphic design', es: 'Diseño gráfico' },
    tools: ['Illustrator'],
    summary: { en: 'Flash-tattoo and zodiac pieces for a burger joint.', es: 'Piezas de flash tattoo y zodiaco para una hamburguesería.' },
  }),
  // 03 Branding
  p({
    slug: 'uwh',
    layout: 'bento',
    discipline: 'branding',
    title: 'UWH Sub24 Colombia',
    client: "Colombia U24 women's underwater hockey",
    year: '2025',
    role: { en: 'Brand identity & mascot', es: 'Identidad de marca y mascota' },
    tools: ['Illustrator', 'Photoshop'],
    summary: {
      en: 'A jaguar mascot, logo and full player kit of graphics for a national team.',
      es: 'Una mascota jaguar, logo y el kit completo de piezas de jugadoras para una selección nacional.',
    },
  }),
  p({
    slug: 'lau-duque',
    layout: 'bento',
    discipline: 'branding',
    title: 'By Lau Duque',
    year: '2025',
    role: { en: 'Brand identity & social', es: 'Identidad y redes' },
    tools: ['Figma', 'Illustrator'],
    summary: {
      en: 'Identity, ordering guides and New York stickers for a personal-shopping brand.',
      es: 'Identidad, guías de encargos y stickers de New York para una marca de compras personales.',
    },
    images: [
      ...imgs('lau-duque'),
      { src: '/work/lau-duque/stickers.svg', thumb: '/work/lau-duque/stickers.svg', w: 1600, h: 1000 },
    ],
  }),
  p({
    slug: 'leo-rutas',
    layout: 'bento',
    discipline: 'branding',
    title: 'Leo Rutas',
    year: '2025',
    role: { en: 'Visual identity', es: 'Identidad visual' },
    tools: ['Illustrator'],
    summary: { en: 'Character, logo and route posts for a cycling and running club.', es: 'Personaje, logo y posts de rutas para un club de ciclismo y running.' },
  }),
  // 04 3D
  p({
    slug: 'renders',
    layout: 'wall',
    discipline: '3d',
    title: '3D renders',
    year: '2024–2025',
    role: { en: '3D modeling & look dev', es: 'Modelado 3D y look dev' },
    tools: ['Maya', 'Blender', 'ZBrush', 'Substance'],
    summary: {
      en: 'Graffiti-covered props composited into real places, a low-poly house and a school of fish.',
      es: 'Props grafiteados integrados en lugares reales, una casa low-poly y un cardumen de peces.',
    },
    embed: {
      url: 'https://sketchfab.com/models/6f5ed394dd7b471fbdc4404d46e1b354/embed?autospin=0.3&ui_theme=dark',
      title: 'Medallo Glitch · Graffi-Byte',
    },
  }),
  p({
    slug: 'masks',
    layout: 'deck',
    discipline: '3d',
    title: 'Masked heroes',
    year: '2025',
    role: { en: '3D character renders', es: 'Renders de personaje 3D' },
    tools: ['Blender'],
    summary: { en: 'Stylized 3D masks and helmets on portrait busts.', es: 'Máscaras y cascos 3D estilizados sobre bustos.' },
  }),
  // 05 Motion
  p({
    slug: 'lau-iphone',
    layout: 'video',
    discipline: 'motion',
    title: 'Your next upgrade',
    client: 'By Lau Duque',
    year: '2025',
    role: { en: 'Motion design', es: 'Motion design' },
    tools: ['After Effects', 'Premiere'],
    summary: { en: 'A 60-second spot for iPhones ordered from New York.', es: 'Un spot de 60 segundos para iPhones encargados desde New York.' },
    images: [],
    video: { poster: '/video/lau-iphone-poster.webp', preview: '/video/lau-iphone-preview.mp4', full: '/video/lau-iphone.mp4', ratio: 1080 / 1350 },
  }),
  p({
    slug: 'vive-tus-grupos',
    layout: 'video',
    discipline: 'motion',
    title: 'Vive tus grupos',
    client: 'EAFIT',
    year: '2025',
    role: { en: 'Animated poster', es: 'Póster animado' },
    tools: ['After Effects'],
    summary: { en: 'An animated poster inviting students to join campus groups.', es: 'Un póster animado que invita a unirse a los grupos de la universidad.' },
    images: [],
    video: { poster: '/video/vtg-poster.webp', preview: '/video/vtg-preview.mp4', full: '/video/vtg.mp4', ratio: 1080 / 1350 },
  }),
]

export const cover = (w: WorkProject) =>
  w.images[0] ?? (w.video ? { src: w.video.poster, thumb: w.video.poster, w: 1080, h: 1350 } : undefined)
