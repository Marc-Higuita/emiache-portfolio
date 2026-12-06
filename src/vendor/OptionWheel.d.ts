/* eslint-disable @typescript-eslint/no-explicit-any */
import type { FC, ReactNode } from 'react'
declare const OptionWheel: FC<{
  items?: unknown[]
  defaultSelected?: number
  selected?: number
  onChange?: (index: number, item: unknown) => void
  renderItem?: (item: any, index: number, selected: boolean) => ReactNode
  label?: string
  textColor?: string
  activeColor?: string
  side?: 'left' | 'right'
  fontSize?: number
  spacing?: number
  curve?: number
  tilt?: number
  blur?: number
  fade?: number
  minOpacity?: number
  smoothing?: number
  inset?: number
  loop?: boolean
  draggable?: boolean
  soundUrl?: string
  soundVolume?: number
  className?: string
}>
export default OptionWheel
