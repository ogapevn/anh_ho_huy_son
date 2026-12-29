import { describe, expect, it } from 'vitest'
import { defaultContent } from '../src/content/managed-content'
import { contentSchema } from '../src/content/managed-schema'
import { editableCandidates, elementKey, styleSheet } from '../src/features/editor/bindings'
import { MemoryRouter } from 'react-router-dom'
import { render } from '@testing-library/react'
import { StoryCard } from '../src/components/content/Shared'

describe('direct website editing', () => {
  it('keeps shared card identities separate and scopes shared heading appearance by page', () => {
    const { container } = render(
      <MemoryRouter>
        <StoryCard story={defaultContent.catalog.stories[0]} />
        <StoryCard story={defaultContent.catalog.stories[1]} />
      </MemoryRouter>,
    )
    const images = container.querySelectorAll('img')
    expect(elementKey(images[0])).not.toBe(elementKey(images[1]))
    const main = document.createElement('main')
    main.dataset.cmsRoute = '/san-pham'
    const title = document.createElement('h1')
    title.dataset.cmsNode = 'components.content.Shared.1'
    title.dataset.cmsInstance = 'root'
    main.append(title)
    const first = elementKey(title)
    main.dataset.cmsRoute = '/cau-chuyen'
    expect(elementKey(title)).not.toBe(first)
    expect(styleSheet({ [first]: { color: '#123456' } })).toContain('[data-cms-route="/san-pham"]')
  })
  it('binds visible copy to its source field instead of changing duplicated labels', () => {
    const node = document.createElement('h2')
    node.dataset.cmsNode = 'pages.Home.1'
    node.dataset.cmsInstance = 'root'
    node.dataset.cmsText = JSON.stringify([['copy', 'pages.Home.11']])
    node.textContent = defaultContent.copy['pages.Home.11']
    const candidates = editableCandidates(node, defaultContent)
    expect(candidates.find((field) => field.kind === 'text')?.path).toEqual([
      'copy',
      'pages.Home.11',
    ])
  })
  it('scopes appearance to the clicked instance and rejects arbitrary CSS or selectors', () => {
    const section = document.createElement('section')
    section.dataset.cmsNode = 'pages.Home.2'
    section.dataset.cmsInstance = 'root'
    const node = document.createElement('p')
    node.dataset.cmsNode = 'pages.Home.3'
    node.dataset.cmsInstance = 'coastal'
    section.append(node)
    const key = elementKey(node)
    expect(key).toBe('pages.Home.2~root/pages.Home.3~coastal')
    const content = structuredClone(defaultContent)
    content.appearance[key] = { color: '#123456', fontSize: 28 }
    expect(contentSchema.safeParse(content).success).toBe(true)
    expect(styleSheet(content.appearance)).toContain(
      '[data-cms-node="pages.Home.3"][data-cms-instance="coastal"]',
    )
    expect(
      contentSchema.safeParse({
        ...content,
        appearance: { 'body{display:none}': { color: '#000000' } },
      }).success,
    ).toBe(false)
    expect(
      contentSchema.safeParse({
        ...content,
        appearance: { [key]: { backgroundColor: 'url(https://evil.example)' } },
      }).success,
    ).toBe(false)
  })
})
