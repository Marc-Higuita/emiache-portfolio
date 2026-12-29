import { Connections } from './sec/Connections'
import { Film } from './sec/Film'
import { Wardrobe } from './sec/Wardrobe'
import { World } from './sec/World'
import './sec/sec.css'

export function NetworkSections() {
  return (
    <>
      <World />
      <Wardrobe />
      <Connections />
      <Film />
    </>
  )
}
