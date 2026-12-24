/* oxlint-disable react/set-state-in-effect -- Browser storage must synchronize after SSR hydration, and failed writes update the visible warning. */
import { startTransition, useEffect, useState } from 'react'
import { readStored, writeStored } from './storage'

export function usePersistentState<T>(
  key: string,
  initial: T,
  valid: (value: unknown) => value is T,
) {
  const [value, setValue] = useState<T>(initial)
  const [ready, setReady] = useState(false)
  const [warning, setWarning] = useState<string>()
  useEffect(() => {
    try {
      const stored = readStored(window.localStorage, key, initial, valid)
      startTransition(() => {
        setValue(stored.value)
        setWarning(stored.warning)
      })
    } catch {
      setWarning('Trình duyệt đang chặn lưu trữ. Lựa chọn chỉ được giữ trong phiên này.')
    }
    startTransition(() => setReady(true))
    // The schema and initial value are stable module-level declarations.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  useEffect(() => {
    if (!ready) return
    try {
      const error = writeStored(window.localStorage, key, value)
      if (error) setWarning(error)
    } catch {
      setWarning('Không thể lưu dữ liệu trên thiết bị này.')
    }
  }, [key, ready, value])
  return { value, setValue, ready, warning }
}
