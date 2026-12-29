import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const hasFinePointer = () => window.matchMedia('(pointer: fine)').matches

/**
 * Reusable WebGL stage: soft studio lighting, a pedestal disc, orbit controls,
 * auto-rotation, resize handling and render pausing when off-screen.
 * Pure Three.js — no model files needed, everything is built parametrically.
 *
 * The scene is created once and only rebuilt when `rebuildKey` changes
 * (e.g. navigating to a different listing), so parent re-renders stay cheap.
 */
export default function ThreeStage({ rebuildKey, ...props }) {
  const mountRef = useRef(null)
  const configRef = useRef(props)
  configRef.current = props

  useEffect(() => {
    const {
      buildModel,
      cameraPosition = [0, 2.6, 7],
      cameraTarget = [0, 1, 0],
      fov = 38,
      autoRotateSpeed = 0.9,
      floatAmp = 0.05,
      enableZoom = false,
      zoomAfterInteraction = false,
      minDistance = 3.2,
      maxDistance = 11,
      minPolarAngle = 0.55,
      maxPolarAngle = 1.52,
      fit = { height: 3, width: 4.4, depth: 4.4 },
      pedestal = { radius: 2.9, color: 0xfffdf8, edge: 0xefe7d8 },
    } = configRef.current

    const mount = mountRef.current
    if (!mount) return undefined

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch (error) {
      mount.classList.add('three-stage-failed')
      console.warn('WebGL unavailable, skipping 3D stage.', error)
      return undefined
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.domElement.className = 'three-canvas'
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 120)
    camera.position.set(...cameraPosition)

    const hemi = new THREE.HemisphereLight(0xfff6e4, 0xcfc3a8, 1.05)
    scene.add(hemi)

    const key = new THREE.DirectionalLight(0xfff2dd, 2.7)
    key.position.set(4.5, 7.5, 4)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.camera.near = 1
    key.shadow.camera.far = 22
    key.shadow.camera.left = -7
    key.shadow.camera.right = 7
    key.shadow.camera.top = 7
    key.shadow.camera.bottom = -7
    key.shadow.bias = -0.0004
    key.shadow.normalBias = 0.02
    scene.add(key)

    const fill = new THREE.DirectionalLight(0xdfe9ff, 0.65)
    fill.position.set(-5, 3.5, -4.5)
    scene.add(fill)
    scene.add(new THREE.AmbientLight(0xffffff, 0.28))

    // Pedestal disc everything sits on.
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(pedestal.radius, pedestal.radius * 1.05, 0.22, 64),
      new THREE.MeshStandardMaterial({ color: pedestal.color, roughness: 0.9 }),
    )
    disc.position.y = -0.11
    disc.receiveShadow = true
    scene.add(disc)

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(pedestal.radius, 0.035, 10, 72),
      new THREE.MeshStandardMaterial({ color: pedestal.edge, roughness: 0.75 }),
    )
    rim.rotation.x = Math.PI / 2
    rim.position.y = 0.02
    scene.add(rim)

    // Build the model and scale it to fit the stage.
    const modelGroup = new THREE.Group()
    scene.add(modelGroup)
    try {
      const model = buildModel()
      const box = new THREE.Box3().setFromObject(model)
      const size = box.getSize(new THREE.Vector3())
      const center = box.getCenter(new THREE.Vector3())
      const fitScale = Math.min(
        fit.height / Math.max(size.y, 0.001),
        fit.width / Math.max(size.x, 0.001),
        fit.depth / Math.max(size.z, 0.001),
        1.5,
      )
      model.scale.setScalar(fitScale)
      model.position.set(-center.x * fitScale, -box.min.y * fitScale, -center.z * fitScale)
      modelGroup.add(model)
    } catch (error) {
      console.warn('3D model failed to build.', error)
    }

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(...cameraTarget)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = false
    controls.minDistance = minDistance
    controls.maxDistance = maxDistance
    controls.minPolarAngle = minPolarAngle
    controls.maxPolarAngle = maxPolarAngle

    const motionOK = !prefersReducedMotion()
    controls.autoRotate = motionOK && autoRotateSpeed > 0
    controls.autoRotateSpeed = autoRotateSpeed
    controls.enableZoom = enableZoom && !zoomAfterInteraction

    // Touch devices: keep one-finger page scrolling working; the model auto-rotates.
    if (!hasFinePointer()) controls.enabled = false

    controls.addEventListener('start', () => {
      controls.autoRotate = false
      if (zoomAfterInteraction) controls.enableZoom = true
    })
    const handleLeave = () => {
      if (zoomAfterInteraction) controls.enableZoom = false
    }
    renderer.domElement.addEventListener('pointerleave', handleLeave)

    // Gentle idle bob.
    const baseY = modelGroup.position.y
    const clock = new THREE.Clock()
    let visible = true

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.02 },
    )
    io.observe(mount)

    const resize = () => {
      const w = mount.clientWidth || 1
      const h = mount.clientHeight || 1
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(mount)

    renderer.setAnimationLoop(() => {
      if (!visible) return
      const t = clock.getElapsedTime()
      if (motionOK && floatAmp > 0) modelGroup.position.y = baseY + Math.sin(t * 0.9) * floatAmp
      controls.update()
      renderer.render(scene, camera)
    })

    return () => {
      renderer.setAnimationLoop(null)
      ro.disconnect()
      io.disconnect()
      controls.dispose()
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose()
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          mats.forEach((m) => m?.dispose())
        }
      })
      renderer.domElement.removeEventListener('pointerleave', handleLeave)
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [rebuildKey])

  return <div ref={mountRef} className="three-stage" aria-hidden="true" />
}
