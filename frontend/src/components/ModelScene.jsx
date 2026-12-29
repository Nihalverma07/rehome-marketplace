import { useCallback } from 'react'
import { Orbit } from 'lucide-react'
import ThreeStage from './ThreeStage.jsx'
import { modelForListing } from '../three/models.js'

/**
 * Interactive 3D preview for a listing. The model is chosen from the item's
 * title/category and rendered parametrically with Three.js.
 */
export default function ModelScene({ listing }) {
  const buildModel = useCallback(() => modelForListing(listing), [listing])

  return (
    <figure className="model-card">
      <div className="model-stage">
        <ThreeStage
          buildModel={buildModel}
          rebuildKey={listing.id}
          cameraPosition={[0.4, 2.5, 6.8]}
          cameraTarget={[0, 0.95, 0]}
          fov={36}
          autoRotateSpeed={1.1}
          floatAmp={0.04}
          enableZoom={false}
          zoomAfterInteraction
          fit={{ height: 3.1, width: 3.8, depth: 3.8 }}
          pedestal={{ radius: 2.55, color: 0xfffdf8, edge: 0xe8dfcd }}
          minDistance={3.4}
          maxDistance={9.5}
          minPolarAngle={0.6}
          maxPolarAngle={1.5}
        />
      </div>
      <figcaption className="model-caption">
        <span className="model-chip">
          <Orbit size={14} aria-hidden="true" />
          Interactive 3D preview
        </span>
        <span className="model-hint">Drag to spin · click, then scroll to zoom</span>
      </figcaption>
    </figure>
  )
}
