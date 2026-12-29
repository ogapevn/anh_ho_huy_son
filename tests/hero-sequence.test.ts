import { describe, expect, it } from 'vitest'
import { heroCategories, heroSlides } from '../src/content/home-hero'
import { imageInfo } from '../src/content/catalog'
import { heroBucketAtStep, heroStepForIndex } from '../src/features/home/hero-sequence'

describe('home hero product sequence', () => {
  it('shows every official bucket within two scene loops and keeps the correct range', () => {
    const seen = new Set<string>()
    for (let step = 0; step < heroSlides.length * 2; step++) {
      const bucket = heroBucketAtStep(step)
      const category = heroCategories[heroSlides[step % heroSlides.length].category]
      expect(category.buckets).toContain(bucket)
      expect(imageInfo(bucket.image).src).toContain('/images/optimized/minolux-bucket-')
      seen.add(bucket.image)
    }
    expect(seen.size).toBe(14)
    expect(heroBucketAtStep(0).image).toBe('minolux-bucket-786.webp')
    expect(heroBucketAtStep(12).image).toBe('minolux-bucket-832.webp')
    expect(heroBucketAtStep(18).image).toBe('minolux-bucket-815.webp')
  })

  it('preserves product position when moving backward and forward across the scene loop', () => {
    expect(heroStepForIndex(11, 0)).toBe(12)
    expect(heroStepForIndex(12, 11)).toBe(11)
    expect(heroStepForIndex(0, 11)).toBe(-1)
    expect(heroStepForIndex(-1, 0)).toBe(0)
    expect(heroBucketAtStep(-1).name).toContain('Premium Bitum')
    expect(heroStepForIndex(0, 0)).toBe(0)
    expect(heroStepForIndex(0, 9)).toBe(-3)
  })
})
