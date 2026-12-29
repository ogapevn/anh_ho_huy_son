import { colors, findColor, findSpace } from '../../content/catalog'
import type { PaintColor, SavedScheme, SpaceTemplate } from '../../content/types'
import { isRecord, normalizeSearch } from '../../services/storage'

export const MAX_COMPARE = 4
export const EMPTY_CODES: string[] = []
export const EMPTY_SCHEMES: SavedScheme[] = []

export function validColorCodes(value: unknown, data: PaintColor[] = colors): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= data.length &&
    value.every((code) => typeof code === 'string' && data.some((color) => color.code === code)) &&
    new Set(value).size === value.length
  )
}

export function validSchemes(
  value: unknown,
  data?: { colors: PaintColor[]; spaces: SpaceTemplate[] },
): value is SavedScheme[] {
  return (
    Array.isArray(value) &&
    value.length <= 50 &&
    value.every((item) => {
      if (
        !isRecord(item) ||
        typeof item.id !== 'string' ||
        !/^scheme-[a-z0-9-]{1,64}$/.test(item.id) ||
        typeof item.name !== 'string' ||
        !item.name.trim() ||
        item.name.length > 100 ||
        typeof item.spaceId !== 'string' ||
        typeof item.createdAt !== 'string' ||
        !Number.isFinite(Date.parse(item.createdAt)) ||
        !isRecord(item.colors)
      )
        return false
      const space = data
        ? data.spaces.find((space) => space.id === item.spaceId)
        : findSpace(item.spaceId)
      const assignments = item.colors
      return Boolean(
        space &&
        Object.keys(assignments).length === space.zones.length &&
        space.zones.every((zone) => {
          const code = assignments[zone.id]
          return (
            typeof code === 'string' &&
            (data ? data.colors.some((color) => color.code === code) : Boolean(findColor(code)))
          )
        }),
      )
    }) &&
    new Set(value.map((item) => item.id)).size === value.length
  )
}

export function toggleCompare(
  current: string[],
  code: string,
  data: PaintColor[] = colors,
): { codes: string[]; error?: string } {
  if (current.includes(code)) return { codes: current.filter((item) => item !== code) }
  if (!data.some((color) => color.code === code))
    return { codes: current, error: 'Màu không tồn tại.' }
  if (current.length >= MAX_COMPARE)
    return {
      codes: current,
      error: 'Bạn có thể so sánh tối đa 4 màu. Hãy bỏ một màu trước khi chọn thêm.',
    }
  return { codes: [...current, code] }
}

export function filterColors(data: PaintColor[], query: string, group: string, collection: string) {
  const term = normalizeSearch(query)
  return data.filter(
    (color) =>
      (!term || normalizeSearch(`${color.name} ${color.code}`).includes(term)) &&
      (!group || color.group === group) &&
      (!collection || color.collection === collection),
  )
}

export function parseCompareCodes(value: string | null, data: PaintColor[] = colors) {
  return [
    ...new Set(
      (value || '').split(',').filter((code) => data.some((color) => color.code === code)),
    ),
  ].slice(0, MAX_COMPARE)
}
