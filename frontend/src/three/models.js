import * as THREE from 'three'

// Parametric, low-poly 3D models built from Three.js primitives so the site
// ships real interactive 3D without any external asset downloads.

export const PALETTE = {
  cream: 0xf6efdf,
  paper: 0xfffdf8,
  sand: 0xefe7d8,
  forest: 0x2c5c44,
  forestDeep: 0x173628,
  emerald: 0x256b4f,
  tan: 0xa8683d,
  terracotta: 0xd4653e,
  gold: 0xe9b95c,
  wood: 0x9a7048,
  woodDark: 0x5f4128,
  charcoal: 0x37342e,
  metal: 0x9aa0a6,
  roseGold: 0xdca47f,
  leather: 0x26241f,
  taupe: 0x9b8267,
  sepia: 0xe4d4b2,
}

function standard(color, { roughness = 0.7, metalness = 0.05 } = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness })
}

function physical(color, { roughness = 0.4, metalness = 0.05, clearcoat = 0.4 } = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, metalness, clearcoat })
}

function roundedRectShape(width, height, radius) {
  const shape = new THREE.Shape()
  const hw = width / 2
  const hh = height / 2
  const r = Math.min(radius, hw - 0.001, hh - 0.001)
  shape.moveTo(-hw + r, -hh)
  shape.lineTo(hw - r, -hh)
  shape.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0, false)
  shape.lineTo(hw, hh - r)
  shape.absarc(hw - r, hh - r, r, 0, Math.PI / 2, false)
  shape.lineTo(-hw + r, hh)
  shape.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false)
  shape.lineTo(-hw, -hh + r)
  shape.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5, false)
  return shape
}

/** Soft-edged box used for cushions, books and furniture volumes. */
export function roundedBox(width, height, depth, radius = 0.08) {
  const shape = roundedRectShape(width, height, radius)
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(depth - radius * 2, 0.01),
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: radius,
    bevelThickness: radius,
    curveSegments: 5,
  })
  geometry.center()
  return geometry
}

function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material)
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  return m
}

function tubeBetween(ax, ay, az, bx, by, bz, radius, material) {
  const a = new THREE.Vector3(ax, ay, az)
  const b = new THREE.Vector3(bx, by, bz)
  const dir = new THREE.Vector3().subVectors(b, a)
  const length = dir.length()
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 10), material)
  m.position.copy(a).addScaledVector(dir, 0.5)
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  m.castShadow = true
  return m
}

/* ---------------------------------- sofa ---------------------------------- */

export function createSofa({ fabric = PALETTE.emerald, legColor = PALETTE.woodDark, velvet = true } = {}) {
  const g = new THREE.Group()
  const body = velvet ? physical(fabric, { roughness: 0.85, clearcoat: 0.12 }) : physical(fabric, { roughness: 0.42, clearcoat: 0.5 })
  const cushionMat = velvet ? physical(fabric, { roughness: 0.9, clearcoat: 0.08 }) : physical(fabric, { roughness: 0.5, clearcoat: 0.35 })
  const legMat = standard(legColor, { roughness: 0.55 })

  const base = mesh(roundedBox(3.3, 0.52, 1.34, 0.12), body, 0, 0.62, 0)
  const back = mesh(roundedBox(3.3, 1.02, 0.3, 0.12), body, 0, 1.32, -0.52)
  g.add(base, back)

  ;[-1.58, 1.58].forEach((x) => {
    g.add(mesh(roundedBox(0.34, 0.78, 1.34, 0.13), body, x, 0.98, 0))
  })

  ;[-1.05, 0, 1.05].forEach((x, i) => {
    g.add(mesh(roundedBox(0.94, 0.22, 1.02, 0.09), cushionMat, x, 0.99, 0.08))
    const backCushion = mesh(roundedBox(0.94, 0.6, 0.2, 0.09), cushionMat, x, 1.32, -0.34)
    backCushion.rotation.x = -0.14 - (i === 1 ? 0.02 : 0)
    g.add(backCushion)
  })

  ;[
    [-1.42, 0.48],
    [1.42, 0.48],
    [-1.42, -0.48],
    [1.42, -0.48],
  ].forEach(([x, z]) => {
    const leg = mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.36, 10), legMat, x, 0.18, z)
    g.add(leg)
  })

  const pillowA = mesh(roundedBox(0.48, 0.48, 0.18, 0.11), physical(PALETTE.terracotta, { roughness: 0.9, clearcoat: 0.05 }), -1.0, 1.3, -0.22)
  pillowA.rotation.z = 0.32
  const pillowB = mesh(roundedBox(0.42, 0.42, 0.16, 0.1), physical(PALETTE.gold, { roughness: 0.85, clearcoat: 0.05 }), 1.05, 1.28, -0.22)
  pillowB.rotation.z = -0.28
  g.add(pillowA, pillowB)

  return g
}

