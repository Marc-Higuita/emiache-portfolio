import { useState } from 'react'
import { Gallery } from '../components/Gallery'
import '../portfolio.css'
import '../network.css'
import { Boot } from '../net/Boot'
import { ProfileSection } from '../net/Profile'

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
      <Gallery />
    </>
  )
}
