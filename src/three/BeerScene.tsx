import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei'

const URL = '/models/cerveza-3cordilleras.glb'

function Bottle() {
  const { scene } = useGLTF(URL)
  // the model is 1 unit tall with its base at y=0
  return <primitive object={scene} scale={2.4} position={[0, -1.2, 0]} />
}

export default function BeerScene({ label }: { label: string }) {
  void label
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0.3, 5.4], fov: 35 }} gl={{ alpha: true }} aria-label="3 Cordilleras bottle">
      <ambientLight intensity={0.6} />
      <Suspense fallback={null}>
        <Bottle />
        {/* local studio lighting, no external HDR request */}
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={3} position={[0, 3, 2]} scale={[6, 2, 1]} />
          <Lightformer form="rect" intensity={2} position={[-4, 0, 1]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[4, 0, -1]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
        </Environment>
      </Suspense>
      <ContactShadows position={[0, -1.2, 0]} opacity={0.5} scale={5} blur={2.2} far={2} />
      <OrbitControls enablePan={false} minDistance={2.5} maxDistance={7} autoRotate autoRotateSpeed={1.6} minPolarAngle={0.4} maxPolarAngle={Math.PI / 1.8} />
    </Canvas>
  )
}

useGLTF.preload(URL)