/* -------------------------------- armchair -------------------------------- */

export function createArmchair() {
  const g = new THREE.Group()
  const cream = physical(0xe9dfc9, { roughness: 0.8, clearcoat: 0.1 })
  const wood = standard(PALETTE.woodDark, { roughness: 0.5 })

  g.add(mesh(roundedBox(1.6, 0.5, 1.35, 0.12), cream, 0, 0.58, 0))
  g.add(mesh(roundedBox(1.6, 1.05, 0.28, 0.12), cream, 0, 1.32, -0.5))
  g.add(mesh(roundedBox(1.18, 0.2, 1.02, 0.09), physical(0xf1e8d4, { roughness: 0.85 }), 0, 0.94, 0.1))

  ;[-0.72, 0.72].forEach((x) => {
    g.add(mesh(roundedBox(0.22, 0.82, 1.35, 0.1), cream, x, 1.0, 0))
    const bolster = mesh(roundedBox(0.2, 0.52, 0.2, 0.1), cream, x, 1.28, -0.28)
    bolster.rotation.x = -0.2
    g.add(bolster)
  })

  const pillow = mesh(roundedBox(0.42, 0.42, 0.16, 0.1), physical(PALETTE.terracotta, { roughness: 0.9, clearcoat: 0.05 }), 0.12, 1.22, -0.18)
  pillow.rotation.z = 0.24
  g.add(pillow)

  ;[
    [-0.62, 0.5],
    [0.62, 0.5],
    [-0.62, -0.5],
    [0.62, -0.5],
  ].forEach(([x, z]) => {
    const leg = mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.32, 10), wood, x, 0.16, z)
    leg.rotation.z = x < 0 ? 0.1 : -0.1
    g.add(leg)
  })

  return g
}

/* ------------------------------- floor lamp ------------------------------- */

export function createFloorLamp({ shade = PALETTE.charcoal } = {}) {
  const g = new THREE.Group()
  const metalMat = standard(PALETTE.metal, { roughness: 0.3, metalness: 0.75 })
  const marble = physical(0xf2ede2, { roughness: 0.35, clearcoat: 0.6 })

  g.add(mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.09, 40), marble, 0, 0.045, 0))

  const stemX = -1.05
  const stem = mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.75, 12), metalMat, stemX, 1.375, 0)
  g.add(stem)

  // Arc from the top of the stem over to the shade.
  const arc = mesh(new THREE.TorusGeometry(1.05, 0.03, 10, 48, Math.PI), metalMat, 0, 2.72, 0)
  g.add(arc)

  const shadeMat = standard(shade, { roughness: 0.85 })
  const shadeMesh = mesh(new THREE.CylinderGeometry(0.26, 0.4, 0.44, 32, 1, true), shadeMat, 1.05, 2.42, 0)
  shadeMesh.material.side = THREE.DoubleSide
  shadeMesh.castShadow = false
  g.add(shadeMesh)

  const bulb = mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffe6b0, emissive: 0xffc96b, emissiveIntensity: 1.6 }), 1.05, 2.36, 0)
  g.add(bulb)

  const glow = new THREE.PointLight(0xffd9a0, 5, 9, 2)
  glow.position.set(1.05, 2.28, 0)
  g.add(glow)

  return g
}

/* ------------------------------ side table -------------------------------- */

