import { lazy } from 'react'
import type { DeferredPages } from './route-components'

const ColorList = lazy(() =>
  import('../features/colors/ColorPages').then((module) => ({ default: module.ColorList })),
)
const ColorDetail = lazy(() =>
  import('../features/colors/ColorPages').then((module) => ({ default: module.ColorDetail })),
)
const CompareColors = lazy(() =>
  import('../features/colors/ColorPages').then((module) => ({ default: module.CompareColors })),
)
const SavedColors = lazy(() =>
  import('../features/colors/ColorPages').then((module) => ({ default: module.SavedColors })),
)
const SpaceLibrary = lazy(() =>
  import('../features/visualizer/Visualizer').then((module) => ({ default: module.SpaceLibrary })),
)
const Visualizer = lazy(() =>
  import('../features/visualizer/Visualizer').then((module) => ({
    default: module.VisualizerRoute,
  })),
)
const SavedScheme = lazy(() =>
  import('../features/visualizer/Visualizer').then((module) => ({
    default: module.SavedSchemeRoute,
  })),
)
const Calculator = lazy(() => import('../features/calculator/Calculator'))
const Contact = lazy(() => import('../pages/Contact'))
const Warranty = lazy(() =>
  import('../features/warranty/WarrantyPages').then((module) => ({ default: module.WarrantyPage })),
)
const WarrantyDetail = lazy(() =>
  import('../features/warranty/WarrantyPages').then((module) => ({
    default: module.WarrantyDetail,
  })),
)

const clientPages: DeferredPages = {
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
}

export { clientPages }
