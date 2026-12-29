/* oxlint-disable react/only-export-components -- Application entrypoint mounts the isolated preview and public routers. */
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { clientPages } from './app/client-pages'
import './styles/global.css'
import './styles/interactions.css'

const root = document.getElementById('root')
if (!root) throw new Error('Application root not found')
const Preview = lazy(() => import('./app/AdminPreview'))
const isPreview = window.location.pathname === '/admin/preview'
const application = isPreview ? (
  <StrictMode>
    <Suspense fallback={<p>Đang mở bản xem trước…</p>}>
      <Preview />
    </Suspense>
  </StrictMode>
) : (
  <StrictMode>
    <BrowserRouter>
      <App pages={clientPages} />
    </BrowserRouter>
  </StrictMode>
)
let editingRequested =
  window.location.pathname === '/admin' ||
  new URLSearchParams(window.location.search).get('edit') === '1'
try {
  editingRequested ||= sessionStorage.getItem('minolux.inline-editor') === '1'
} catch {
  /* Explicit editor URL works without storage. */
}
const path = window.location.pathname.replace(/\/$/, '') || '/'
// Query-dependent and private routes cannot reuse a different static snapshot.
if (
  !editingRequested &&
  root.hasChildNodes() &&
  root.dataset.route === path &&
  !window.location.search
)
  hydrateRoot(root, application)
else createRoot(root).render(application)
