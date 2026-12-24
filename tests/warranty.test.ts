import { beforeEach, describe, expect, it } from 'vitest'
import { DEMO_OTP, DemoWarrantyService, validPhone } from '../src/features/warranty/service'

describe('explicit warranty demonstration', () => {
  let now: number
  let service: DemoWarrantyService
  beforeEach(() => {
    now = 1000
    service = new DemoWarrantyService(() => now)
  })
  it('validates phone numbers and denies access before verification', async () => {
    expect(validPhone('0912345678')).toBe(true)
    expect(validPhone('+84912345678')).toBe(true)
    expect(validPhone('123')).toBe(false)
    await expect(service.start('123')).rejects.toThrow()
    await expect(service.list()).rejects.toMatchObject({ status: 401 })
    await expect(service.detail('DEMO-BH-001')).rejects.toMatchObject({ status: 401 })
  })
  it('limits resend, expires challenges and rejects reuse', async () => {
    const challenge = await service.start('0912345678')
    await expect(service.start('0912345678')).rejects.toMatchObject({ status: 429 })
    await service.verify(challenge.id, DEMO_OTP)
    await expect(service.verify(challenge.id, DEMO_OTP)).rejects.toThrow()
    now += 120_001
    const expired = await service.start('0912345678')
    now += 120_001
    await expect(service.verify(expired.id, DEMO_OTP)).rejects.toMatchObject({ status: 410 })
  })
  it('blocks verification after five failed attempts', async () => {
    const challenge = await service.start('0912345678')
    for (let attempt = 0; attempt < 5; attempt++)
      await expect(service.verify(challenge.id, '000000')).rejects.toMatchObject({ status: 400 })
    await expect(service.verify(challenge.id, DEMO_OTP)).rejects.toMatchObject({ status: 429 })
  })
  it('checks every record lookup and expires sessions', async () => {
    const challenge = await service.start('0912345678')
    await service.verify(challenge.id, DEMO_OTP)
    expect(await service.list()).toHaveLength(2)
    await expect(service.detail('someone-elses-id')).rejects.toMatchObject({ status: 404 })
    expect((await service.detail('DEMO-BH-001')).project).toContain('minh họa')
    now += 15 * 60_000
    await expect(service.list()).rejects.toMatchObject({ status: 401 })
  })
  it('clears access on logout', async () => {
    const challenge = await service.start('0912345678')
    await service.verify(challenge.id, DEMO_OTP)
    await service.logout()
    await expect(service.list()).rejects.toMatchObject({ status: 401 })
  })
})
