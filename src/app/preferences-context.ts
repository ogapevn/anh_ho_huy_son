import { createContext, useContext } from 'react'
import type { SavedScheme } from '../content/types'

export interface Preferences {
  favorites: string[]
  compare: string[]
  schemes: SavedScheme[]
  ready: boolean
  toggleFavorite: (code: string) => void
  toggleComparison: (code: string) => void
  clearComparison: () => void
  saveScheme: (scheme: SavedScheme) => void
  removeScheme: (id: string) => void
  notify: (message: string) => void
}
export const PreferencesContext = createContext<Preferences | undefined>(undefined)
export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('PreferencesProvider is missing')
  return context
}
