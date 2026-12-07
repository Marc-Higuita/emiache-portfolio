/**
 * Hero copy from the user's round-2 notes (/mnt/project-files/briefs/revision-2-copy.md).
 * Spanish mode is fully Spanish: English-only lines get a Spanish version below.
 */
import type { L } from '../lib/i18n'

const ES: Record<string, string> = {
  'EMIACHE.NET — USER 001': 'EMIACHE.NET — USUARIO 001',
  'A HUMAN WITH INTERNET ACCESS.': 'UN HUMANO CON ACCESO A INTERNET.',
  'Homo creativus.': 'Homo creativus.',
  'Now available in three dimensions.': 'Ahora disponible en tres dimensiones.',
  'Less pixels. Same personality.': 'Menos píxeles. La misma personalidad.',
  'Nothing to hide. Except the textures.': 'Nada que esconder. Excepto las texturas.',
  'Back to being unnecessarily dimensional.': 'De vuelta a ser innecesariamente dimensional.',
  'Emotional software installed.': 'Software emocional instalado.',
  'Yes, I exist from this angle too.': 'Sí, también existo desde este ángulo.',
  'Human.exe is daydreaming.': 'Humano.exe está soñando despierto.',
  'Reassembling my personality...': 'Reensamblando mi personalidad...',
  'Personal space, please.': 'Espacio personal, por favor.',
  'Personality compressed successfully.': 'Personalidad comprimida con éxito.',
  'Online, mentally elsewhere.': 'En línea, mentalmente en otro lado.',
  'Busy making things pretty.': 'Ocupado haciendo cosas bonitas.',
  'Away from keyboard. Not from ideas.': 'Lejos del teclado. No de las ideas.',
  'Currently overthinking a font.': 'Pensando demasiado en una tipografía.',
  'Getting dressed for the internet.': 'Vistiéndome para internet.',
  'Do not disturb. Rendering.': 'No molestar. Renderizando.',
  'Pretending to close some tabs.': 'Fingiendo que cierro pestañas.',
  'BRB, changing the world one pixel at a time.': 'Ya vuelvo, cambiando el mundo un píxel a la vez.',
  'Available for creative trouble.': 'Disponible para líos creativos.',
  'Online against all odds.': 'En línea contra todo pronóstico.',
}
const same = (s: string): L => ({ en: s, es: ES[s] ?? s })

export const ENTRY = {
  user: same('EMIACHE.NET — USER 001'),
  tagline: same('A HUMAN WITH INTERNET ACCESS.'),
  about: { en: 'Part designer. Part artist. Part internet creature. Fully customizable.', es: 'Parte diseñador. Parte artista. Parte criatura de internet. Completamente personalizable.' },
}

/** MSN-style statuses that rotate in the profile chip. */
export const MSN: L[] = [
  'Online, mentally elsewhere.',
  'Busy making things pretty.',
  'Away from keyboard. Not from ideas.',
  'Currently overthinking a font.',
  'Getting dressed for the internet.',
  'Do not disturb. Rendering.',
  'Pretending to close some tabs.',
  'BRB, changing the world one pixel at a time.',
  'Available for creative trouble.',
  'Online against all odds.',
].map(same)

