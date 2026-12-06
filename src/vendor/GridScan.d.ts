import type { CSSProperties } from 'react'
export type GridScanProps = {
  linesColor?: string
  scanColor?: string
  cells?: number
  lineThickness?: number
  lineStyle?: 'solid' | 'dashed' | 'dotted'
  depth?: number
  depthFade?: number
  parallax?: number
  shading?: number
  reflection?: number
  points?: boolean
  scanDirection?: 'forward' | 'backward' | 'pingpong'
  scanDuration?: number
  scanDelay?: number
  scanWidth?: number
  trail?: number
  glow?: number
  autoScan?: boolean
  interactive?: boolean
  clickEffect?: 'ping' | 'scan' | 'none'
  enableWebcam?: boolean
  enableGyro?: boolean
  intro?: boolean
  lightMode?: boolean
  dpr?: number
  className?: string
  style?: CSSProperties
}
export declare const GridScan: (props: GridScanProps) => JSX.Element
declare const _default: typeof GridScan
export default _default
