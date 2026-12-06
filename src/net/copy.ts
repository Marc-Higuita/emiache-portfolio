/**
 * Public copy, taken verbatim from "EMIACHE — Guía maestra de copy y narrativa"
 * (/mnt/project-files/briefs/guia-maestra-copy.txt). Spanish descriptions are the
 * source of truth and stay in Spanish in both languages; English lines are part
 * of the identity. Only interface labels switch with the language toggle (`ui`).
 */
import type { L } from '../lib/i18n'

export const BIO =
  '¡Hey! Soy Marco Emilio Higuita, también conocido en internet como EMIACHE. 5 ft de altura, 10 ft de creatividad. Soy diseñador interactivo, artista digital y un curioso por naturaleza que disfruta mezclando arte, diseño y tecnología. Mi trabajo va desde la creación de identidades visuales, ilustraciones y piezas gráficas hasta la dirección de arte, la animación, la programación creativa y el desarrollo de experiencias interactivas e inmersivas. Incluso puedo ser estilista de vez en cuando, porque la moda también es una de mis grandes pasiones. Me gusta experimentar, descubrir nuevas formas de crear y hacer cosas que no solo se vean bien, sino que también provoquen algo. Mi creatividad tiene muchos formatos y, por suerte, ninguno es definitivo.'

/** profile.exe — the user's own short internet bio (round 2), not the long BIO. */
export const PROFILE = {
  name: 'Marco Higuita',
  handle: '@emiache',
  status: 'Online & creating',
  place: 'Colombia, Earth.',
  rows: [
    ['Bio', '5 ft of human. 10 ft of creativity. Too many tabs open.'],
    ['Occupation', 'Making cool stuff.'],
    ['Relationship status', 'In love with design.'],
    ['Current mood', 'Creatively unstable.'],
    ['Interests', 'Art, fashion, tech & internet culture.'],
    ['Operating system', 'Human 1.0 — still in beta.'],
    ['Creative storage', '99% full of ideas.'],
    ['Special ability', 'Turning random ideas into real things.'],
    ['Current obsession', 'Making my own internet.'],
    ['Availability', 'Open to cool projects.'],
    ['System status', 'Functioning creatively.'],
  ] as [string, string][],
  /** the status chip cycles through these, like the profile is updating itself */
  live: ['Online & creating', 'Currently creating...', 'Mentally rendering...', 'Installing...'],
}

export const WELCOME = {
  title: 'YOU’VE GOT INTERNET!',
  body: 'Bienvenido a EMIACHE, mi pequeña e innecesariamente elaborada esquina de internet. Un espacio donde conviven mis proyectos, mis experimentos, mis obsesiones visuales y todas esas cosas que hago cuando mi cerebro decide no quedarse quieto. No necesitas crear una cuenta, recordar una contraseña ni aceptar una solicitud de amistad. Solo necesitas un poco de curiosidad.',
  a: 'Feel free to click around.',
  b: 'You’re connected. Have fun.',
}

export const BOOT_LINES = [
  'Connecting to Marco’s brain...',
  'Initializing EMIACHE Network',
  'Loading creative files...',
  'Human detected',
  'Connection established.',
]

