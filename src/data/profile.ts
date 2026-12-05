import type { L } from '../lib/i18n'

export const FULL_NAME = 'Marco Emilio Higuita'

/** The creative profile, shown in the hero and the side menu. */
export const ROLES: L[] = [
  { en: 'Illustrator', es: 'Ilustrador' },
  { en: '3D Artist', es: 'Artista 3D' },
  { en: 'Interaction Designer', es: 'Diseñador de interacción' },
  { en: 'Motion Graphics', es: 'Motion graphics' },
  { en: 'Art Direction', es: 'Dirección de arte' },
  { en: 'Graphic Designer', es: 'Diseñador gráfico' },
  { en: 'VR & Immersive', es: 'VR e inmersivo' },
  { en: 'Creative Coding', es: 'Programación creativa' },
]

/** Inline pictures that sit inside the bio text, like words. */
export const INLINE: Record<string, { src: string; alt: string }> = {
  me: { src: '/work/about/marco-portrait-sm.webp', alt: 'Self-portrait' },
  nexi: { src: '/work/nexi/leaning-sm.webp', alt: 'Nexi, the Nexos mascot' },
  render: { src: '/work/renders/barrel-1-sm.webp', alt: 'Graffiti barrel render' },
  giro: { src: '/work/cycling/azzurra-sm.webp', alt: "Giro d'Italia Women poster" },
  jaguar: { src: '/work/uwh/cami-sm.webp', alt: 'UWH Colombia player card' },
  mask: { src: '/work/masks/mask-1-sm.webp', alt: '3D mask render' },
  hero: { src: '/work/characters/ice-hero-sm.webp', alt: 'Character illustration' },
  al: { src: '/comuni/guides/al.webp', alt: 'Al, the journalist' },
  sam: { src: '/comuni/guides/sam.webp', alt: 'Sam, the columnist' },
  max: { src: '/comuni/guides/max.webp', alt: 'Max, the photographer' },
  leo: { src: '/comuni/guides/leo.webp', alt: 'Leo, the guide fish' },
  card: { src: '/comuni/cards/actuar-01.webp', alt: 'Comuni card' },
}

/**
 * Bio chapters. `[[key]]` drops an inline picture from INLINE into the sentence.
 * Read word by word as you scroll.
 */
export const CHAPTERS: { n: string; kicker: L; text: L }[] = [
  {
    n: '01',
    kicker: { en: 'Player profile', es: 'Perfil del jugador' },
    text: {
      en: "Hi, I'm Marco [[me]] — Emiache for short. I'm an interactive designer and digital artist from Medellín, and I like turning ideas into things you can see, explore and feel.",
      es: 'Hola, soy Marco [[me]], Emiache para los amigos. Soy diseñador interactivo y artista digital de Medellín, y me gusta convertir ideas en cosas que se pueden ver, explorar y sentir.',
    },
  },
  {
    n: '02',
    kicker: { en: 'What I make', es: 'Lo que hago' },
    text: {
      en: 'I draw characters [[hero]] and give them a body in 3D [[mask]]. I make posters for the Giro d’Italia Women [[giro]], brands for national teams [[jaguar]] and a mascot [[nexi]] that a whole university now knows by name.',
      es: 'Dibujo personajes [[hero]] y les doy cuerpo en 3D [[mask]]. Hago pósters para el Giro d’Italia Women [[giro]], marcas para selecciones nacionales [[jaguar]] y una mascota [[nexi]] que hoy toda una universidad conoce por su nombre.',
    },
  },
  {
    n: '03',
    kicker: { en: 'How I work', es: 'Cómo trabajo' },
    text: {
      en: 'I work where art meets code [[render]]. Every project starts as a story, then becomes a game, an object or a space you can step into. I learn tools I don’t know yet, and I do my best work in mixed teams.',
      es: 'Trabajo donde el arte se cruza con el código [[render]]. Cada proyecto empieza como una historia y termina siendo un juego, un objeto o un espacio en el que se puede entrar. Aprendo herramientas que todavía no conozco y doy lo mejor en equipos mixtos.',
    },
  },
  {
    n: '04',
    kicker: { en: 'Right now', es: 'Ahora mismo' },
    text: {
      en: 'I lead design at Nexos, the EAFIT student newspaper, I build a VR journey through Tairona clay culture, and I design for athletes and teams on the side. Next level: yours.',
      es: 'Lidero el diseño en Nexos, el periódico estudiantil de EAFIT, construyo un viaje en VR por la cultura Tairona del barro y diseño para atletas y equipos. Siguiente nivel: el tuyo.',
    },
  },
]

export const EXPERIENCE: { when: string; what: string; role: L }[] = [
  { when: '2023 →', what: 'Nexos · EAFIT', role: { en: 'Design Lead', es: 'Líder de diseño' } },
  { when: '2026', what: 'Barro Ancestral · Medialab × Ossinissa', role: { en: 'Experience designer (VR)', es: 'Diseñador de experiencia (VR)' } },
  { when: '2025', what: 'RCS Sports & Events', role: { en: 'Sports visual designer', es: 'Diseñador visual deportivo' } },
  { when: '2025 →', what: 'Freelance · Art & Sport', role: { en: 'Identities for athletes and teams', es: 'Identidades para atletas y equipos' } },
  { when: '2025', what: 'Hackathon EAFIT', role: { en: 'UI/UX juror', es: 'Jurado UI/UX' } },
  { when: '2022–24', what: 'NOVA · EAFIT', role: { en: 'Co-director & marketing', es: 'Codirector y mercadeo' } },
  { when: '2021–22', what: 'Gobernación de Antioquia', role: { en: 'Multimedia producer', es: 'Productor multimedia' } },
]

export const TOOLKIT = [
  'Photoshop', 'Illustrator', 'After Effects', 'Premiere', 'Figma', 'Blender', 'Maya', 'ZBrush',
  'Substance', 'Unity', 'TouchDesigner', 'p5.js', 'Three.js', 'React', 'Procreate',
]
