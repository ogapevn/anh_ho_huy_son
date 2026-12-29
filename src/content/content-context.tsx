/* oxlint-disable react/only-export-components -- Context hooks and provider intentionally share one content boundary. */
import { createContext, useContext, useCallback } from 'react'
import type { PropsWithChildren } from 'react'
import { defaultContent } from './managed-content'
import type { ManagedContent } from './managed-schema'
import { site as configuredSite } from './site'
import imageManifest from './image-manifest.json' with { type: 'json' }

const ContentContext = createContext<ManagedContent>(defaultContent)
const ImagePreviewContext = createContext<Record<string, string>>({})
const PreviewContext = createContext(false)
export function ContentProvider({
  content,
  images = {},
  preview = false,
  children,
}: PropsWithChildren<{
  content: ManagedContent
  images?: Record<string, string>
  preview?: boolean
}>) {
  return (
    <ContentContext value={content}>
      <ImagePreviewContext value={images}>
        <PreviewContext value={preview}>{children}</PreviewContext>
      </ImagePreviewContext>
    </ContentContext>
  )
}
export const useContent = () => useContext(ContentContext)
export const useContentPreview = () => useContext(PreviewContext)
export const copyText = (key: string) => defaultContent.copy[key] ?? ''
export function useCopy() {
  const { copy } = useContent()
  return useCallback((key: string) => copy[key] ?? '', [copy])
}
export function useSite() {
  const { site } = useContent()
  const preview = useContentPreview()
  return {
    ...configuredSite,
    ...site,
    contactEmail: site.contactEmail ?? configuredSite.contactEmail,
    contactPhone: site.contactPhone ?? configuredSite.contactPhone,
    contactAddress: site.contactAddress ?? configuredSite.contactAddress,
    apiUrl: preview ? '' : configuredSite.apiUrl,
  }
}
export function useHero() {
  return useContent().hero
}
export function useCatalog() {
  const { catalog, media } = useContent()
  const previews = useContext(ImagePreviewContext)
  const imageInfo = (name: string) => {
    const file = name.includes('.') ? name : `${name}.jpg`
    const metadata = media[file]
    const optimized: Record<
      string,
      { src: string; srcSet: string; width: number; height: number }
    > = imageManifest
    if (!metadata)
      return {
        src: '/images/optimized/visualizer-villa-512.webp',
        srcSet: '',
        width: 512,
        height: 279,
      }
    return {
      src: previews[file] ?? optimized[file]?.src ?? `/images/${file}`,
      srcSet: previews[file] ? '' : (optimized[file]?.srcSet ?? ''),
      width: metadata.width,
      height: metadata.height,
    }
  }
  return {
    ...catalog,
    imageInfo,
    imageUrl: (name: string) => imageInfo(name).src,
    findColor: (code: string) => catalog.colors.find((color) => color.code === code),
    findSpace: (id: string) => catalog.spaces.find((space) => space.id === id),
  }
}
