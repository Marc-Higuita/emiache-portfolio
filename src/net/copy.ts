/**
 * Public copy. Spanish comes verbatim from "EMIACHE — Guía maestra de copy y narrativa"
 * (/mnt/project-files/briefs/guia-maestra-copy.txt); English is its translation.
 * Plain strings are intentional English identity lines shown in both languages.
 */
import type { L } from '../lib/i18n'

export const BIO: L = {
  es: '¡Hey! Soy Marco Emilio Higuita, también conocido en internet como EMIACHE. 5 ft de altura, 10 ft de creatividad. Soy diseñador interactivo, artista digital y un curioso por naturaleza que disfruta mezclando arte, diseño y tecnología. Mi trabajo va desde la creación de identidades visuales, ilustraciones y piezas gráficas hasta la dirección de arte, la animación, la programación creativa y el desarrollo de experiencias interactivas e inmersivas. Incluso puedo ser estilista de vez en cuando, porque la moda también es una de mis grandes pasiones. Me gusta experimentar, descubrir nuevas formas de crear y hacer cosas que no solo se vean bien, sino que también provoquen algo. Mi creatividad tiene muchos formatos y, por suerte, ninguno es definitivo.',
  en: "Hey! I'm Marco Emilio Higuita, also known on the internet as EMIACHE. 5 ft tall, 10 ft of creativity. I'm an interactive designer, a digital artist and curious by nature, someone who enjoys mixing art, design and technology. My work goes from visual identities, illustrations and graphic pieces to art direction, animation, creative coding and building interactive and immersive experiences. I can even be a stylist now and then, because fashion is one of my great passions too. I like to experiment, find new ways of making, and make things that don't just look good but also make you feel something. My creativity comes in many formats and, luckily, none of them is final.",
}


/** Hero: the line that passes in front of the sofa ("|" splits it on two lines) and the small hint. */
export const HERO = {
  /** Two lines over the picture: heavy wide words, then the slanted one. */
  front: { en: [['Interactive', 'designer'], ['& digital', 'artist']], es: [['Diseñador', 'interactivo'], ['y artista', 'digital']] } as Record<'en' | 'es', [string, string][]>,
  /** Small facts around the figure, from what the user told about themself: Vans, checkerboard, fashion, series. */
  /** Each spot takes turns between its facts. */
  caps: [
    [
      { en: 'Soft spot for Vans\nand checkerboards', es: 'Debilidad por los Vans\ny los cuadros' },
      { en: 'Nazarene fish', es: 'Pez de nazareno' },
    ],
    [{ en: 'Fashion counts\nas design', es: 'La moda también\nes diseño' }],
    [
      { en: 'Underground\nsounds better', es: 'Lo under\nsuena mejor' },
      { en: 'Always looking\nfor sea and waves', es: 'Siempre buscando\nmar y olas' },
      { en: 'One more episode\nand that’s it', es: 'Un capítulo más\ny ya' },
    ],
  ] as L[][],
}