export function createSideTable({ withVase = true } = {}) {
  const g = new THREE.Group()
  const woodMat = physical(PALETTE.wood, { roughness: 0.45, clearcoat: 0.35 })

  const top = mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.07, 36), woodMat, 0, 0.6, 0)
  g.add(top)

  ;[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((angle) => {
    const leg = mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.6, 10), woodMat, Math.cos(angle) * 0.4, 0.3, Math.sin(angle) * 0.4)
    leg.rotation.z = Math.cos(angle) * 0.16
    leg.rotation.x = -Math.sin(angle) * 0.16
    g.add(leg)
  })

  if (withVase) {
    const points = []
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10
      points.push(new THREE.Vector2(0.1 + Math.sin(t * Math.PI) * 0.14 - t * 0.05, t * 0.42))
    }
    const vase = mesh(new THREE.LatheGeometry(points, 24), physical(PALETTE.terracotta, { roughness: 0.75, clearcoat: 0.15 }), 0, 0.635, 0)
    g.add(vase)

    const stem = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), standard(0x3e7a54, { roughness: 0.9 }), 0.03, 1.0, 0)
    g.add(stem)
    const flower = mesh(new THREE.SphereGeometry(0.07, 12, 10), standard(PALETTE.gold, { roughness: 0.8 }), 0.05, 1.18, 0.02)
    g.add(flower)
  }

  return g
}

/* ---------------------------------- rug ----------------------------------- */

export function createRug({ radius = 2.9, color = 0xe3d7bd } = {}) {
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.05, 56), standard(color, { roughness: 0.95 }))
  rug.position.y = 0.025
  rug.receiveShadow = true
  return rug
}

/* --------------------------------- plant ---------------------------------- */

export function createPlant() {
  const g = new THREE.Group()
  const pot = mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.22, 20), physical(PALETTE.terracotta, { roughness: 0.8 }), 0, 0.11, 0)
  g.add(pot)
  const soil = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16), standard(0x4a3826, { roughness: 1 }), 0, 0.22, 0)
  g.add(soil)
  const leafMat = standard(0x3e7a54, { roughness: 0.9 })
  ;[
    [0, 0.4, 0, 0, 0],
    [0.12, 0.34, 0.05, 0.4, 0.3],
    [-0.1, 0.32, -0.04, -0.5, -0.2],
    [0.04, 0.44, -0.1, 0.2, -0.5],
  ].forEach(([x, y, z, rz, rx]) => {
    const leaf = mesh(new THREE.SphereGeometry(0.13, 10, 8), leafMat, x, y, z)
    leaf.scale.set(0.55, 1.35, 0.25)
    leaf.rotation.z = rz
    leaf.rotation.x = rx
    g.add(leaf)
  })
  return g
}

/* --------------------------------- camera --------------------------------- */

export function createCamera() {
  const g = new THREE.Group()
  const body = physical(PALETTE.charcoal, { roughness: 0.45, clearcoat: 0.3 })
  const dark = physical(0x1d1b18, { roughness: 0.55, clearcoat: 0.2 })
  const metalMat = standard(PALETTE.metal, { roughness: 0.25, metalness: 0.8 })
  const glass = physical(0x24344a, { roughness: 0.05, metalness: 0.4, clearcoat: 1 })

  g.add(mesh(roundedBox(1.5, 0.92, 0.58, 0.1), body, 0, 0.62, 0))
  g.add(mesh(roundedBox(1.5, 0.16, 0.52, 0.06), dark, 0, 1.14, 0))
  g.add(mesh(roundedBox(0.38, 0.72, 0.6, 0.1), dark, -0.62, 0.6, 0.01))

  const lensBody = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.34, 32), dark, 0.1, 0.6, 0.44)
  lensBody.rotation.x = Math.PI / 2
  g.add(lensBody)
  const lensRing = mesh(new THREE.TorusGeometry(0.31, 0.028, 10, 36), metalMat, 0.1, 0.6, 0.62)
  g.add(lensRing)
  const lensGlass = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 32), glass, 0.1, 0.6, 0.63)
  lensGlass.rotation.x = Math.PI / 2
  g.add(lensGlass)
  const innerGlass = mesh(new THREE.SphereGeometry(0.12, 16, 12), physical(0x0e1826, { roughness: 0.02, clearcoat: 1 }), 0.1, 0.6, 0.68)
  g.add(innerGlass)

  const shutter = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 16), physical(PALETTE.terracotta, { roughness: 0.5 }), 0.52, 1.24, 0)
  g.add(shutter)
  const dial = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.09, 20), metalMat, -0.5, 1.24, 0)
  g.add(dial)
  const viewfinder = mesh(roundedBox(0.3, 0.14, 0.14, 0.04), dark, 0.28, 1.24, -0.18)
  g.add(viewfinder)

  return g
}

