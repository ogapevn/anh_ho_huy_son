import { createContext, useContext } from 'react'
import type { WarrantyService } from './service'

export interface WarrantyContextValue {
  service: WarrantyService
  expiresAt: number
  authenticate: (expiresAt: number) => void
  signOut: () => Promise<void>
}
export const WarrantyContext = createContext<WarrantyContextValue | undefined>(undefined)
export function useWarranty() {
  const value = useContext(WarrantyContext)
  if (!value) throw new Error('WarrantyProvider is missing')
  return value
}
