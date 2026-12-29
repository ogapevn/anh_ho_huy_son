import { expect, test } from '@playwright/test'
import { defaultContent } from '../../src/content/managed-content'
const revision = 'a'.repeat(40)
const commit = 'b'.repeat(40)

test('admin route stays separate from public navigation and fails closed without configuration', async ({
  page,
  request,
}) => {
  const session = await request.get('/api/admin?action=session')
  expect(session.status()).toBe(200)
  expect(await session.json()).toMatchObject({ configured: false, authenticated: false })
  await page.goto('/admin/content')
  await expect(page.getByRole('button', { name: 'Xem giao diện quản trị' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Điều hướng chính' })).toHaveCount(0)
  const publish = await request.post('/api/admin?action=publish', { data: {} })
  expect(publish.status()).toBe(503)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
})

test('admin edits forms and previews isolated draft content without changing the public website', async ({
  page,
}, info) => {
  let writes = 0
  const draftSource = structuredClone(defaultContent)
  draftSource.site.navigation[0].to = 'https://example.com/'
  await page.route('**/api/admin?**', async (route) => {
    const action = new URL(route.request().url()).searchParams.get('action')
    if (action === 'session')
      return route.fulfill({
        json: {
          configured: true,
          authenticated: true,
          user: { id: '12', login: 'editor' },
          csrfToken: 'test-csrf',
        },
      })
    if (action === 'content') return route.fulfill({ json: { content: draftSource, revision } })
    if (action === 'publish') {
      writes++
      return route.fulfill({
        json: {
          sha: commit,
          url: `https://github.com/example/paint/commit/${commit}`,
          operationId: '00000000-0000-4000-8000-000000000001',
          state: 'committed',
        },
      })
    }
    return route.fulfill({
      json: {
        sha: commit,
        url: `https://github.com/example/paint/commit/${commit}`,
        state: 'pending',
      },
    })
  })
  await page.goto('/admin/content')
  await page.getByRole('button', { name: 'Thương hiệu & menu', exact: true }).click()
  await page.getByRole('textbox', { name: 'Tên thương hiệu', exact: true }).fill('MINOLUX TEST')
  const tagline = page.getByRole('textbox', { name: 'Khẩu hiệu', exact: true })
  await tagline.fill('Sắc màu từ bản nháp')
  await page.getByRole('button', { name: 'Xem trước', exact: true }).click()
  const preview = page.frameLocator('iframe')
  await expect(preview.getByRole('heading', { level: 1 })).toContainText('sắc màu từ bản nháp')
  await expect(
    preview.getByRole('link', { name: 'MINOLUX TEST — Trang chủ' }).first(),
  ).toBeVisible()
  const frame = page.frames().find((frame) => frame.url().includes('/admin/preview'))
  if (!frame) throw new Error('Preview frame is missing')
  expect(await frame.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await preview.getByRole('link', { name: 'Về MINOLUX', exact: true }).first().click()
  expect(frame.url()).toContain('/admin/preview?nonce=')
  expect(writes).toBe(0)
  await page.screenshot({
    path: `docs/screenshots/admin-preview-${info.project.name}.png`,
    fullPage: true,
  })
  await page.getByRole('button', { name: 'Đóng Xem trước bản nháp', exact: true }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Thương hiệu & menu', exact: true }).click()
  await expect(page.getByRole('textbox', { name: 'Tên thương hiệu', exact: true })).toHaveValue(
    'MINOLUX TEST',
  )
  const publicTab = await page.context().newPage()
  await publicTab.goto('/')
  await expect(publicTab.getByRole('heading', { level: 1 })).toContainText(
    'công nghệ sơn chuyên biệt cho từng vùng miền',
  )
  expect(await publicTab.locator('body').innerText()).not.toContain('Sắc màu từ bản nháp')
  await publicTab.close()
})

test('admin reports a source commit separately from a pending production deployment', async ({
  page,
}, info) => {
  let source = structuredClone(defaultContent)
  let current = revision
  let published = false
  await page.route('**/api/admin?**', async (route) => {
    const action = new URL(route.request().url()).searchParams.get('action')
    if (action === 'session')
      return route.fulfill({
        json: {
          configured: true,
          authenticated: true,
          user: { id: '13', login: 'publisher' },
          csrfToken: 'test-csrf',
        },
      })
    if (action === 'content') return route.fulfill({ json: { content: source, revision: current } })
    if (action === 'publish') {
      expect(route.request().headers()['x-csrf-token']).toBe('test-csrf')
      const data = route.request().postDataJSON() as {
        content: typeof defaultContent
        revision: string
      }
      expect(data.revision).toBe(revision)
      source = data.content
      current = commit
      published = true
      return route.fulfill({
        json: {
          sha: commit,
          url: `https://github.com/example/paint/commit/${commit}`,
          state: 'committed',
        },
      })
    }
    return route.fulfill({
      json: {
        sha: commit,
        url: `https://github.com/example/paint/commit/${commit}`,
        state: 'pending',
      },
    })
  })
  await page.goto('/admin/content')
  await page.getByRole('button', { name: 'Thương hiệu & menu', exact: true }).click()
  await page
    .getByRole('textbox', { name: 'Tên thương hiệu', exact: true })
    .fill('MINOLUX PUBLISHED')
  await page.getByRole('button', { name: 'Xuất bản', exact: true }).click()
  await page.getByRole('button', { name: 'Xuất bản lên GitHub', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Xem commit GitHub ↗' })).toBeVisible()
  expect(published).toBe(true)
  await expect(page.getByText('Website đã cập nhật', { exact: true })).toHaveCount(0)
  await page.screenshot({
    path: `docs/screenshots/admin-publish-${info.project.name}.png`,
    fullPage: true,
  })
})