/* ------------------------------- headphones ------------------------------- */

export function createHeadphones() {
  const g = new THREE.Group()
  const forest = physical(PALETTE.forest, { roughness: 0.6, clearcoat: 0.2 })
  const pad = standard(PALETTE.charcoal, { roughness: 0.95 })
  const gold = standard(PALETTE.gold, { roughness: 0.3, metalness: 0.7 })

  const band = mesh(new THREE.TorusGeometry(0.64, 0.055, 12, 48, Math.PI), forest, 0, 0.7, 0)
  g.add(band)
  const bandPad = mesh(new THREE.TorusGeometry(0.58, 0.05, 10, 32, Math.PI * 0.6), pad, 0, 0.7, 0)
  bandPad.rotation.z = Math.PI * 0.2
  g.add(bandPad)

  ;[-0.64, 0.64].forEach((x) => {
    const slider = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 10), gold, x * 0.94, 0.62, 0)
    g.add(slider)
    const cup = mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.14, 28), forest, x * 0.92, 0.4, 0)
    cup.rotation.z = Math.PI / 2
    g.add(cup)
    const cushion = mesh(new THREE.TorusGeometry(0.22, 0.075, 12, 28), pad, x * 0.9, 0.4, 0)
    cushion.rotation.y = Math.PI / 2
    g.add(cushion)
    const cap = mesh(new THREE.SphereGeometry(0.12, 16, 12), forest, x * 0.95, 0.4, 0)
    cap.scale.set(1, 1, 0.5)
    g.add(cap)
  })

  return g
}

/* ---------------------------------- bike ---------------------------------- */

export function createBike() {
  const g = new THREE.Group()
  const frame = physical(0xf3efe4, { roughness: 0.35, clearcoat: 0.6 })
  const tyre = standard(0x2c2a26, { roughness: 0.95 })
  const rim = standard(PALETTE.metal, { roughness: 0.25, metalness: 0.8 })
  const leather = physical(0x9b6b3f, { roughness: 0.55, clearcoat: 0.3 })
  const accent = standard(PALETTE.terracotta, { roughness: 0.6 })

  const wheel = (cx) => {
    const w = new THREE.Group()
    w.add(mesh(new THREE.TorusGeometry(0.56, 0.055, 12, 40), tyre, cx, 0.62, 0))
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2
      const spoke = tubeBetween(cx + Math.cos(angle) * 0.08, 0.62, 0, cx + Math.cos(angle) * 0.52, 0.62 + Math.sin(angle) * 0.52, 0, 0.008, rim)
      w.add(spoke)
    }
    const hub = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12), rim, cx, 0.62, 0)
    hub.rotation.x = Math.PI / 2
    w.add(hub)
    return w
  }
  g.add(wheel(-1.08))
  g.add(wheel(1.08))

  // Frame diamond
  g.add(tubeBetween(0, 0.56, 0, -1.08, 0.62, 0, 0.04, frame)) // chainstay
  g.add(tubeBetween(0, 0.56, 0, -0.44, 1.22, 0, 0.045, frame)) // seat tube
  g.add(tubeBetween(-0.44, 1.22, 0, -1.08, 0.62, 0, 0.035, frame)) // seat stay
  g.add(tubeBetween(0, 0.56, 0, 0.7, 1.02, 0, 0.05, frame)) // down tube
  g.add(tubeBetween(-0.44, 1.22, 0, 0.74, 1.24, 0, 0.045, frame)) // top tube
  g.add(tubeBetween(0.74, 1.24, 0, 0.68, 1.0, 0, 0.045, frame)) // head tube
  g.add(tubeBetween(0.68, 1.0, 0, 1.08, 0.62, 0, 0.035, accent)) // fork
  g.add(tubeBetween(0.74, 1.24, 0, 0.86, 1.34, 0, 0.035, frame)) // stem

  const bar = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.64, 10), frame, 0.86, 1.36, 0)
  bar.rotation.z = Math.PI / 2
  g.add(bar)
  ;[-0.3, 0.3].forEach((z) => {
    g.add(tubeBetween(0.86, 1.36, z, 1.02, 1.38, z + Math.sign(z) * 0.04, 0.028, frame))
  })

  const saddle = mesh(roundedBox(0.4, 0.08, 0.15, 0.035), leather, -0.47, 1.33, 0)
  g.add(saddle)
  g.add(tubeBetween(-0.44, 1.22, 0, -0.47, 1.3, 0, 0.03, frame))

  const chainring = mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 28), accent, 0, 0.56, 0.09)
  g.add(chainring)
  const crank = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8), frame, 0, 0.56, 0.09)
  crank.rotation.x = Math.PI / 2
  g.add(crank)
  ;[-1, 1].forEach((s) => {
    const pedal = mesh(roundedBox(0.05, 0.14, 0.16, 0.02), tyre, 0 + s * 0.07, 0.56 + s * 0.08, 0.1)
    g.add(pedal)
  })

  return g
}

