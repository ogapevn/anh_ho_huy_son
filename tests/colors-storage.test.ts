import { describe, expect, it } from 'vitest'
import { colors } from '../src/content/catalog'
import {
  filterColors,
  parseCompareCodes,
  toggleCompare,
  validColorCodes,
  validSchemes,
} from '../src/features/colors/logic'
import { normalizeSearch, readStored, writeStored } from '../src/services/storage'

describe('color selection', () => {
  it('searches Vietnamese names without diacritics and combines filters', () => {
    expect(filterColors(colors, 'reu da', '', '')[0]?.code).toBe('MLX-402')
    expect(filterColors(colors, 'reu', 'green', 'coastal')).toHaveLength(0)
    expect(normalizeSearch(' Đất Nung ')).toBe('dat nung')
  })
  it('limits comparisons to four but still allows removing a selected color', () => {
    const selected = colors.slice(0, 4).map((color) => color.code)
    expect(toggleCompare(selected, colors[4].code)).toMatchObject({
      codes: selected,
      error: expect.any(String),
    })
    expect(toggleCompare(selected, selected[0]).codes).toHaveLength(3)
    expect(toggleCompare([], 'BAD').codes).toEqual([])
  })
  it('sanitizes shared comparison URLs', () => {
    expect(parseCompareCodes('BAD,MLX-101,MLX-101,MLX-402')).toEqual(['MLX-101', 'MLX-402'])
    expect(parseCompareCodes(colors.map((item) => item.code).join(','))).toHaveLength(4)
  })
})

describe('versioned local storage', () => {
  it('round trips known colors and rejects corruption and older schemas', () => {
    expect(writeStored(localStorage, 'test', ['MLX-101'])).toBeUndefined()
    expect(readStored(localStorage, 'test', [], validColorCodes).value).toEqual(['MLX-101'])
    localStorage.setItem('test', '{broken')
    expect(readStored(localStorage, 'test', [], validColorCodes).warning).toBeTruthy()
    localStorage.setItem('test', JSON.stringify({ version: 0, value: ['MLX-101'] }))
    expect(readStored(localStorage, 'test', [], validColorCodes).value).toEqual([])
  })
  it('reports denied access and quota errors', () => {
    expect(
      writeStored(
        {
          setItem() {
            throw new Error('quota')
          },
        },
        'test',
        [],
      ),
    ).toBeTruthy()
    expect(
      readStored(
        {
          getItem() {
            throw new Error('blocked')
          },
        },
        'test',
        [],
        validColorCodes,
      ),
    ).toMatchObject({ value: [], warning: expect.any(String) })
  })
  it('rejects unknown, duplicate colors and invalid saved assignments', () => {
    expect(validColorCodes(['BAD'])).toBe(false)
    expect(validColorCodes(['MLX-101', 'MLX-101'])).toBe(false)
    const scheme = {
      id: 'scheme-123',
      name: 'My space',
      spaceId: 'biet-thu-san-vuon',
      createdAt: '2026-12-24T00:00:00Z',
      colors: { main: 'MLX-101', accent: 'MLX-305', column: 'MLX-701' },
    }
    expect(validSchemes([scheme])).toBe(true)
    expect(validSchemes([{ ...scheme, colors: { main: 'MLX-101' } }])).toBe(false)
    expect(validSchemes([{ ...scheme, id: '../../etc' }])).toBe(false)
    expect(validSchemes([scheme, scheme])).toBe(false)
  })
})
