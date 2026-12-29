import layers from './studio.json'

/**
 * Pictures rendered from the user's own Blender studio (EMIACHE_Tinta.blend), one layer
 * per object group so that type can sit between them. Boxes are fractions of the
 * 3200 x 1440 camera frame; `pw`/`ph` are the pixel size of each file.
 */
export const LAYERS = layers
const seq = (name: string, n: number) => Array.from({ length: n }, (_, i) => `/studio/${name}-${String(i).padStart(2, '0')}.webp`)

/** Head turning from the visitor's left (0) to the bear (last). */
export const HEAD = seq('head', 17)
/** One wave of the bear, loops. */
export const BEAR = seq('bear', 20)
/** The outfit following the mouse: first frame to one side, middle one to the front, last to the other side. */
export const LOOK = seq('look', 21)
