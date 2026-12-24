import { useState } from 'react'
import type { PropsWithChildren } from 'react'
import {
  EMPTY_CODES,
  EMPTY_SCHEMES,
  toggleCompare,
  validColorCodes,
  validSchemes,
} from '../features/colors/logic'
import { usePersistentState } from '../services/usePersistentState'
import { writeStored } from '../services/storage'
import { PreferencesContext } from './preferences-context'
import type { Preferences } from './preferences-context'

export function PreferencesProvider({ children }: PropsWithChildren) {
  const favorites = usePersistentState('minolux.favorites', EMPTY_CODES, validColorCodes)
  const schemes = usePersistentState('minolux.schemes', EMPTY_SCHEMES, validSchemes)
  const [compare, setCompare] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [hiddenWarning, setHiddenWarning] = useState('')
  const warning = favorites.warning || schemes.warning
  const visibleWarning = warning !== hiddenWarning ? warning : ''
  const value: Preferences = {
    favorites: favorites.value,
    schemes: schemes.value,
    compare,
    ready: favorites.ready && schemes.ready,
    toggleFavorite: (code) =>
      favorites.setValue((current) =>
        current.includes(code) ? current.filter((item) => item !== code) : [...current, code],
      ),
    toggleComparison: (code) => {
      const next = toggleCompare(compare, code)
      setCompare(next.codes)
      if (next.error) setNotice(next.error)
    },
    clearComparison: () => setCompare([]),
    saveScheme: (scheme) => {
      const next = [scheme, ...schemes.value.filter((item) => item.id !== scheme.id)].slice(0, 50)
      schemes.setValue(next)
      try {
        setNotice(
          writeStored(window.localStorage, 'minolux.schemes', next) ||
            'Đã lưu phương án trên thiết bị này.',
        )
      } catch {
        setNotice('Phương án chỉ được giữ trong phiên này vì trình duyệt đang chặn lưu trữ.')
      }
    },
    removeScheme: (id) => schemes.setValue((current) => current.filter((item) => item.id !== id)),
    notify: setNotice,
  }
  return (
    <PreferencesContext value={value}>
      {children}
      {(notice || visibleWarning) && (
        <div className="notification" role="status">
          <span>{notice || visibleWarning}</span>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => {
              setNotice('')
              setHiddenWarning(warning || '')
            }}
          >
            ×
          </button>
        </div>
      )}
    </PreferencesContext>
  )
}
