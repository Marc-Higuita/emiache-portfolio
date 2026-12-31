import { useEffect, useState } from 'react'
import { Boot } from '../net/Boot'
import { StudioSection } from '../net/Studio'
import { NetworkSections } from '../net/Sections'
import { Ambience } from '../net/Ambience'
import { ahead } from '../lib/ahead'

export default function Home() {
  const [boot, setBoot] = useState(() => !sessionStorage.getItem('emiache-os-start') && !location.hash)
  // the first screen comes first, then the models that wait further down
  useEffect(() => {
    if (boot) return
    const id = setTimeout(ahead, 1200)
    return () => clearTimeout(id)
  }, [boot])
  return (
    <>
      {boot && (
        <Boot
          onDone={() => {
            sessionStorage.setItem('emiache-os-start', '1')
            setBoot(false)
          }}
        />
      )}
      {!boot && <Ambience />}
      <StudioSection />
      <NetworkSections />
    </>
  )
}
