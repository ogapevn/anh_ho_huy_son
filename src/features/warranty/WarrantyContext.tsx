import { useSite } from '../../content/content-context'
import { useEffect, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { DemoWarrantyService, RemoteWarrantyService } from './service'
import type { WarrantyService } from './service'
import { WarrantyContext } from './warranty-context'

export function WarrantyProvider({ children }: PropsWithChildren) {
  const site = useSite()

  const [service] = useState<WarrantyService>(() =>
    site.apiUrl ? new RemoteWarrantyService() : new DemoWarrantyService(),
  )
  const [expiresAt, authenticate] = useState(0)
  useEffect(() => {
    if (!expiresAt) return
    const timeout = setTimeout(() => authenticate(0), Math.max(0, expiresAt - Date.now()))
    return () => clearTimeout(timeout)
  }, [expiresAt])
  return (
    <WarrantyContext
      value={{
        service,
        expiresAt,
        authenticate,
        signOut: async () => {
          try {
            await service.logout()
          } finally {
            authenticate(0)
          }
        },
      }}
    >
      {children}
    </WarrantyContext>
  )
}