type Seg = [string, number?]
/** The introduction, told in the chair. */
export const MOMENTS: { head?: { es: string; en: string }; body: { es: Seg[]; en: Seg[] } }[] = [
  {
    head: { es: '5 ft de altura,|10 ft de creatividad.', en: '5 ft tall,|10 ft of creativity.' },
    body: {
      es: [['¡Hey! Soy Marco Emilio Higuita, también conocido en internet como EMIACHE.']],
      en: [["Hey! I'm Marco Emilio Higuita, also known on the internet as EMIACHE."]],
    },
  },
  { body: {
      es: [
        ["Soy "],
        ["diseñador interactivo", 1],
        [", "],
        ["artista digital", 1],
        [" y un "],
        ["curioso por naturaleza", 1],
        [" que disfruta mezclando arte, diseño y tecnología."],
      ],
      en: [
        ["I'm an "],
        ["interactive designer", 1],
        [", a "],
        ["digital artist", 1],
        [" and "],
        ["curious by nature", 1],
        [", someone who enjoys mixing art, design and technology."],
      ],
    } },
  { body: {
      es: [
        ["Mi trabajo va desde la creación de "],
        ["identidades visuales", 1],
        [", "],
        ["ilustraciones", 1],
        [" y "],
        ["piezas gráficas", 1],
        [" hasta la "],
        ["dirección de arte", 1],
        [", la "],
        ["animación", 1],
        [", la "],
        ["programación creativa", 1],
        [" y el desarrollo de "],
        ["experiencias interactivas e inmersivas", 1],
        [". Incluso puedo ser "],
        ["estilista", 1],
        [
          " de vez en cuando, porque la moda también es una de mis grandes pasiones.",
        ],
      ],
      en: [
        ["My work goes from "],
        ["visual identities", 1],
        [", "],
        ["illustrations", 1],
        [" and "],
        ["graphic pieces", 1],
        [" to "],
        ["art direction", 1],
        [", "],
        ["animation", 1],
        [", "],
        ["creative coding", 1],
        [" and building "],
        ["interactive and immersive experiences", 1],
        [". I can even be a "],
        ["stylist", 1],
        [" now and then, because fashion is one of my great passions too."],
      ],
    } },
  {
    head: {
      es: "Mi creatividad tiene muchos formatos y, por suerte, ninguno es definitivo.",
      en: "My creativity comes in many formats and, luckily, none of them is final.",
    },
    body: {
      es: [
        [
          "Me gusta experimentar, descubrir nuevas formas de crear y hacer cosas que no solo se vean bien, sino que también provoquen algo.",
        ],
      ],
      en: [
        [
          "I like to experiment, find new ways of making, and make things that don't just look good but also make you feel something.",
        ],
      ],
    },
  },
]

export type FileCopy = {
  slug: string
  file: string
  name: string
  type: L
  hook: L | string
  short: L
  title: L
  story: L
  actions: L[]
  micro: (L | string)[]
  link?: { label: L; href: string }
  tags: L
}

