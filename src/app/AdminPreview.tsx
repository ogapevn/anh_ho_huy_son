import { useEffect, useState } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { PublicApp } from '../App'
import { clientPages } from './client-pages'
import { ContentProvider } from '../content/content-context'
import { contentSchema } from '../content/managed-schema'
import type { ManagedContent } from '../content/managed-schema'
import { isRecord } from '../services/storage'

export default function AdminPreview() {
  const [snapshot, setSnapshot] = useState<{
    content: ManagedContent
    images: Record<string, string>
    path: string
  }>()
  useEffect(() => {
    const nonce = new URLSearchParams(location.search).get('nonce')
    if (!nonce || window.parent === window) return
    const receive = (event: MessageEvent<unknown>) => {
      if (
        event.origin !== location.origin ||
        event.source !== window.parent ||
        !isRecord(event.data) ||
        event.data.type !== 'minolux-admin-preview' ||
        event.data.nonce !== nonce
      )
        return
      const parsed = contentSchema.safeParse(event.data.content)
      if (!parsed.success) return
      const images: Record<string, string> = {}
      if (isRecord(event.data.images))
        for (const [name, url] of Object.entries(event.data.images))
          if (
            Object.hasOwn(parsed.data.media, name) &&
            typeof url === 'string' &&
            url.startsWith(`blob:${location.origin}/`)
          )
            images[name] = url
      const path =
        typeof event.data.path === 'string' &&
        /^\/(?!\/|admin)/.test(event.data.path) &&
        !/[\\\s]/.test(event.data.path)
          ? event.data.path
          : '/'
      setSnapshot({ content: parsed.data, images, path })
    }
    window.addEventListener('message', receive)
    window.parent.postMessage({ type: 'minolux-preview-ready', nonce }, location.origin)
    return () => window.removeEventListener('message', receive)
  }, [])
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest('a') : null
      if (!target) return
      try {
        const url = new URL(target.href, location.origin)
        if (
          url.origin !== location.origin ||
          url.pathname === '/admin' ||
          url.pathname.startsWith('/admin/') ||
          target.hasAttribute('download')
        ) {
          event.preventDefault()
          event.stopImmediatePropagation()
        }
      } catch {
        event.preventDefault()
        event.stopImmediatePropagation()
      }
    }
    const submit = (event: Event) => {
      const form = event.target
      if (
        form instanceof HTMLFormElement &&
        form.action &&
        new URL(form.action, location.origin).origin !== location.origin
      ) {
        event.preventDefault()
        event.stopImmediatePropagation()
      }
    }
    document.addEventListener('click', click, true)
    document.addEventListener('submit', submit, true)
    return () => {
      document.removeEventListener('click', click, true)
      document.removeEventListener('submit', submit, true)
    }
  }, [])
  if (!snapshot)
    return (
      <p role="status" style={{ padding: 32 }}>
        Đang chờ nội dung xem trước từ trang quản trị…
      </p>
    )
  return (
    <ContentProvider content={snapshot.content} images={snapshot.images} preview>
      <MemoryRouter key={snapshot.path} initialEntries={[snapshot.path]}>
        <PublicApp pages={clientPages} />
      </MemoryRouter>
    </ContentProvider>
  )
}
