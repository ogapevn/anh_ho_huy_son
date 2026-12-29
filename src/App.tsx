import { lazy, Suspense } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { PreferencesProvider } from './app/Preferences'
import { PageReady, RouteEffects } from './app/RouteEffects'
import { ErrorBoundary } from './app/ErrorBoundary'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { WarrantyProvider } from './features/warranty/WarrantyContext'
import Home from './pages/Home'
import {
  About,
  NotFound,
  Privacy,
  ProductDetail,
  ProductIndex,
  RegionDetail,
  RegionIndex,
  Search,
  StoryDetail,
  StoryIndex,
} from './pages/ContentPages'
import { BranchDetail, Branches } from './pages/Branches'
import type { DeferredPages } from './app/route-components'
import { ContentStyles } from './content/ContentStyles'

const Admin = lazy(() => import('./features/admin/Admin'))
const InlineEditor = lazy(() => import('./features/editor/InlineEditor'))
export default function App({ pages }: { pages: DeferredPages }) {
  const location = useLocation()
  if (location.pathname === '/admin/content')
    return (
      <ErrorBoundary>
        <Suspense fallback={<p role="status">Đang mở quản trị…</p>}>
          <Admin />
        </Suspense>
      </ErrorBoundary>
    )
  let remembered = false
  try {
    remembered =
      typeof window !== 'undefined' &&
      window.sessionStorage.getItem('minolux.inline-editor') === '1'
  } catch {
    /* Storage can be blocked; explicit edit URL remains available. */
  }
  const editing =
    location.pathname === '/admin' ||
    new URLSearchParams(location.search).get('edit') === '1' ||
    remembered
  if (editing)
    return (
      <ErrorBoundary>
        <Suspense fallback={<p role="status">Đang mở chế độ sửa trực tiếp…</p>}>
          <InlineEditor pages={pages} />
        </Suspense>
      </ErrorBoundary>
    )
  return <PublicApp pages={pages} />
}
export function PublicApp({ pages }: { pages: DeferredPages }) {
  const route = useLocation()
  const {
    ColorList,
    ColorDetail,
    CompareColors,
    SavedColors,
    SpaceLibrary,
    Visualizer,
    SavedScheme,
    Calculator,
    Contact,
    Warranty,
    WarrantyDetail,
  } = pages
  return (
    <ErrorBoundary>
      <ContentStyles />
      <PreferencesProvider>
        <WarrantyProvider>
          <RouteEffects />
          <Header />
          <main id="main" data-cms-route={route.pathname}>
            <Suspense
              fallback={
                <div className="container loading-page" role="status">
                  <span />
                  Đang mở câu chuyện…
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/vung-mien" element={<RegionIndex />} />
                <Route path="/vung-mien/:slug" element={<RegionDetail />} />
                <Route path="/cau-chuyen" element={<StoryIndex />} />
                <Route path="/cau-chuyen/:slug" element={<StoryDetail />} />
                <Route path="/san-pham" element={<ProductIndex />} />
                <Route path="/san-pham/:slug" element={<ProductDetail />} />
                <Route path="/bang-mau" element={<ColorList />} />
                <Route path="/bang-mau/so-sanh" element={<CompareColors />} />
                <Route path="/bang-mau/:code" element={<ColorDetail />} />
                <Route path="/mau-da-luu" element={<SavedColors />} />
                <Route path="/phoi-mau" element={<SpaceLibrary />} />
                <Route path="/phoi-mau/khong-gian/:id" element={<Visualizer />} />
                <Route path="/phoi-mau/phuong-an/:id" element={<SavedScheme />} />
                <Route path="/tinh-luong-son" element={<Calculator />} />
                <Route path="/chi-nhanh" element={<Branches />} />
                <Route path="/chi-nhanh/:slug" element={<BranchDetail />} />
                <Route path="/bao-hanh" element={<Warranty />} />
                <Route path="/bao-hanh/phieu/:id" element={<WarrantyDetail />} />
                <Route path="/ve-minolux" element={<About />} />
                <Route path="/lien-he" element={<Contact />} />
                <Route path="/chinh-sach-bao-mat" element={<Privacy />} />
                <Route path="/tim-kiem" element={<Search />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <PageReady />
            </Suspense>
          </main>
          <Footer />
        </WarrantyProvider>
      </PreferencesProvider>
    </ErrorBoundary>
  )
}