export const FILES: FileCopy[] = [
  {
    slug: 'comuni',
    file: 'COMUNI.exe',
    name: 'COMUNI',
    type: { en: 'Educational game / Interactive experience', es: 'Juego educativo / Experiencia interactiva' },
    tags: { es: 'GAME DESIGN / EDUCACIÓN INCLUSIVA / NARRATIVA', en: 'GAME DESIGN / INCLUSIVE EDUCATION / NARRATIVE' },
    hook: { en: 'Press start to learn differently.', es: 'Presiona start para aprender diferente.' },
    short: { es: 'Cuatro viajeros de otro universo, un dado y muchas maneras de aprender.', en: 'Four travelers from another universe, one die and many ways to learn.' },
    title: { es: 'APRENDER NO TIENE POR QUÉ SENTIRSE COMO UNA CLASE.', en: "LEARNING DOESN'T HAVE TO FEEL LIKE A CLASS." },
    story: {
      es: 'COMUNI nació para abordar las barreras de aprendizaje de estudiantes con necesidades educativas especiales en la Institución Educativa y Cultural Jesús Amigo. Diseñamos un juego análogo para los grados décimo y once de la Media Técnica en Comunicación Social, en el que aprender significa escribir, dibujar, actuar y compartir con los demás. Al, Sam, Max y Leo llegan desde Neo, un universo habitado por animales con distintas capacidades, para acompañar esta aventura. Sus cartas combinan conceptos, actividades y retos; una carta de ayuda permite solicitar acompañamiento del docente cuando se necesita. La idea es que todos puedan participar, sin exigir que todos aprendan de la misma manera.',
      en: 'COMUNI was born to address the learning barriers of students with special educational needs at the Institución Educativa y Cultural Jesús Amigo. We designed an analog game for the tenth and eleventh grades of the Technical Program in Social Communication, where learning means writing, drawing, acting and sharing with others. Al, Sam, Max and Leo arrive from Neo, a universe inhabited by animals with different abilities, to join this adventure. Their cards combine concepts, activities and challenges; a help card lets players ask the teacher for support when they need it. The idea is that everyone can take part, without demanding that everyone learns the same way.',
    },
    actions: [{ es: 'Tira el dado', en: 'Roll the die' }, { es: 'Voltea una carta', en: 'Flip a card' }, { es: 'Conoce a los personajes', en: 'Meet the characters' }],
    micro: [{ es: 'Bienvenido a Neo.', en: 'Welcome to Neo.' }, { es: 'Tira el dado.', en: 'Roll the die.' }, { es: 'Tu turno de crear.', en: 'Your turn to create.' }, { es: '¿Necesitas una mano?', en: 'Need a hand?' }, { es: 'Diferentes formas de aprender. Una misma mesa.', en: 'Different ways to learn. One table.' }, { es: 'Conoce a Al, Sam, Max y Leo.', en: 'Meet Al, Sam, Max and Leo.' }],
  },
  {
    slug: 'abraxas',
    file: 'ABRAXAS.mem',
    name: 'Museo Abraxas',
    type: { en: 'Digital museum / Memory archive', es: 'Museo digital / Archivo de memoria' },
    tags: { es: 'WEB INTERACTIVA / ARCHIVO / MEMORIA', en: 'INTERACTIVE WEB / ARCHIVE / MEMORY' },
    hook: { es: 'Algunas memorias merecen seguir online.', en: 'Some memories deserve to stay online.' },
    short: { es: 'Una habitación que vuelve a existir en internet. Una experiencia digital que reúne fragmentos de la vida, la obra y las transformaciones de Abraxas Aguilar.', en: 'A room that exists again on the internet. A digital experience that gathers fragments of the life, work and transformations of Abraxas Aguilar.' },
    title: { es: '¿CÓMO GUARDAR UNA VIDA HECHA DE RECORTES?', en: 'HOW DO YOU KEEP A LIFE MADE OF CUTOUTS?' },
    story: {
      es: 'Después de la partida de Abraxas, preservar su universo se convirtió en una manera de mantener viva su memoria. Junto a mi compañero Santiago Marín Vargas, desarrollé la Sala 4 del museo digital, dedicada a su vida y obra. A partir de fotografías, documentos y libros, construimos un recorrido que permite entrar en su habitación, conocer su trayectoria artística y política, descubrir sus escritos y explorar las distintas formas en las que se reinventó. El collage no es solamente el tema de la experiencia: también es su lenguaje. El visitante puede crear su propia figura con recortes y dejar un mensaje que pasa a formar parte del mural colectivo. Una memoria que sigue creciendo con quienes la visitan.',
      en: "After Abraxas passed away, preserving their universe became a way to keep their memory alive. Together with my teammate Santiago Marín Vargas, I developed Room 4 of the digital museum, dedicated to their life and work. From photographs, documents and books, we built a journey that lets you step into their room, learn about their artistic and political path, discover their writing and explore the many ways they reinvented themselves. Collage is not only the subject of the experience: it is also its language. Visitors can build their own figure from cutouts and leave a message that becomes part of the collective mural. A memory that keeps growing with everyone who visits.",
    },
    actions: [{ es: 'Abrir la puerta', en: 'Open the door' }, { es: 'Explorar el archivo', en: 'Explore the archive' }, { es: 'Visitar Sala 04', en: 'Visit Room 04' }],
    micro: [{ es: 'La memoria también se construye.', en: 'Memory is built too.' }, { es: 'Entra en su universo.', en: 'Step into their universe.' }, { es: 'Fragmentos de una vida.', en: 'Fragments of a life.' }, { es: 'Deja tu huella.', en: 'Leave your mark.' }, { es: 'Visitar Sala 04.', en: 'Visit Room 04.' }],
    link: { label: { es: 'Visitar Sala 04', en: 'Visit Room 04' }, href: 'https://abraxas-cop.vercel.app/salas/sala-4' },
  },
  {
    slug: 'pelotonsync',
    file: 'PELOTON.sync',
    name: 'PelotonSync',
    type: { en: 'UI/UX / Sports technology', es: 'UI/UX / Tecnología deportiva' },
    tags: { es: 'PRODUCT DESIGN / UX/UI / SPORT TECH', en: 'PRODUCT DESIGN / UX/UI / SPORT TECH' },
    hook: { en: 'Connecting humans, bikes and data.', es: 'Conectando personas, bicicletas y datos.' },
    short: { es: 'Una propuesta de app para que el rendimiento, la recuperación y el equipo técnico de un ciclista profesional dejen de rodar por separado.', en: "An app proposal so that a pro cyclist's performance, recovery and support team stop riding separately." },
    title: { es: 'QUE EL CICLISTA PEDALEE. QUE LOS DATOS HAGAN EL RESTO.', en: 'LET THE RIDER RIDE. LET THE DATA DO THE REST.' },
    story: {
      es: 'Detrás de cada entrenamiento hay un equipo entero tomando decisiones. El problema aparece cuando las instrucciones, los registros y las métricas terminan repartidos entre chats, documentos y plataformas. PelotonSync propone reunir esa operación en una experiencia digital pensada para el ciclismo profesional. El deportista puede consultar su ruta, nutrición y agenda, registrar cómo se siente y revisar sus datos de rendimiento; el equipo técnico cuenta con una vista organizada según sus responsabilidades. El prototipo explora alertas de fatiga y el cruce de sensaciones con métricas para facilitar decisiones sobre carga y recuperación. Grega, el asistente conceptual de la app, acompaña los registros y recordatorios. El caso de estudio es Sergio Higuita, dentro del proyecto de práctica SAHG SAS × Higuita Monster.',
      en: "Behind every training session there's a whole team making decisions. The problem starts when instructions, logs and metrics end up scattered across chats, documents and platforms. PelotonSync brings that operation together in a digital experience built for professional cycling. The rider can check their route, nutrition and schedule, log how they feel and review their performance data; the support team gets a view organized by their responsibilities. The prototype explores fatigue alerts and crossing how the rider feels with the metrics, to make decisions about load and recovery easier. Grega, the app's conceptual assistant, keeps company with logs and reminders. The case study is Sergio Higuita, within the internship project SAHG SAS × Higuita Monster.",
    },
    actions: [{ es: 'Ver entrenamiento', en: 'View training' }, { es: 'Cambiar de vista', en: 'Switch view' }, { es: 'Explora el prototipo', en: 'Explore the prototype' }],
    micro: ['LESS ADMIN. MORE RIDING.', { es: 'Todo el equipo, en una misma frecuencia.', en: 'The whole team, on one frequency.' }, { es: 'Consulta tu ruta.', en: 'Check your route.' }, { es: 'Escucha tu cuerpo.', en: 'Listen to your body.' }, { es: 'Explora el prototipo.', en: 'Explore the prototype.' }],
    link: { label: { es: 'Explora el prototipo', en: 'Explore the prototype' }, href: 'https://pelotonsync.vercel.app/' },
  },
  {
    slug: 'barro-ancestral',
    file: 'ANCESTRAL.world',
    name: 'Barro ancestral',
    type: { en: 'Virtual reality / Cultural experience', es: 'Realidad virtual / Experiencia cultural' },
    tags: { es: 'VR / PATRIMONIO / EXPERIENCIA SONORA', en: 'VR / HERITAGE / SOUND EXPERIENCE' },
    hook: { es: 'El pasado no está offline.', en: 'The past is not offline.' },
    short: { es: 'Una experiencia en realidad virtual que invita a acercarse al universo Tairona a través de sus espacios, objetos y sonidos.', en: 'A virtual reality experience that invites you closer to the Tairona universe through its spaces, objects and sounds.' },
    title: { es: 'EL PASADO TAMBIÉN SE PUEDE ESCUCHAR.', en: 'YOU CAN LISTEN TO THE PAST TOO.' },
    story: {
      es: 'Barro ancestral propone una aproximación inmersiva a la cultura Tairona. En lugar de observar los objetos detrás de una vitrina, el visitante entra en un entorno virtual donde puede explorar, interactuar y descubrir. Ocarinas, máscaras y tambores se convierten en puntos de encuentro con la historia: objetos que se pueden activar, escuchar y, en el caso de las máscaras, experimentar desde el propio cuerpo virtual. El proyecto reúne diseño de interacción, narrativa, 3D y sonido para abrir una conversación con el patrimonio cultural. Fue desarrollado de manera colaborativa.',
      en: 'Barro ancestral is an immersive approach to Tairona culture. Instead of looking at objects behind a glass case, visitors step into a virtual environment where they can explore, interact and discover. Ocarinas, masks and drums become meeting points with history: objects you can activate, listen to and, in the case of the masks, experience from your own virtual body. The project brings together interaction design, narrative, 3D and sound to open a conversation with cultural heritage. It was developed collaboratively.',
    },
    actions: [{ es: 'Explorar objeto', en: 'Explore object' }, { es: 'Escuchar', en: 'Listen' }, { es: 'Entra en la experiencia', en: 'Enter the experience' }],
    micro: [{ es: 'Acércate. Escucha. Explora.', en: 'Come closer. Listen. Explore.' }, { es: 'La historia no está en silencio.', en: 'History is not silent.' }, { es: 'Activa el sonido.', en: 'Turn on the sound.' }, { es: 'Entra en la experiencia.', en: 'Enter the experience.' }, { es: 'Un objeto, muchas historias.', en: 'One object, many stories.' }],
    link: { label: { es: 'Entra en la experiencia', en: 'Enter the experience' }, href: 'https://canva.link/c0zc6uns98uemwv' },
  },
]

