import { Armchair, Bike, BookOpen, Camera, Gem, Lamp, Package, Shirt } from 'lucide-react'

export const CATEGORY_META = {
  Furniture: { icon: Armchair, tone: 'sage', note: 'Statement pieces' },
  Electronics: { icon: Camera, tone: 'sky', note: 'Smart finds' },
  Fashion: { icon: Shirt, tone: 'rose', note: 'Wear again' },
  'Home & Living': { icon: Lamp, tone: 'sand', note: 'Cozy corners' },
  'Books & Music': { icon: BookOpen, tone: 'lavender', note: 'Stories to keep' },
  'Sports & Outdoors': { icon: Bike, tone: 'mint', note: 'Move more' },
  Collectibles: { icon: Gem, tone: 'butter', note: 'Little treasures' },
  Other: { icon: Package, tone: 'stone', note: 'Everything else' },
}