export const TOOLBOX = {
  title: 'MUCHAS HERRAMIENTAS. CERO GANAS DE HACER SIEMPRE LO MISMO.',
  kicker: '8+ YEARS OF CLICKING THINGS.',
  body: 'Llevo más de ocho años explorando el universo Adobe y descubriendo que siempre hay otra manera de hacer las cosas. Entre Photoshop, Illustrator, After Effects y el resto de la suite, he construido una caja de herramientas que se sigue expandiendo con Maya, Blender, Unity, TouchDesigner, programación frontend y programación visual. También me interesa todo lo que sucede fuera del software: la moda, las tendencias, la cultura de internet y las nuevas formas de expresión visual. Las herramientas se actualizan. Mi curiosidad también.',
  installing: 'Currently installing new skills...',
  expandable: 'Inventory expandable. Learning never stops.',
  families: [
    { id: 'visual', n: '01', name: 'VISUAL', text: 'Adobe Creative Cloud: Photoshop, Illustrator, composición, ilustración, branding y dirección de arte.', tools: ['photoshop', 'illustrator'] },
    { id: 'motion', n: '02', name: 'MOTION', text: 'After Effects, Premiere Pro, animación y narrativa audiovisual.', tools: ['after-effects', 'premiere'] },
    { id: 'world', n: '03', name: 'WORLD BUILDING', text: 'Maya, Blender, Unity, modelado 3D y VR.', tools: ['maya', 'blender', 'unity'] },
    { id: 'interaction', n: '04', name: 'INTERACTION', text: 'TouchDesigner, programación visual, HTML, CSS, JavaScript, frontend, Figma y prototipado UI/UX.', tools: ['touchdesigner', 'code', 'figma'] },
    { id: 'culture', n: '05', name: 'CULTURE', text: 'Moda, styling, tendencias, referencias visuales y experimentación.', tools: [] },
  ],
  toolNames: {
    photoshop: 'Photoshop', illustrator: 'Illustrator', 'after-effects': 'After Effects', premiere: 'Premiere Pro', maya: 'Maya', blender: 'Blender', unity: 'Unity', touchdesigner: 'TouchDesigner', code: 'Frontend · Visual coding', figma: 'Figma',
  } as Record<string, string>,
}

export type FileCopy = {
  slug: string
  file: string
  name: string
  type: string
  hook: string
  short: string
  title: string
  story: string
  actions: string[]
  micro: string[]
  link?: { label: string; href: string }
  tags: string
}

