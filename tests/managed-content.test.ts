import { describe, expect, it } from 'vitest'
import { defaultContent } from '../src/content/managed-content'
import { contentSchema } from '../src/content/managed-schema'

describe('managed website content', () => {
  it.each(['/../escaped', '/assets', '/api/admin', '/admin', '/.well-known/test'])(
    'rejects SEO route %s outside public website routes',
    (route) => {
      const invalid = structuredClone(defaultContent)
      invalid.seo[route] = { title: 'Trang', description: 'Nội dung' }
      expect(contentSchema.safeParse(invalid).success).toBe(false)
    },
  )
  it('accepts existing website content without changing public records', () => {
    const content = contentSchema.parse(defaultContent)
    expect(content.catalog.colors[0].code).toBe('MLX-101')
    expect(content.hero.slides).toHaveLength(12)
    expect(content.site.name).toBe('MINOLUX')
  })

  it('rejects dangerous links and unknown configuration fields', () => {
    const invalid = structuredClone(defaultContent)
    invalid.site.navigation[0].to = 'javascript:alert(1)'
    expect(contentSchema.safeParse(invalid).success).toBe(false)
    expect(contentSchema.safeParse({ ...defaultContent, token: 'hidden' }).success).toBe(false)
  })

  it('rejects duplicate codes, missing color references and undersized carousels', () => {
    const duplicate = structuredClone(defaultContent)
    duplicate.catalog.colors[1].code = duplicate.catalog.colors[0].code
    expect(contentSchema.safeParse(duplicate).success).toBe(false)
    const missing = structuredClone(defaultContent)
    missing.catalog.colors = missing.catalog.colors.slice(1)
    expect(contentSchema.safeParse(missing).success).toBe(false)
    const short = structuredClone(defaultContent)
    short.hero.slides.pop()
    expect(contentSchema.safeParse(short).success).toBe(false)
  })

  it('blocks unsupported editor schema and external image paths', () => {
    expect(contentSchema.safeParse({ ...defaultContent, schemaVersion: 99 }).success).toBe(false)
    const invalid = structuredClone(defaultContent)
    invalid.hero.slides[0].image = '../.env'
    expect(contentSchema.safeParse(invalid).success).toBe(false)
  })
})
