export type RegionId = 'coastal' | 'urban' | 'highland'
export type ColorGroup =
  'white-cream' | 'green' | 'orange-earth' | 'blue' | 'grey-neutral' | 'yellow' | 'red-pink'

export interface PaintColor {
  code: string
  name: string
  hex: string
  group: ColorGroup
  collection: RegionId
}

export interface Region {
  id: RegionId
  slug: string
  name: string
  title: string
  image: string
  intro: string
  climate: string
  approach: string
  colorCodes: string[]
}

export interface Story {
  slug: string
  title: string
  subtitle: string
  image: string
  secondaryImage: string
  category: string
  region: RegionId
  paragraphs: { title: string; body: string }[]
  colorCodes: string[]
}

export interface PaintProduct {
  slug: string
  title: string
  subtitle: string
  image: string
  texture: string
  category: string
  description: string
  applications: string[]
  colorCodes: string[]
}

export interface Branch {
  slug: string
  name: string
  province: string
  area: RegionId
  image: string
  description: string
  demonstration: boolean
  address?: string
  phone?: string
  hours?: string
}

export interface PaintZone {
  id: string
  name: string
  path: string
  initialColor: string
}

export interface SpaceTemplate {
  id: string
  name: string
  category: 'exterior' | 'interior'
  image: string
  width: number
  height: number
  zones: PaintZone[]
}

export interface SavedScheme {
  id: string
  name: string
  spaceId: string
  colors: Record<string, string>
  createdAt: string
}
