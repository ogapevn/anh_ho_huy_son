import imageManifest from './image-manifest.json' with { type: 'json' }
import { defaultContent } from './managed-content'
export const { colors, colorGroups, regions, stories, products, branches, spaces } =
  defaultContent.catalog
const imageMetadata: Record<
  string,
  { src: string; srcSet: string; width: number; height: number }
> = imageManifest
export function imageInfo(name: string) {
  const file = name.includes('.') ? name : `${name}.jpg`
  return imageMetadata[file] || { src: `/images/${file}`, srcSet: '', width: 512, height: 300 }
}
export const imageUrl = (name: string) => imageInfo(name).src
export const findColor = (code: string) => colors.find((color) => color.code === code)
export const findSpace = (id: string) => spaces.find((space) => space.id === id)
