// Touch devices (phones, tablets, iPads that report themselves as Macs) have far less GPU memory
// than a desktop: iOS Safari kills the tab when several full-screen retina WebGL buffers pile up.
// Desktop keeps its exact settings; touch screens get a lower pixel ratio and no MSAA on big screens.
export const TOUCH =
  typeof window !== 'undefined' &&
  (matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints ?? 0) > 1)

const BIG = typeof window !== 'undefined' && Math.min(screen.width, screen.height) >= 700
/** Computers and tablets: enough memory to keep the scenes built. */
export const ROOMY = !TOUCH || BIG

/** Pixel-ratio range for an R3F <Canvas>. */
export function canvasDpr(max: number): [number, number] {
  if (!TOUCH) return [1, max]
  return [1, Math.min(max, BIG ? 1.5 : 1.75)]
}

/** WebGL context options for an R3F <Canvas>. */
export function canvasGl<T extends object>(gl: T): T & { antialias?: boolean; powerPreference?: WebGLPowerPreference } {
  if (!TOUCH) return gl
  return { ...gl, antialias: !BIG && (gl as { antialias?: boolean }).antialias !== false, powerPreference: 'low-power' }
}

/** Shadow map size, smaller on touch screens. */
export const shadowSize = (n: number) => (TOUCH ? Math.min(n, 1024) : n)
