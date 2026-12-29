import { useContent } from './content-context'
import { styleSheet } from '../features/editor/bindings'
export function ContentStyles() {
  const { appearance } = useContent()
  return <style data-cms-styles>{styleSheet(appearance)}</style>
}
