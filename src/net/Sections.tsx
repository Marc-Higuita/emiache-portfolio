import { Connections, StatusFooter } from './sec/Connections'
import { Stickers } from './sec/Stickers'
import { Wardrobe } from './sec/Wardrobe'
import { World } from './sec/World'
import './sec/sec.css'

export function NetworkSections() {
  return (
    <>
      <World />
      <Stickers />
      <Wardrobe />
      <Connections />
      <StatusFooter />
    </>
  )
}