export const WARDROBE = {
  kicker: { en: 'NOT ALL MY FILES ARE DIGITAL.', es: 'NO TODOS MIS ARCHIVOS SON DIGITALES.' } as L,
  title: { es: 'MI CREATIVIDAD TAMBIÉN SE VISTE.', en: 'MY CREATIVITY GETS DRESSED TOO.' } as L,
  body: {
    es: 'Mi obsesión por lo visual también se extiende a lo que llevo puesto. Amo la moda, experimentar con siluetas, combinar prendas, explorar tendencias y entender la ropa como otra forma de construir identidad. A veces soy diseñador, a veces artista y, si la ocasión lo amerita, también estilista. Aquí encontrarás algunas de las prendas que he diseñado y una pequeña parte de mi universo personal. Considera esto mi inventario de skins en la vida real.',
    en: "My obsession with visuals extends to what I wear. I love fashion, experimenting with silhouettes, mixing garments, exploring trends and understanding clothes as another way of building identity. Sometimes I'm a designer, sometimes an artist and, when the occasion calls for it, a stylist too. Here you'll find some of the garments I've designed and a small part of my personal universe. Consider this my real-life skin inventory.",
  } as L,
  story: {
    es: 'Amo la moda. Me gusta pensar en la ropa como otra superficie para diseñar, otra forma de construir una identidad y una manera de comunicar sin decir una palabra. A veces estoy detrás de una pantalla diseñando una camiseta; otras, frente a un espejo intentando que todo un look tenga sentido. Entre referencias, siluetas, colores y prendas, encuentro un espacio más para jugar con mi creatividad. Si algún día me encuentras haciendo de estilista, no te sorprendas.',
    en: "I love fashion. I like to think of clothes as another surface to design, another way of building an identity and a way of communicating without saying a word. Sometimes I'm behind a screen designing a T-shirt; other times, in front of a mirror trying to make a whole look make sense. Between references, silhouettes, colors and garments, I find one more space to play with my creativity. If you ever catch me working as a stylist, don't be surprised.",
  } as L,
  soon: { en: 'New skins coming soon.', es: 'Nuevas skins muy pronto.' } as L,
  /** Closing block after the rack: the user's "ALL TERRAIN" text mixed with the fashion story. */
  outroTitle: { en: ['ALL TERRAIN.', 'NO DRESS CODE.'], es: ['ALL TERRAIN.', 'NO DRESS CODE.'] },
  outro: {
    es: 'Amo la moda. Para mí la ropa es otra superficie para diseñar y una forma de comunicar sin decir una palabra. Me muevo entre la montaña, el asfalto y cualquier lugar al que me lleve la curiosidad. Me gusta la ropa que tiene personalidad, las siluetas inesperadas y las prendas que cuentan algo sin necesidad de hablar. A veces estoy detrás de una pantalla diseñando una camiseta; otras, frente a un espejo intentando que todo un look tenga sentido. Todavía queda mucho por diseñar, mucho por vestir y demasiado mundo por recorrer.',
    en: "I love fashion. To me, clothes are another surface to design and a way of communicating without saying a word. I move between the mountain, the asphalt and anywhere curiosity takes me. I like clothes with personality, unexpected silhouettes and garments that say something without needing to speak. Sometimes I'm behind a screen designing a T-shirt; other times, in front of a mirror trying to make a whole look make sense. There's still a lot left to design, a lot left to wear and way too much world left to explore.",
  } as L,
  outroEnd: { en: 'More garments. More adventures. Coming soon.', es: 'Más prendas. Más aventuras. Muy pronto.' } as L,
  phrases: [
    { en: 'Not all my files are digital.', es: 'No todos mis archivos son digitales.' },
    { en: 'My creativity has a dress code.', es: 'Mi creatividad tiene dress code.' },
    { en: 'Wearable graphics.', es: 'Gráficos para vestir.' },
    { en: 'Fashion is another interface.', es: 'La moda es otra interfaz.' },
    { en: 'Select your skin.', es: 'Elige tu skin.' },
    { en: 'Designed to be worn.', es: 'Diseñado para usarse.' },
    { en: 'From pixels to fabric.', es: 'De píxeles a tela.' },
    { en: 'Good design looks good on me.', es: 'El buen diseño me queda bien.' },
    { en: 'Internet Explorer, but make it fashion.', es: 'Internet Explorer, pero en versión moda.' },
    { en: 'Outfit loading...', es: 'Cargando outfit...' },
  ] as L[],
}