export const FILES: FileCopy[] = [
  {
    slug: 'comuni',
    file: 'COMUNI.exe',
    name: 'COMUNI',
    type: 'Educational game / Interactive experience',
    tags: 'GAME DESIGN / EDUCACIÓN INCLUSIVA / NARRATIVA',
    hook: 'Press start to learn differently.',
    short: 'Cuatro viajeros de otro universo, un dado y muchas maneras de aprender.',
    title: 'APRENDER NO TIENE POR QUÉ SENTIRSE COMO UNA CLASE.',
    story:
      'COMUNI nació para abordar las barreras de aprendizaje de estudiantes con necesidades educativas especiales en la Institución Educativa y Cultural Jesús Amigo. Diseñamos un juego análogo para los grados décimo y once de la Media Técnica en Comunicación Social, en el que aprender significa escribir, dibujar, actuar y compartir con los demás. Al, Sam, Max y Leo llegan desde Neo, un universo habitado por animales con distintas capacidades, para acompañar esta aventura. Sus cartas combinan conceptos, actividades y retos; una carta de ayuda permite solicitar acompañamiento del docente cuando se necesita. La idea es que todos puedan participar, sin exigir que todos aprendan de la misma manera.',
    actions: ['Tira el dado', 'Voltea una carta', 'Conoce a los personajes'],
    micro: ['Bienvenido a Neo.', 'Tira el dado.', 'Tu turno de crear.', '¿Necesitas una mano?', 'Diferentes formas de aprender. Una misma mesa.', 'Conoce a Al, Sam, Max y Leo.'],
  },
  {
    slug: 'abraxas',
    file: 'ABRAXAS.mem',
    name: 'Museo Abraxas',
    type: 'Digital museum / Memory archive',
    tags: 'WEB INTERACTIVA / ARCHIVO / MEMORIA',
    hook: 'Algunas memorias merecen seguir online.',
    short: 'Una habitación que vuelve a existir en internet. Una experiencia digital que reúne fragmentos de la vida, la obra y las transformaciones de Abraxas Aguilar.',
    title: '¿CÓMO GUARDAR UNA VIDA HECHA DE RECORTES?',
    story:
      'Después de la partida de Abraxas, preservar su universo se convirtió en una manera de mantener viva su memoria. Junto a mi compañero Santiago Marín Vargas, desarrollé la Sala 4 del museo digital, dedicada a su vida y obra. A partir de fotografías, documentos y libros, construimos un recorrido que permite entrar en su habitación, conocer su trayectoria artística y política, descubrir sus escritos y explorar las distintas formas en las que se reinventó. El collage no es solamente el tema de la experiencia: también es su lenguaje. El visitante puede crear su propia figura con recortes y dejar un mensaje que pasa a formar parte del mural colectivo. Una memoria que sigue creciendo con quienes la visitan.',
    actions: ['Abrir la puerta', 'Explorar el archivo', 'Visitar Sala 04'],
    micro: ['La memoria también se construye.', 'Entra en su universo.', 'Fragmentos de una vida.', 'Deja tu huella.', 'Visitar Sala 04.'],
    link: { label: 'Visitar Sala 04', href: 'https://abraxas-cop.vercel.app/salas/sala-4' },
  },
  {
    slug: 'pelotonsync',
    file: 'PELOTON.sync',
    name: 'PelotonSync',
    type: 'UI/UX / Sports technology',
    tags: 'PRODUCT DESIGN / UX/UI / SPORT TECH',
    hook: 'Connecting humans, bikes and data.',
    short: 'Una propuesta de app para que el rendimiento, la recuperación y el equipo técnico de un ciclista profesional dejen de rodar por separado.',
    title: 'QUE EL CICLISTA PEDALEE. QUE LOS DATOS HAGAN EL RESTO.',
    story:
      'Detrás de cada entrenamiento hay un equipo entero tomando decisiones. El problema aparece cuando las instrucciones, los registros y las métricas terminan repartidos entre chats, documentos y plataformas. PelotonSync propone reunir esa operación en una experiencia digital pensada para el ciclismo profesional. El deportista puede consultar su ruta, nutrición y agenda, registrar cómo se siente y revisar sus datos de rendimiento; el equipo técnico cuenta con una vista organizada según sus responsabilidades. El prototipo explora alertas de fatiga y el cruce de sensaciones con métricas para facilitar decisiones sobre carga y recuperación. Grega, el asistente conceptual de la app, acompaña los registros y recordatorios. El caso de estudio es Sergio Higuita, dentro del proyecto de práctica SAHG SAS × Higuita Monster.',
    actions: ['Ver entrenamiento', 'Cambiar de vista', 'Explora el prototipo'],
    micro: ['LESS ADMIN. MORE RIDING.', 'Todo el equipo, en una misma frecuencia.', 'Consulta tu ruta.', 'Escucha tu cuerpo.', 'Explora el prototipo.'],
    link: { label: 'Explora el prototipo', href: 'https://pelotonsync.vercel.app/' },
  },
  {
    slug: 'barro-ancestral',
    file: 'ANCESTRAL.world',
    name: 'Barro ancestral',
    type: 'Virtual reality / Cultural experience',
    tags: 'VR / PATRIMONIO / EXPERIENCIA SONORA',
    hook: 'El pasado no está offline.',
    short: 'Una experiencia en realidad virtual que invita a acercarse al universo Tairona a través de sus espacios, objetos y sonidos.',
    title: 'EL PASADO TAMBIÉN SE PUEDE ESCUCHAR.',
    story:
      'Barro ancestral propone una aproximación inmersiva a la cultura Tairona. En lugar de observar los objetos detrás de una vitrina, el visitante entra en un entorno virtual donde puede explorar, interactuar y descubrir. Ocarinas, máscaras y tambores se convierten en puntos de encuentro con la historia: objetos que se pueden activar, escuchar y, en el caso de las máscaras, experimentar desde el propio cuerpo virtual. El proyecto reúne diseño de interacción, narrativa, 3D y sonido para abrir una conversación con el patrimonio cultural. Fue desarrollado de manera colaborativa.',
    actions: ['Explorar objeto', 'Escuchar', 'Entra en la experiencia'],
    micro: ['Acércate. Escucha. Explora.', 'La historia no está en silencio.', 'Activa el sonido.', 'Entra en la experiencia.', 'Un objeto, muchas historias.'],
    link: { label: 'Entra en la experiencia', href: 'https://canva.link/c0zc6uns98uemwv' },
  },
  {
    slug: 'nexos-fc',
    file: 'WARDROBE.zip',
    name: 'My Wardrobe',
    type: 'Fashion / Styling / Apparel design',
    tags: 'MODA / STYLING / DISEÑO DE ROPA',
    hook: 'Creativity looks good on me.',
    short: 'Mi creatividad también se viste.',
    title: 'MI CREATIVIDAD TAMBIÉN SE VISTE.',
    story:
      'Amo la moda. Me gusta pensar en la ropa como otra superficie para diseñar, otra forma de construir una identidad y una manera de comunicar sin decir una palabra. A veces estoy detrás de una pantalla diseñando una camiseta; otras, frente a un espejo intentando que todo un look tenga sentido. Entre referencias, siluetas, colores y prendas, encuentro un espacio más para jugar con mi creatividad. Si algún día me encuentras haciendo de estilista, no te sorprendas.',
    actions: ['Select your outfit', 'Inspect garment', 'Change skin'],
    micro: ['NOT JUST A PIXEL PERSON.', 'Wear your ideas.', 'Outfit loading...', 'Abre mi armario.', 'Elige una prenda.', 'Mira los detalles.', 'Diseñado para salir de la pantalla.'],
  },
]

