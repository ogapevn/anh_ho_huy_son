import { describe, expect, it } from 'vitest'
import { calculatePaint, defaultInput } from '../src/features/calculator/logic'

describe('paint estimates', () => {
  it('uses coverage per coat and rounds packages up without rounding the quantity first', () => {
    const result = calculatePaint({ ...defaultInput, wastePercent: 0 })
    expect(result.wallArea).toBe(100)
    expect(result.materials[0]).toMatchObject({ quantity: 10, packages: 1 })
    expect(result.materials[1]).toMatchObject({ quantity: 20, packages: 2 })
  })
  it('separates wall and ceiling areas, subtracts openings only from walls', () => {
    const result = calculatePaint({
      ...defaultInput,
      mode: 'floor',
      area: 80,
      floors: 2,
      wallFactor: 3.5,
      openings: 60,
      ceiling: true,
      wastePercent: 0,
    })
    expect(result.wallArea).toBe(500)
    expect(result.ceilingArea).toBe(160)
    expect(result.materials.map((item) => item.quantity)).toEqual([66, 100, 32])
  })
  it('applies a whole-system putty rate once, independent of finish coat count', () => {
    const result = calculatePaint({ ...defaultInput, putty: true, coats: 3, wastePercent: 0 })
    expect(result.materials[0]).toMatchObject({
      quantity: 120,
      unit: 'kg',
      packages: 3,
      packageName: 'bao',
    })
  })
  it('does not add a ceiling when direct wall area is entered', () => {
    expect(calculatePaint({ ...defaultInput, ceiling: true }).ceilingArea).toBe(0)
  })
  it.each([
    { area: 0 },
    { area: -1 },
    { area: Number.NaN },
    { coverage: 0 },
    { coverage: Number.POSITIVE_INFINITY },
    { coats: 1.5 },
    { coats: 11 },
    { wastePercent: 101 },
    { openings: 100 },
    { openings: -1 },
    { packageLiters: 0 },
    { mode: 'floor' as const, floors: 1.5 },
    { putty: true, bagKg: 0 },
    { coverage: 1e-300 },
  ])('rejects invalid or unbounded input %o', (invalid) => {
    expect(() => calculatePaint({ ...defaultInput, ...invalid })).toThrow()
  })
})
