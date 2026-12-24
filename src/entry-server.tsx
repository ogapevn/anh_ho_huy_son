import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import type { DeferredPages } from './app/route-components'
import { ColorList, ColorDetail, CompareColors, SavedColors } from './features/colors/ColorPages'
import { SpaceLibrary, VisualizerRoute, SavedSchemeRoute } from './features/visualizer/Visualizer'
import Calculator from './features/calculator/Calculator'
import Contact from './pages/Contact'
import { WarrantyPage, WarrantyDetail } from './features/warranty/WarrantyPages'
export { getMetadata, prerenderRoutes } from './app/metadata'
export { site } from './content/site'

const serverPages: DeferredPages = {
  ColorList,
  ColorDetail,
  CompareColors,
  SavedColors,
  SpaceLibrary,
  Visualizer: VisualizerRoute,
  SavedScheme: SavedSchemeRoute,
  Calculator,
  Contact,
  Warranty: WarrantyPage,
  WarrantyDetail,
}

export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <App pages={serverPages} />
    </StaticRouter>,
  )
}
