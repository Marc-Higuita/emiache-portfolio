/* What the page needs to know about the rack without loading any 3D. */

/** Garments inside Perchero.glb, in clip order: each one owns 5 s of the 25 s timeline. */
export const GARMENTS = ['Ciclismo', 'DT', 'Rosa', 'Lila', 'Tigre'] as const
/** Display title per garment: 3 to 5 are the Nexos FC kits. */
export const GARMENT_TITLE = ['Ciclismo', 'DT', 'Nexos FC', 'Nexos FC', 'Nexos FC'] as const
/** Pasarela V5: 35 s cycle, one pose every 5 s, in this order. */
export const LOOKS = ['Alto', 'Volt', 'Roma', 'Atelier', 'Stereo', 'Cal', 'Emiache'] as const
export const LOOK_T = [2.5, 7.5, 12.5, 17.5, 22.5, 27.5, 32.5]
export const CYCLE = 35
/** phase inside a garment's 5 s segment: ~1 = front, ~2.75 = back */
export const FRONT = 1
export const BACK = 2.75

export type WardCtl = {
  /** garment index */
  i: number
  /** turn phase (seconds inside the garment's segment), driven by drag */
  phase: number
  /** 0 = whole scene, 1 = close-up of the garment */
  zoom: number
  /** visitor is interacting (stops the idle sway) */
  busy: boolean
  /** scroll-in: 0 = far away, 1 = standing at the rack */
  intro: number
}
