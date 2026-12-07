import { Connections, StatusFooter } from './sec/Connections'
import { Files } from './sec/Files'
import { Inventory } from './sec/Inventory'
import { Stickers } from './sec/Stickers'
import { Wardrobe } from './sec/Wardrobe'
import { World } from './sec/World'
import './sec/sec.css'

export function NetworkSections() {
  return (
    <>
      <Inventory />
      <div className="inv4-hold" aria-hidden="true" />
      <World />
      <Stickers />
      <Files />
      <Wardrobe />
      <Connections />
      <StatusFooter />
    </>
  )
}
