import Calculator from '../src/features/calculator/Calculator'
import { PreferencesProvider } from '../src/app/Preferences'
import { MemoryRouter } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ContentProvider, useContent, useCopy, useSite } from '../src/content/content-context'
import { defaultContent } from '../src/content/managed-content'
vi.mock('../src/content/site', () => ({
  site: {
    origin: 'https://website.example',
    apiUrl: 'https://api.example',
    contactEmail: '',
    contactPhone: '',
    contactAddress: '',
  },
}))
function Probe() {
  const content = useContent()
  const text = useCopy()
  return (
    <p>
      {content.site.name}:{text('pages.Home.11')}
    </p>
  )
}
it('scopes edited content to a preview without changing the published snapshot', () => {
  const draft = structuredClone(defaultContent)
  draft.site.name = 'Nháp'
  draft.copy['pages.Home.11'] = 'Nội dung mới'
  render(
    <>
      <ContentProvider content={draft}>
        <Probe />
      </ContentProvider>
      <Probe />
    </>,
  )
  expect(screen.getByText('Nháp:Nội dung mới')).toBeInTheDocument()
  expect(defaultContent.site.name).toBe('MINOLUX')
  expect(screen.getByText(/^MINOLUX:/)).toBeInTheDocument()
})
it('disables live public API adapters inside an admin preview', () => {
  function ApiProbe() {
    const site = useSite()
    return <output>{site.apiUrl || 'preview-only'}</output>
  }
  render(
    <>
      <ContentProvider content={defaultContent} preview>
        <ApiProbe />
      </ContentProvider>
      <ApiProbe />
    </>,
  )
  expect(screen.getByText('preview-only')).toBeInTheDocument()
  expect(screen.getByText('https://api.example')).toBeInTheDocument()
})
it('loads and saves only the preview calculator estimate', async () => {
  localStorage.setItem(
    'minolux.preview.calculator',
    JSON.stringify({ version: 1, value: { ...defaultContent.settings.calculator, area: 321 } }),
  )
  render(
    <ContentProvider content={defaultContent} preview>
      <MemoryRouter>
        <PreferencesProvider>
          <Calculator />
        </PreferencesProvider>
      </MemoryRouter>
    </ContentProvider>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Mở lần tính đã lưu' }))
  expect(screen.getAllByRole('spinbutton')[0]).toHaveValue(321)
  localStorage.setItem('minolux.calculator', 'public-estimate')
  await userEvent.click(screen.getByRole('button', { name: 'Lưu kết quả' }))
  expect(localStorage.getItem('minolux.calculator')).toBe('public-estimate')
  expect(JSON.parse(localStorage.getItem('minolux.preview.calculator') || '{}').value.area).toBe(
    321,
  )
})
