import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.resetModules()
})
async function remote() {
  vi.stubEnv('VITE_API_URL', 'https://api.example.test')
  vi.resetModules()
  const { RemoteWarrantyService } = await import('../src/features/warranty/service')
  return new RemoteWarrantyService()
}

describe('API boundaries', () => {
  it('reports rate limiting and never interprets an HTTP failure as success', async () => {
    const service = await remote()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 429 })))
    await expect(service.start('0912345678')).rejects.toMatchObject({ status: 429 })
  })
  it('validates returned records before exposing them to the UI', async () => {
    const service = await remote()
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify([{ project: 'incomplete' }]), { status: 200 }),
        ),
    )
    await expect(service.list()).rejects.toThrow('không hợp lệ')
  })
  it('reports network failure without fabricating records', async () => {
    const service = await remote()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))
    await expect(service.list()).rejects.toThrow('Không kết nối được')
  })
  it('uses credentialed requests and encodes record identifiers', async () => {
    const service = await remote()
    const fetch = vi.fn().mockResolvedValue(new Response('{}', { status: 404 }))
    vi.stubGlobal('fetch', fetch)
    await expect(service.detail('../another-id')).rejects.toMatchObject({ status: 404 })
    expect(fetch).toHaveBeenCalledWith(
      'https://api.example.test/warranty/records/..%2Fanother-id',
      expect.objectContaining({ credentials: 'include' }),
    )
  })
})
