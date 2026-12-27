// Downloads the demo product photos into frontend/public/items.
// Runs automatically after `npm install` and skips photos that already exist.
import { mkdir, writeFile, access } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const PHOTOS = [
  ['chair.jpg', 'photo-1567538096630-e0c55bd6374c'],
  ['camera.jpg', 'photo-1516035069371-29a1b244cc32'],
  ['lamp.jpg', 'photo-1507473885765-e6ed057f782c'],
  ['bike.jpg', 'photo-1485965120184-e220f721d03e'],
  ['vinyl.jpg', 'photo-1461360370896-922624d12aa1'],
  ['watch.jpg', 'photo-1524592094714-0f0654e20314'],
  ['guitar.jpg', 'photo-1510915361894-db8b60106cb1'],
  ['books.jpg', 'photo-1512820790803-83ca734da794'],
  ['headphones.jpg', 'photo-1505740420928-5e560c06d30e'],
  ['jacket.jpg', 'photo-1551028719-00167b16eac5'],
  ['sofa.jpg', 'photo-1555041469-a586c61ea9bc'],
  ['leather-sofa.jpg', 'photo-1578500494198-246f612d3b3d'],
]

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outputDir = path.join(frontendRoot, 'public', 'items')

async function exists(file) {
  try {
    await access(file)
    return true
  } catch {
    return false
  }
}

await mkdir(outputDir, { recursive: true })
let downloaded = 0
let skipped = 0

for (const [name, id] of PHOTOS) {
  const target = path.join(outputDir, name)
  if (await exists(target)) {
    skipped += 1
    continue
  }

  const url = `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=82&fm=jpg`
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    await writeFile(target, Buffer.from(await response.arrayBuffer()))
    downloaded += 1
    console.log(`Downloaded ${name}`)
  } catch (error) {
    console.warn(`Could not download ${name}: ${error.message}`)
  }
}

console.log(`Product photos ready: ${downloaded} downloaded, ${skipped} already present.`)