/** Profile fields; the first ones stay, the rest rotate through the "random" slots. */
export const FIELDS: { k: L; v: L }[] = [
  { k: { en: 'Default setting', es: 'Configuración por defecto' }, v: { en: 'What if...?', es: '¿Y si...?' } },
  { k: { en: 'Species', es: 'Especie' }, v: same('Homo creativus.') },
  { k: { en: 'Brain type', es: 'Tipo de cerebro' }, v: { en: 'Multitab browser.', es: 'Navegador con demasiadas pestañas.' } },
  { k: { en: 'Love language', es: 'Lenguaje del amor' }, v: { en: 'Good typography.', es: 'Una buena tipografía.' } },
  { k: { en: 'Natural habitat', es: 'Hábitat natural' }, v: { en: 'Somewhere between Photoshop and reality.', es: 'Entre Photoshop y la realidad.' } },
  { k: { en: 'Dress code', es: 'Código de vestimenta' }, v: { en: 'Depends on the playlist.', es: 'Depende de la playlist.' } },
  { k: { en: 'Fatal error', es: 'Error fatal' }, v: { en: 'Choosing just one font.', es: 'Elegir una sola tipografía.' } },
  { k: { en: 'Guilty pleasure', es: 'Placer culposo' }, v: { en: 'Making everything a design project.', es: 'Convertir todo en un proyecto de diseño.' } },
  { k: { en: 'Current side quest', es: 'Misión secundaria' }, v: { en: 'Building my own internet.', es: 'Construir mi propio internet.' } },
  { k: { en: 'Personal aesthetic', es: 'Estética personal' }, v: { en: 'Currently being updated.', es: 'Actualmente en actualización.' } },
  { k: { en: 'Brain activity', es: 'Actividad cerebral' }, v: { en: '47 tabs and one song on repeat.', es: '47 pestañas y una canción en bucle.' } },
  { k: { en: 'Special ability', es: 'Habilidad especial' }, v: { en: 'Making the unnecessary look necessary.', es: 'Hacer que lo innecesario parezca necesario.' } },
  { k: { en: 'Favorite shortcut', es: 'Atajo favorito' }, v: { en: 'Ctrl + Z, obviously.', es: 'Ctrl + Z, obviamente.' } },
  { k: { en: 'Screen time', es: 'Tiempo en pantalla' }, v: { en: "Let's not talk about it.", es: 'Mejor no hablemos de eso.' } },
  { k: { en: 'Personality type', es: 'Tipo de personalidad' }, v: { en: 'Drag & drop.', es: 'Arrastrar y soltar.' } },
  { k: { en: 'Factory settings', es: 'Configuración de fábrica' }, v: { en: 'Never used them.', es: 'Nunca las he utilizado.' } },
  { k: { en: 'Compatibility', es: 'Compatibilidad' }, v: { en: 'Art, fashion, humans & machines.', es: 'Arte, moda, humanos y máquinas.' } },
  { k: { en: 'Personal brand', es: 'Marca personal' }, v: { en: 'Not available in default settings.', es: 'No disponible en la configuración predeterminada.' } },
  { k: { en: 'Biggest fear', es: 'Mayor miedo' }, v: { en: 'The default font.', es: 'La tipografía predeterminada.' } },
  { k: { en: 'Known issues', es: 'Problemas conocidos' }, v: { en: "Can't leave things undesigned.", es: 'No puedo dejar nada sin diseñar.' } },
]

/** Character bubble lines, per event. */
export const SAYS = {
  '3d': same('Now available in three dimensions.'),
  ascii: same('Less pixels. Same personality.'),
  wire: same('Nothing to hide. Except the textures.'),
  back3d: same('Back to being unnecessarily dimensional.'),
  emote: same('Emotional software installed.'),
  rotate: same('Yes, I exist from this angle too.'),
  idle: same('Human.exe is daydreaming.'),
  loading: same('Reassembling my personality...'),
  poke: same('Personal space, please.'),
  pixel: same('Personality compressed successfully.'),
}

export const PHRASES = [
  'SORRY, I WAS CUSTOMIZING REALITY.',
  'I WAS NOT MADE IN A TEMPLATE.',
  "PLEASE DON'T FACTORY RESET ME.",
  'MY PERSONALITY IS NOT A PRESET.',
  'I TAKE MY FUN VERY SERIOUSLY.',
  'REAL HUMAN. UNREAL AMOUNT OF TABS.',
  'I MAKE THINGS. THEN I MAKE THEM WEIRDER.',
  'DEFAULT SETTINGS ARE BORING.',
  'NOT AVAILABLE IN LOW RESOLUTION.',
  'GOOD TASTE IS NOT A PLUGIN.',
  'THE INTERNET LOOKS GOOD ON ME.',
  'I DRESS BETTER THAN MY DESKTOP.',
  'HUMAN BY DEFAULT. CREATIVE BY CHOICE.',
]
