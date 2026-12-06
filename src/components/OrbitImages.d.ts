import type {ComponentType, ReactNode} from 'react'
declare const OrbitImages: ComponentType<{
  images: {src:string; alt:string}[]
  radiusX:number; radiusY:number; rotation:number; itemSize:number; duration:number
  depth:number; hoverSpeed:number; intro:boolean; showPath:boolean; pathColor:string
  clickToFront:boolean; centerContent:ReactNode; onItemClick:(index:number,src:string)=>void
}>
export default OrbitImages
