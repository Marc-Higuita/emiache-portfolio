import type { FC } from 'react'
type FFItem = string | { label: string; value: string; img?: string }
declare const FolderFloat: FC<{
  items?: FFItem[]
  label?: string
  sublabel?: string
  trigger?: 'hover' | 'click'
  defaultOpen?: boolean
  closeOnSelect?: boolean
  physics?: boolean
  drift?: number
  onSelect?: (value: string, index: number) => void
  onFolderClick?: () => void
  forceOpen?: boolean
  onOpenChange?: (open: boolean) => void
  folderColor?: string
  frontColor?: string
  paperColor?: string
  itemColor?: string
  itemTextColor?: string
  labelColor?: string
  width?: number
  height?: number
  radius?: number
  spread?: number
  lift?: number
  tilt?: number
  flapAngle?: number
  restAngle?: number
  openDuration?: number
  stagger?: number
  bounce?: number
  rowHeight?: number
  className?: string
}>
export default FolderFloat