export const CLOSING = {
  title: { en: 'LET’S MAKE SOMETHING COOL.', es: 'HAGAMOS ALGO COOL.' } as L,
  /** Same line stacked, its last word echoing down. */
  lines: { en: 'Let’s make|something|cool.|cool.|cool.', es: 'Hagamos|algo|cool.|cool.|cool.' } as L,
  body: {
    es: '¿Tienes una idea extraña, un proyecto difícil de explicar o algo que todavía no sabes cómo hacer? Probablemente me interese.',
    en: "Got a strange idea, a project that's hard to explain or something you don't know how to make yet? I'm probably interested.",
  } as L,
  hi: { en: 'Say hello!', es: '¡Salúdame!' } as L,
  end: { en: 'End of page. Not of ideas.', es: 'Fin de la página. No de las ideas.' } as L,
  thanks: { es: '¡Lo lograste! Gracias por recorrer mi pequeño rincón de internet.', en: 'You made it! Thanks for exploring my little corner of the internet.' } as L,
}

/** Sections in scroll order: header links and the full-screen menu. */
export const SECTIONS: { id: string; label: L }[] = [
  { id: 'about-me', label: { en: 'About', es: 'Sobre mí' } },
  { id: 'world', label: { en: 'Projects', es: 'Proyectos' } },
  { id: 'loose', label: { en: 'Loose files', es: 'Archivos sueltos' } },
  { id: 'wardrobe', label: { en: 'Wardrobe', es: 'Clóset' } },
  { id: 'message', label: { en: 'Contact', es: 'Contacto' } },
]

