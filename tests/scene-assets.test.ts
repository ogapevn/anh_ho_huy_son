import { describe, expect, it } from 'vitest'
import { findColor, imageInfo, spaces } from '../src/content/catalog'

describe('prepared paint scenes', () => {
  it('keeps mask coordinates aligned with the actual image dimensions and known colors', () => {
    for (const space of spaces) {
      const image = imageInfo(space.image)
      expect({ width: image.width, height: image.height }, space.id).toEqual({
        width: space.width,
        height: space.height,
      })
      expect(new Set(space.zones.map((zone) => zone.id)).size, space.id).toBe(space.zones.length)
      for (const zone of space.zones) expect(findColor(zone.initialColor), space.id).toBeDefined()
    }
  })
})
