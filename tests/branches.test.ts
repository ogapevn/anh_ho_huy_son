import { describe, expect, it } from 'vitest'
import { branches } from '../src/content/catalog'
import { isBranch } from '../src/features/branches/useBranches'

describe('branch API records', () => {
  it('accepts the supplied schema and optional verified contact fields', () => {
    expect(isBranch(branches[0])).toBe(true)
    expect(
      isBranch({
        ...branches[0],
        demonstration: false,
        address: 'Địa chỉ kiểm thử',
        phone: '0912345678',
        hours: '08:00–17:00',
      }),
    ).toBe(true)
  })
  it('rejects unknown image paths, invalid slugs and malformed contact fields', () => {
    expect(isBranch({ ...branches[0], image: '../../private' })).toBe(false)
    expect(isBranch({ ...branches[0], slug: '../another-branch' })).toBe(false)
    expect(isBranch({ ...branches[0], phone: 123 })).toBe(false)
    expect(isBranch({ ...branches[0], area: 'unknown' })).toBe(false)
  })
})