/* --------------------------------- guitar --------------------------------- */

export function createGuitar() {
  const g = new THREE.Group()
  const bodyMat = physical(0xb5762f, { roughness: 0.3, clearcoat: 0.7 })
  const darkWood = physical(PALETTE.woodDark, { roughness: 0.5, clearcoat: 0.2 })

  const lower = mesh(new THREE.SphereGeometry(0.54, 28, 20), bodyMat, 0, 0.55, 0)
  lower.scale.set(1, 1.06, 0.34)
  const upper = mesh(new THREE.SphereGeometry(0.4, 26, 18), bodyMat, 0, 1.2, 0)
  upper.scale.set(1, 1, 0.34)
  g.add(lower, upper)

  const hole = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 24), standard(0x201a12, { roughness: 1 }), 0, 1.02, 0.15)
  hole.rotation.x = Math.PI / 2
  hole.position.z = 0.152
  g.add(hole)
  const rosette = mesh(new THREE.TorusGeometry(0.2, 0.014, 8, 28), standard(0x3d2c17, { roughness: 0.6 }), 0, 1.02, 0.15)
  g.add(rosette)

  const bridge = mesh(roundedBox(0.3, 0.07, 0.06, 0.02), darkWood, 0, 0.6, 0.17)
  g.add(bridge)

  const neck = mesh(roundedBox(0.1, 1.28, 0.055, 0.02), darkWood, 0, 1.92, 0.01)
  g.add(neck)
  const head = mesh(roundedBox(0.17, 0.3, 0.05, 0.025), bodyMat, 0, 2.62, 0.005)
  head.rotation.x = 0.18
  g.add(head)

  ;[-0.07, 0.07].forEach((x) => {
    const tuner = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.07, 8), standard(PALETTE.gold, { roughness: 0.35, metalness: 0.7 }), x, 2.6, 0.02)
    tuner.rotation.z = Math.PI / 2
    g.add(tuner)
  })

  const stringMat = standard(0xe8e2d2, { roughness: 0.3, metalness: 0.6 })
  ;[-0.036, -0.012, 0.012, 0.036].forEach((x) => {
    g.add(tubeBetween(x, 0.66, 0.2, x * 0.7, 2.5, 0.07, 0.004, stringMat))
  })

  return g
}

/* ---------------------------------- books --------------------------------- */

export function createBooksStack() {
  const g = new THREE.Group()
  const colors = [0xd4653e, 0x2c5c44, 0xe9b95c, 0x6b5b8a, 0x4f7ca0]
  let y = 0.14
  colors.forEach((color, i) => {
    const w = 1.25 - (i % 3) * 0.14
    const d = 0.92 - (i % 2) * 0.12
    const book = mesh(roundedBox(w, 0.26, d, 0.045), physical(color, { roughness: 0.65, clearcoat: 0.15 }), (i % 2 ? -1 : 1) * 0.06, y, 0)
    book.rotation.y = (i - 2) * 0.12
    g.add(book)
    y += 0.28
  })
  const glasses = mesh(new THREE.TorusGeometry(0.14, 0.016, 8, 24), standard(PALETTE.gold, { roughness: 0.3, metalness: 0.7 }), 0.34, y + 0.02, 0.2)
  glasses.rotation.x = Math.PI / 2 - 0.25
  g.add(glasses)
  return g
}

/* ---------------------------------- watch --------------------------------- */

