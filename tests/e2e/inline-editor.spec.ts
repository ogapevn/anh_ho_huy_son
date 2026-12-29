import { expect, test } from '@playwright/test'
import { defaultContent } from '../../src/content/managed-content'
const revision = 'a'.repeat(40)
const saved = 'b'.repeat(40)
const newImage = 'cms-11111111-1111-4111-8111-111111111111.webp'

test('visitors keep normal website browsing without an editing toolbar', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('heading', { level: 1 }).click({ button: 'right' })
  await expect(page.getByRole('toolbar', { name: 'Chỉnh sửa trực tiếp website' })).toHaveCount(0)
})

test('right click edits live text, appearance and images, supports undo and publishes the source', async ({
  page,
}, info) => {
  let current = structuredClone(defaultContent)
  let head = revision
  let publication: unknown
  await page.route('**/api/admin?**', async (route) => {
    const action = new URL(route.request().url()).searchParams.get('action')
    if (action === 'session')
      return route.fulfill({
        json: {
          configured: true,
          authenticated: true,
          user: { id: '210', login: 'inline-editor' },
          csrfToken: 'inline-csrf',
        },
      })
    if (action === 'content') return route.fulfill({ json: { content: current, revision: head } })
    if (action === 'media')
      return route.fulfill({
        json: {
          image: { name: newImage, width: 1, height: 1, alt: '' },
          receipt: 'test-media-receipt',
        },
      })
    if (action === 'publish') {
      expect(route.request().headers()['x-csrf-token']).toBe('inline-csrf')
      const payload = route.request().postDataJSON() as {
        content: typeof defaultContent
        revision: string
        assets: string[]
      }
      publication = payload
      expect(payload.revision).toBe(revision)
      expect(payload.assets).toContain('test-media-receipt')
      expect(payload.content.media[newImage]).toMatchObject({ width: 1, height: 1 })
      current = payload.content
      head = saved
      return route.fulfill({
        json: {
          sha: saved,
          url: `https://github.com/example/paint/commit/${saved}`,
          state: 'committed',
        },
      })
    }
    return route.fulfill({ json: { sha: saved, state: 'pending' } })
  })
  await page.goto('/admin')
  await expect(page.getByRole('toolbar', { name: 'Chỉnh sửa trực tiếp website' })).toBeVisible()
  await expect(page.locator('.admin-sidebar')).toHaveCount(0)
  const heading = page.getByRole('heading', { level: 1 })
  await heading.click({ button: 'right' })
  const inspector = page.getByRole('complementary', { name: 'Chỉnh sửa đối tượng' })
  await expect(inspector).toBeVisible()
  await inspector
    .getByRole('textbox', { name: 'Sửa chữ 2', exact: true })
    .fill('Sắc màu sửa ngay trên website')
  await expect(heading).toContainText('sắc màu sửa ngay trên website')
  await inspector.getByRole('button', { name: 'Giao diện', exact: true }).click()
  await inspector.getByLabel('Màu chữ đối tượng', { exact: true }).fill('#234567')
  await expect(heading).toHaveCSS('color', 'rgb(35, 69, 103)')
  await inspector.getByRole('button', { name: 'Đóng chỉnh sửa đối tượng' }).click()
  const bucket = page.locator('[data-hero-product] img')
  await bucket.click({ button: 'right' })
  await inspector.getByRole('button', { name: 'Đổi ảnh', exact: true }).click()
  const library = page.getByRole('dialog', { name: 'Đổi ảnh trực tiếp' })
  await library.getByRole('searchbox', { name: 'Tìm ảnh thay thế' }).fill('minolux-bucket-825')
  await library.getByRole('button', { name: 'minolux-bucket-825.webp', exact: true }).click()
  await expect(bucket).toHaveAttribute('src', /minolux-bucket-825-/)
  await inspector.getByRole('button', { name: 'Đổi ảnh', exact: true }).click()
  await library.locator('input[type="file"]').setInputFiles({
    name: 'paint.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jz1kAAAAASUVORK5CYII=',
      'base64',
    ),
  })
  await expect(bucket).toHaveAttribute('src', /^blob:/)
  await page.getByRole('button', { name: 'Hoàn tác chỉnh sửa' }).click()
  await expect(bucket).toHaveAttribute('src', /minolux-bucket-825-/)
  await page.getByRole('button', { name: 'Hoàn tác chỉnh sửa' }).click()
  await expect(bucket).toHaveAttribute('src', /minolux-bucket-786-/)
  await page.getByRole('button', { name: 'Làm lại chỉnh sửa' }).click()
  await expect(bucket).toHaveAttribute('src', /minolux-bucket-825-/)
  await page.screenshot({
    path: `docs/screenshots/inline-editor-${info.project.name}.png`,
    fullPage: false,
  })
  await page.getByRole('button', { name: /^Xuất bản/ }).click()
  await page.getByRole('button', { name: 'Xuất bản lên GitHub', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Xem commit GitHub ↗', exact: true })).toBeVisible()
  expect(publication).toMatchObject({
    content: { site: { tagline: 'Sắc màu sửa ngay trên website' } },
  })
  expect(Object.values(current.appearance).some((style) => style.color === '#234567')).toBe(true)
  await expect(page.getByText('Website đã cập nhật', { exact: true })).toHaveCount(0)
})

test('right click selects an individual card and edits button text and links', async ({ page }) => {
  await page.route('**/api/admin?**', async (route) => {
    const action = new URL(route.request().url()).searchParams.get('action')
    return route.fulfill({
      json:
        action === 'session'
          ? {
              configured: true,
              authenticated: true,
              user: { id: '211', login: 'editor' },
              csrfToken: 'csrf',
            }
          : { content: defaultContent, revision },
    })
  })
  await page.goto('/cau-chuyen?edit=1')
  await expect(page.getByRole('toolbar', { name: 'Chỉnh sửa trực tiếp website' })).toBeVisible()
  const cards = page.locator('.story-card img')
  await cards.first().click({ button: 'right' })
  const inspector = page.getByRole('complementary', { name: 'Chỉnh sửa đối tượng' })
  await inspector.getByRole('button', { name: 'Giao diện', exact: true }).click()
  await inspector.getByRole('checkbox', { name: 'Ẩn đối tượng này' }).check()
  await expect(cards.first()).toBeHidden()
  await expect(cards.nth(1)).toBeVisible()
  await page.getByRole('button', { name: 'Đối tượng đã ẩn' }).click()
  await page.getByRole('button', { name: 'Hiện lại đối tượng 1' }).click()
  await expect(cards.first()).toBeVisible()
  await page.getByRole('button', { name: 'Đóng danh sách đã ẩn' }).click()
  await inspector.getByRole('button', { name: 'Đóng chỉnh sửa đối tượng' }).click()
  const button = page.getByRole('link', { name: 'KẾT NỐI CÙNG MINOLUX', exact: true })
  await button.click({ button: 'right' })
  await inspector.getByRole('textbox', { name: 'Sửa chữ 1', exact: true }).fill('Kết nối mới')
  await inspector.getByRole('textbox', { name: 'Liên kết', exact: true }).fill('/san-pham')
  await expect(page.getByRole('link', { name: 'Kết nối mới', exact: true })).toHaveAttribute(
    'href',
    '/san-pham',
  )
})
