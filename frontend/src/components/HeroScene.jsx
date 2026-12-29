import { useCallback } from 'react'
import ThreeStage from './ThreeStage.jsx'
import { createHeroVignette } from '../three/models.js'

/** Cozy 3D living-room vignette for the hero section. Drag to orbit. */
export default function HeroScene() {
  const buildModel = useCallback(() => createHeroVignette(), [])
  return (
    <ThreeStage
      buildModel={buildModel}
      cameraPosition={[0.6, 3.6, 8.4]}
      cameraTarget={[0, 1.05, 0]}
      fov={36}
      autoRotateSpeed={0.75}
      floatAmp={0.05}
      enableZoom={false}
      fit={{ height: 4.6, width: 7.8, depth: 6.6 }}
      pedestal={{ radius: 3.85, color: 0xfffdf8, edge: 0xe8dfcd }}
      minDistance={6}
      maxDistance={12}
      minPolarAngle={0.62}
      maxPolarAngle={1.5}
    />
  )
}
