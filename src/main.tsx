import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { clientPages } from './app/client-pages'
import './styles/global.css'
import './styles/interactions.css'

const root = document.getElementById('root')
if (!root) throw new Error('Application root not found')
const application = (
  <StrictMode>
    <BrowserRouter>
      <App pages={clientPages} />
    </BrowserRouter>
  </StrictMode>
)
const path = window.location.pathname.replace(/\/$/, '') || '/'
// Query-dependent and private routes cannot reuse a different static snapshot.
if (root.hasChildNodes() && root.dataset.route === path && !window.location.search)
  hydrateRoot(root, application)
else createRoot(root).render(application)
