import { useCallback, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Admin from '../admin/Admin'
import { PublicApp } from '../../App'
import type { DeferredPages } from '../../app/route-components'
export default function InlineEditor({ pages }: { pages: DeferredPages }) {
  const navigate = useNavigate()
  const location = useLocation()
  const ready = useCallback(() => {
    try {
      sessionStorage.setItem('minolux.inline-editor', '1')
    } catch {
      /* Editing remains available on this page if storage is blocked. */
    }
    if (location.pathname === '/admin') navigate('/', { replace: true })
  }, [location.pathname, navigate])
  const exit = () => {
    try {
      sessionStorage.removeItem('minolux.inline-editor')
    } catch {
      /* No persisted flag to clear. */
    }
    navigate(location.pathname === '/admin' ? '/' : location.pathname, { replace: true })
  }
  useEffect(() => {
    document.documentElement.dataset.cmsEditing = 'true'
    return () => {
      delete document.documentElement.dataset.cmsEditing
    }
  }, [])
  return (
    <Admin
      mode="inline"
      onInlineReady={ready}
      onInlineExit={exit}
      renderWebsite={() => <PublicApp pages={pages} />}
    />
  )
}
