import { useState } from 'react'
import { Boot } from '../net/Boot'
import { ProfileSection } from '../net/Profile'
import { NetworkSections } from '../net/Sections'

export default function Home() {
  const [boot, setBoot] = useState(() => !sessionStorage.getItem('emiache-os-start') && !location.hash)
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
      <ProfileSection />
      <NetworkSections />
    </>
  )
}
