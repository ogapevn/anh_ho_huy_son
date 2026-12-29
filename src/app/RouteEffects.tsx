import { useSite, useContent } from '../content/content-context'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getMetadata } from './metadata'

export function RouteEffects() {
  const site = useSite()
  const content = useContent()

  const { pathname } = useLocation()
  useEffect(() => {
    const metadata = getMetadata(pathname, content)
    document.title = `${metadata.title} | ${site.name}`
    for (const [name, content] of [
      ['description', metadata.description],
      ['robots', metadata.noindex || !site.origin ? 'noindex, nofollow' : 'index, follow'],
    ]) {
      let element = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
      if (!element) {
        element = document.createElement('meta')
        element.name = name
        document.head.append(element)
      }
      element.content = content
    }
    for (const [property, content] of [
      ['og:title', `${metadata.title} | ${site.name}`],
      ['og:description', metadata.description],
    ]) {
      let element = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute('property', property)
        document.head.append(element)
      }
      element.content = content
    }
    const image = document.querySelector<HTMLMetaElement>('meta[property="og:image"]')
    if (image && (!metadata.image || !site.origin)) image.remove()
    else if (metadata.image && site.origin) {
      const element = image || document.createElement('meta')
      element.setAttribute('property', 'og:image')
      element.content = `${site.origin}${metadata.image}`
      if (!image) document.head.append(element)
    }
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (site.origin) {
      const element = canonical || document.createElement('link')
      element.rel = 'canonical'
      element.href = `${site.origin}${pathname}`
      if (!canonical) document.head.append(element)
    }
    const heading = document.querySelector<HTMLElement>('main h1')
    if (heading) heading.tabIndex = -1
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, content, site.name, site.origin])
  return null
}

// A page is ready only after its lazy route has committed, not merely after HTML arrived.
export function PageReady() {
  const location = useLocation()
  useEffect(() => {
    const value = `${location.pathname}${location.search}`
    document.documentElement.dataset.pageReady = value
    return () => {
      if (document.documentElement.dataset.pageReady === value)
        delete document.documentElement.dataset.pageReady
    }
  }, [location.key, location.pathname, location.search])
  return null
}
