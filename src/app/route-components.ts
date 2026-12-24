import type { ComponentType } from 'react'

// Both builds use the same routes and layouts. The client defers tools; SSG receives
// synchronous components so generated HTML never needs a streaming reveal script.
export interface DeferredPages {
  ColorList: ComponentType
  ColorDetail: ComponentType
  CompareColors: ComponentType
  SavedColors: ComponentType
  SpaceLibrary: ComponentType
  Visualizer: ComponentType
  SavedScheme: ComponentType
  Calculator: ComponentType
  Contact: ComponentType
  Warranty: ComponentType
  WarrantyDetail: ComponentType
}
