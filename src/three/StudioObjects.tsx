import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'

const garments = ['Rosa', 'Lila', 'Tigre', 'DT', 'Ciclismo']
function Garment({ name, turn }: { name: string; turn: number }) {
  const { scene, animations } = useGLTF('/models/Perchero.glb')
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  const pose = useRef(1)
  useEffect(() => {
    const clip = animations.find((a) => a.name === 'Turn_' + name)
    if (!clip) return
    for (const key of garments) {
      const hanger = scene.getObjectByName(key)
      if (hanger) hanger.visible = key === name
    }
    const action = mixer.clipAction(clip)
    action.reset().play()
    action.paused = true
    pose.current = 1
    return () => {
      action.stop()
    }
  }, [mixer, scene, animations, name])
  useFrame(({ camera, size }, dt) => {
    camera.position.set(0.1, 1.03, 2.35 * Math.max(1, size.height / size.width))
    camera.lookAt(0, 0.75, 0)
    // Both poses are in the fully visible interval of the Blender action.
    pose.current = THREE.MathUtils.damp(
      pose.current,
      turn % 2 === 0 ? 1 : 2.75,
      5,
      dt,
    )
    const action = mixer.existingAction(
      animations.find((a) => a.name === 'Turn_' + name)!,
    )
    if (action) {
      action.time = (action.getClip().tracks[0]?.times[0] ?? 0) + pose.current
      mixer.update(0)
    }
  })
  return <primitive object={scene} />
}
export function Rack({ name, turn }: { name: string; turn: number }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ fov: 38 }}>
      <hemisphereLight args={['#fff', '#b7b1af', 1.6]} />
      <directionalLight position={[2, 4, 3]} intensity={2} />
      <Garment name={name} turn={turn} />
    </Canvas>
  )
}
function Monitor({ screen }: { screen: RefObject<HTMLDivElement | null> }) {
  const { scene } = useGLTF('/models/Terminal.glb')
  const [upper, lower] = useMemo(
    () => [new THREE.Vector3(), new THREE.Vector3()],
    [],
  )
  useFrame(({ camera, size }) => {
    if (!screen.current) return
    upper.set(-0.192, 0.454, 0.164).project(camera)
    lower.set(0.192, 0.166, 0.164).project(camera)
    const width = ((lower.x - upper.x) * size.width) / 2
    const x = ((upper.x + 1) * size.width) / 2,
      y = ((1 - upper.y) * size.height) / 2
    screen.current.style.transform =
      'translate(' +
      x +
      'px,' +
      y +
      'px) scale(' +
      width / 960 +
      ',' +
      ((upper.y - lower.y) * size.height) / 1440 +
      ')'
  })
  return <primitive object={scene} />
}
export function Terminal({ url, title }: { url: string; title: string }) {
  const screen = useRef<HTMLDivElement>(null)
  return (
    <div className="monitor">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.24, 1.34], rotation: [0, 0, 0], fov: 34 }}
      >
        <hemisphereLight args={['#fff', '#b4b3aa', 1.5]} />
        <directionalLight position={[2, 3, 3]} intensity={1.9} />
        <Monitor screen={screen} />
      </Canvas>
      <div ref={screen} className="monitor-screen">
        <iframe title={title} src={url} loading="lazy" />
      </div>
    </div>
  )
}
