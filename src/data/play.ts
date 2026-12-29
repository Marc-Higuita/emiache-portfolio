import type { L } from '../lib/i18n'

export type PlayProject = {
  slug: string
  title: string
  kind: L
  year: string
  role: L
  tools: string[]
  tagline: L
  cover: string
  /** Theme-independent brand color used on the card. */
  tint: string
}

export const PLAY: PlayProject[] = [
  {
    slug: 'comuni',
    title: 'Comuni',
    kind: { en: 'Inclusive learning game', es: 'Juego de aprendizaje inclusivo' },
    year: '2024',
    role: { en: 'Game & character design', es: 'Diseño de juego y personajes' },
    tools: ['Illustrator', 'Photoshop', 'Maya'],
    tagline: { en: 'Roll the die, draw a card, do what it says.', es: 'Lanza el dado, saca una carta y haz lo que dice.' },
    cover: '/comuni/cards/actuar-01.webp',
    tint: '#5b2a86',
  },
  {
    slug: 'tres-cordilleras',
    title: '3 Cordilleras',
    kind: { en: '3D product', es: 'Producto 3D' },
    year: '2025',
    role: { en: '3D modeling & label', es: 'Modelado 3D y etiqueta' },
    tools: ['Maya', 'Photoshop', 'Three.js'],
    tagline: { en: 'A craft-beer bottle you can spin.', es: 'Una botella de cerveza artesanal que puedes girar.' },
    cover: '/models/beer-uv.webp',
    tint: '#c2410c',
  },
  {
    slug: 'nexos-fc',
    title: 'Nexos FC 1987',
    kind: { en: 'Kit design · 3D rack', es: 'Diseño de uniformes · percha 3D' },
    year: '2025',
    role: { en: 'Apparel design', es: 'Diseño de indumentaria' },
    tools: ['Illustrator', 'Three.js'],
    tagline: { en: 'Flip the kits on the rack.', es: 'Voltea las camisetas en la percha.' },
    cover: '/ropa/kits/gk-purple-front.webp',
    tint: '#8b5cf6',
  },
  {
    slug: 'barro-ancestral',
    title: 'Barro Ancestral',
    kind: { en: 'VR experience', es: 'Experiencia VR' },
    year: '2026',
    role: { en: 'Experience designer', es: 'Diseñador de experiencia' },
    tools: ['Unity', 'Blender', 'Meta Quest'],
    tagline: { en: 'A VR journey through Tairona clay.', es: 'Un viaje en VR por el barro Tairona.' },
    cover: '/barro/icon-1.svg',
    tint: '#9a5b34',
  },
  {
    slug: 'abraxas',
    title: 'Museo Abraxas',
    kind: { en: 'Web museum · Room 4', es: 'Museo web · Sala 4' },
    year: '2025',
    role: { en: 'Room 04 · design & development', es: 'Sala 04 · diseño y desarrollo' },
    tools: ['Next.js', 'React', 'Vercel'],
    tagline: { en: "Recovering Abraxas Aguilar's work, room by room.", es: 'Recuperando la obra de Abraxas Aguilar, sala por sala.' },
    cover: '',
    tint: '#111114',
  },
  {
    slug: 'pelotonsync',
    title: 'PelotonSync',
    kind: { en: 'UX/UI · cycling platform', es: 'UX/UI · plataforma de ciclismo' },
    year: '2025',
    role: { en: 'UX/UI, brand & development', es: 'UX/UI, marca y desarrollo' },
    tools: ['Figma', 'React', 'Vercel'],
    tagline: { en: 'Your team, on your wheel.', es: 'Tu equipo, a rueda contigo.' },
    cover: '',
    tint: '#0f766e',
  },
]

export const SOCIALS = [
  { name: 'Instagram', url: '' },
  { name: 'Behance', url: 'https://www.behance.net/emiliopez' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/marco-emilio-higuita/' },
  { name: 'Sketchfab', url: 'https://sketchfab.com/3d-models/medallo-glitch-i-graffi-byte-6f5ed394dd7b471fbdc4404d46e1b354' },
]

/** WhatsApp: the number is assembled only on click, never rendered as text or as a plain href. */
const WA = ['57', '322', '537', '6368']
export const openWhatsApp = () => window.open(`https://wa.me/${WA.join('')}`, '_blank', 'noopener')

/** Phone is intentionally not published as text. */
export const CONTACT_EMAIL = 'mhiguitag1@eafit.edu.co'
