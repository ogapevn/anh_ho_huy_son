import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

if (typeof window !== 'undefined')
  Object.defineProperty(window, 'scrollTo', { value: vi.fn(), writable: true })
afterEach(() => {
  if (typeof window !== 'undefined') {
    cleanup()
    window.localStorage.clear()
  }
})