export function createWatch() {
  const g = new THREE.Group()
  const gold = physical(PALETTE.roseGold, { roughness: 0.22, metalness: 0.85, clearcoat: 0.5 })
  const dial = physical(0xfdfbf6, { roughness: 0.35, clearcoat: 0.6 })
  const strapMat = physical(PALETTE.taupe, { roughness: 0.85, clearcoat: 0.05 })

  const caseMesh = mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.14, 40), gold, 0, 0.72, 0)
  caseMesh.rotation.x = Math.PI / 2
  g.add(caseMesh)
  const face = mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.03, 40), dial, 0, 0.72, 0.075)
  face.rotation.x = Math.PI / 2
  g.add(face)

  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2
    const marker = mesh(roundedBox(0.024, 0.07, 0.012, 0.006), standard(0x8a6a2f, { roughness: 0.5, metalness: 0.6 }), Math.sin(angle) * 0.28, 0.72 + Math.cos(angle) * 0.28, 0.095)
    marker.rotation.z = -angle
    g.add(marker)
  }

  const hourHand = mesh(roundedBox(0.035, 0.22, 0.014, 0.005), standard(PALETTE.charcoal, { roughness: 0.6 }), 0.03, 0.79, 0.1)
  hourHand.rotation.z = -0.7
  const minuteHand = mesh(roundedBox(0.026, 0.3, 0.012, 0.005), standard(PALETTE.charcoal, { roughness: 0.6 }), -0.06, 0.77, 0.1)
  minuteHand.rotation.z = 2.6
  g.add(hourHand, minuteHand)

  const crown = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 14), gold, 0.47, 0.72, 0)
  crown.rotation.z = Math.PI / 2
  g.add(crown)

  const strapTop = mesh(roundedBox(0.26, 0.62, 0.075, 0.035), strapMat, 0, 1.16, -0.02)
  strapTop.rotation.x = -0.22
  const strapBottom = mesh(roundedBox(0.26, 0.62, 0.075, 0.035), strapMat, 0, 0.28, -0.02)
  strapBottom.rotation.x = 0.22
  g.add(strapTop, strapBottom)

  return g
}

/* ------------------------------ photo stack ------------------------------- */

export function createPhotoStack() {
  const g = new THREE.Group()
  const shades = [0xe8dcc3, 0xdfcfae, 0xd4bf98, 0xecd9b0, 0xd9c69d, 0xe2d0ab]
  let y = 0.025
  shades.forEach((color, i) => {
    const photo = mesh(roundedBox(1.15, 0.045, 0.86, 0.015), physical(color, { roughness: 0.9, clearcoat: 0.05 }), (i % 2 ? -1 : 1) * 0.07, y, 0)
    photo.rotation.y = (i - 3) * 0.18
    photo.castShadow = false
    g.add(photo)
    y += 0.05
  })
  const topPhoto = mesh(roundedBox(0.95, 0.04, 0.72, 0.015), physical(0xf3ead6, { roughness: 0.9 }), 0.02, y + 0.02, 0)
  topPhoto.rotation.y = 0.14
  topPhoto.castShadow = false
  g.add(topPhoto)
  const print = mesh(roundedBox(0.72, 0.012, 0.5, 0.008), physical(PALETTE.sepia, { roughness: 0.95 }), 0.02, y + 0.045, 0)
  print.rotation.y = 0.14
  print.castShadow = false
  g.add(print)
  return g
}

/* --------------------------------- jacket --------------------------------- */