export const UIX = {
  skip: { en: 'Skip intro', es: 'Saltar intro' },
  press: { en: 'Click, tap or press Enter to connect.', es: 'Haz clic, toca la pantalla o presiona Enter para conectar.' },
  soundOn: { en: 'Unmute my world.', es: 'Enciende el sonido de mi mundo.' },
  soundOff: { en: 'Mute sound.', es: 'Silenciar.' },
  here: { en: 'You are here', es: 'Estás aquí' },
  guest: { en: 'Guest 01 connected', es: 'Guest 01 conectado' },
  close: { en: 'Close window.', es: 'Cerrar ventana.' },
  back: { en: 'Back to network', es: 'Volver a la red' },
  open: { en: 'Open creative file', es: 'Abrir archivo creativo' },
  behind: { en: 'Behind the pixels', es: 'Detrás de los píxeles' },
  ext: { en: 'External connection', es: 'Conexión externa' },
  credits: { en: 'Project credits', es: 'Créditos del proyecto' },
  error: { en: 'Something went off script. Try again.', es: 'Algo se salió del guion. Intenta de nuevo.' },
  unpacking: { en: 'Unpacking creative files...', es: 'Desempacando archivos creativos...' },
  menu: { en: 'Start', es: 'Inicio' },
} satisfies Record<string, L>
