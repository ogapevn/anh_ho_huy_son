import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { prerenderRouting } from './build/prerender-routing.ts'

export default defineConfig({
  appType: 'mpa',
  plugins: [react(), prerenderRouting()],
  build: { manifest: true },
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
  test: {
    environment: 'jsdom',
    execArgv: ['--no-experimental-webstorage'],
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    restoreMocks: true,
  },
})