export const WARDROBE = {
  kicker: 'NOT ALL MY FILES ARE DIGITAL.',
  body: 'Mi obsesión por lo visual también se extiende a lo que llevo puesto. Amo la moda, experimentar con siluetas, combinar prendas, explorar tendencias y entender la ropa como otra forma de construir identidad. A veces soy diseñador, a veces artista y, si la ocasión lo amerita, también estilista. Aquí encontrarás algunas de las prendas que he diseñado y una pequeña parte de mi universo personal. Considera esto mi inventario de skins en la vida real.',
  soon: 'New skins coming soon.',
}

export const CLOSING = {
  title: 'LET’S MAKE SOMETHING COOL.',
  body: '¿Tienes una idea extraña, un proyecto difícil de explicar o algo que todavía no sabes cómo hacer? Probablemente me interese. Desde Colombia, para cualquier lugar del mundo.',
  hi: 'Say hello!',
  end: 'End of page. Not of ideas.',
  thanks: 'You made it! Gracias por recorrer mi pequeño rincón de internet.',
}

/** Network sections, in scroll order. */
export const SECTIONS: { id: string; label: L; icon: string }[] = [
  { id: 'profile', label: { en: 'My Profile', es: 'My Profile' }, icon: 'perfil' },
  { id: 'inventory', label: { en: 'Creative Inventory', es: 'Creative Inventory' }, icon: 'memory-card' },
  { id: 'world', label: { en: 'Creative World', es: 'Creative World' }, icon: 'foto' },
  { id: 'stickers', label: { en: 'Sticker Playground', es: 'Sticker Playground' }, icon: 'botella' },
  { id: 'files', label: { en: 'My Creative Files', es: 'My Creative Files' }, icon: 'carpeta' },
  { id: 'wardrobe', label: { en: 'My Wardrobe', es: 'My Wardrobe' }, icon: 'camiseta' },
  { id: 'message', label: { en: 'Send a Message', es: 'Send a Message' }, icon: 'chat' },
]

export const UIX = {
  skip: { en: 'Skip intro', es: 'Saltar intro' },
  press: { en: 'Press start to connect.', es: 'Press start to connect.' },
  soundOn: { en: 'Unmute my world.', es: 'Unmute my world.' },
  soundOff: { en: 'Mute sound.', es: 'Mute sound.' },
  here: { en: 'You are here', es: 'Estás aquí' },
  guest: { en: 'Guest 01 connected', es: 'Guest 01 conectado' },
  close: { en: 'Close window.', es: 'Close window.' },
  back: { en: 'Back to network', es: 'Back to network' },
  open: { en: 'Open creative file', es: 'Open creative file' },
  behind: { en: 'Behind the pixels', es: 'Behind the pixels' },
  ext: { en: 'External connection', es: 'External connection' },
  credits: { en: 'Project credits', es: 'Project credits' },
  error: { en: 'Algo se salió del guion. Intenta de nuevo.', es: 'Algo se salió del guion. Intenta de nuevo.' },
  unpacking: { en: 'Unpacking creative files...', es: 'Unpacking creative files...' },
  menu: { en: 'Start', es: 'Inicio' },
} satisfies Record<string, L>