export function createJacket() {
  const g = new THREE.Group()
  const leather = physical(PALETTE.leather, { roughness: 0.45, clearcoat: 0.6 })
  const standMat = standard(PALETTE.wood, { roughness: 0.5 })

  const torso = mesh(roundedBox(0.92, 1.12, 0.5, 0.18), leather, 0, 1.05, 0)
  g.add(torso)
  ;[-1, 1].forEach((s) => {
    const arm = mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.72, 14), leather, s * 0.52, 1.02, 0)
    arm.rotation.z = s * 0.42
    g.add(arm)
    const cuff = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 12), physical(0x1a1916, { roughness: 0.5 }), s * 0.72, 0.68, 0)
    g.add(cuff)
  })

  const zipper = mesh(roundedBox(0.035, 0.9, 0.02, 0.008), standard(PALETTE.gold, { roughness: 0.3, metalness: 0.75 }), 0, 1.05, 0.25)
  g.add(zipper)
  ;[-1, 1].forEach((s) => {
    const lapel = mesh(roundedBox(0.2, 0.3, 0.03, 0.04), physical(0x1d1b17, { roughness: 0.5, clearcoat: 0.5 }), s * 0.14, 1.52, 0.2)
    lapel.rotation.z = s * 0.5
    lapel.rotation.x = -0.3
    g.add(lapel)
  })
  ;[-1, 1].forEach((s) => {
    const pocketLine = mesh(roundedBox(0.16, 0.02, 0.015, 0.005), standard(PALETTE.gold, { roughness: 0.4, metalness: 0.6 }), s * 0.28, 0.78, 0.24)
    pocketLine.rotation.z = s * 0.15
    g.add(pocketLine)
  })

  const neck = mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.16, 14), standard(0xe8ddc8, { roughness: 0.9 }), 0, 1.7, 0)
  g.add(neck)
  const pole = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 10), standMat, 0, 0.3, 0)
  g.add(pole)
  const foot = mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.05, 24), standMat, 0, 0.025, 0)
  g.add(foot)

  return g
}

/* -------------------------------- gift box -------------------------------- */

export function createGiftBox() {
  const g = new THREE.Group()
  const box = mesh(roundedBox(1.0, 1.0, 1.0, 0.06), physical(0xf3e7cf, { roughness: 0.7 }), 0, 0.5, 0)
  g.add(box)
  const ribbonMat = standard(PALETTE.terracotta, { roughness: 0.55 })
  const ribbonA = mesh(roundedBox(1.04, 1.02, 0.18, 0.02), ribbonMat, 0, 0.5, 0)
  g.add(ribbonA)
  const ribbonB = mesh(roundedBox(0.18, 1.02, 1.04, 0.02), ribbonMat, 0, 0.5, 0)
  g.add(ribbonB)
  const bow = mesh(new THREE.SphereGeometry(0.16, 14, 12), ribbonMat, 0, 1.06, 0)
  bow.scale.set(1.4, 0.7, 1)
  g.add(bow)
  return g
}

/* ------------------------------ hero vignette ----------------------------- */

export function createHeroVignette() {
  const g = new THREE.Group()
  g.add(createRug({ radius: 3.1, color: 0xe3d7bd }))

  const sofa = createSofa({ fabric: PALETTE.forest, velvet: true })
  sofa.position.set(-0.45, 0, -0.45)
  sofa.rotation.y = 0.12
  g.add(sofa)

  const lamp = createFloorLamp()
  lamp.position.set(2.0, 0, 0.55)
  g.add(lamp)

  const table = createSideTable()
  table.position.set(1.85, 0, -1.35)
  g.add(table)

  const plant = createPlant()
  plant.position.set(-2.35, 0, 0.9)
  plant.scale.setScalar(1.25)
  g.add(plant)

  return g
}

/* --------------------------- listing model picker -------------------------- */

export function modelForListing(listing) {
  const text = `${listing.title} ${listing.category}`.toLowerCase()
  const velvet = text.includes('velvet') || text.includes('emerald')

  if (text.includes('chair')) return createArmchair()
  if (text.includes('sofa') || text.includes('couch')) return createSofa({ fabric: velvet ? PALETTE.emerald : PALETTE.tan, velvet })
  if (text.includes('lamp')) return createFloorLamp()
  if (text.includes('camera')) return createCamera()
  if (text.includes('headphone')) return createHeadphones()
  if (text.includes('bike') || text.includes('bicycle')) return createBike()
  if (text.includes('guitar')) return createGuitar()
  if (text.includes('book')) return createBooksStack()
  if (text.includes('watch')) return createWatch()
  if (text.includes('photograph') || text.includes('photo')) return createPhotoStack()
  if (text.includes('jacket') || text.includes('coat')) return createJacket()

  switch (listing.category) {
    case 'Furniture':
      return createArmchair()
    case 'Home & Living':
      return createFloorLamp({ shade: 0x8a8375 })
    case 'Electronics':
      return createHeadphones()
    case 'Fashion':
      return createWatch()
    case 'Books & Music':
      return createBooksStack()
    case 'Sports & Outdoors':
      return createBike()
    case 'Collectibles':
      return createPhotoStack()
    default:
      return createGiftBox()
  }
}
