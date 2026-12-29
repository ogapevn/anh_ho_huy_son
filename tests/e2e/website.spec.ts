import { test as base, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { mkdir, readFile } from 'node:fs/promises'
import sharp from 'sharp'
import { branches, colors, products, regions, spaces, stories } from '../../src/content/catalog'
import { heroCategories, heroSlides } from '../../src/content/home-hero'
import { heroBucketAtStep } from '../../src/features/home/hero-sequence'

async function waitForApp(page: Page) {
  await page.waitForFunction(
    () => document.documentElement.dataset.pageReady === `${location.pathname}${location.search}`,
  )
  await expect(page.locator('.loading-page')).toHaveCount(0)
}

const test = base.extend<{ appErrors: string[] }>({
  appErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (message.type() === 'error' && /hydration|Minified React error/i.test(message.text()))
          errors.push(message.text())
      })
      await use(errors)
      expect(errors, 'No application exceptions or hydration errors').toEqual([])
    },
    { auto: true },
  ],
})

test('all public routes render content and local assets', async ({ page }) => {
  const paths = [
    '/',
    '/vung-mien',
    '/cau-chuyen',
    '/san-pham',
    '/bang-mau',
    '/phoi-mau',
    '/chi-nhanh',
    '/ve-minolux',
    '/lien-he',
    '/tinh-luong-son',
    '/bao-hanh',
    '/bang-mau/so-sanh',
    '/mau-da-luu',
    '/chinh-sach-bao-mat',
    '/tim-kiem',
    ...regions.map((item) => `/vung-mien/${item.slug}`),
    ...stories.map((item) => `/cau-chuyen/${item.slug}`),
    ...products.map((item) => `/san-pham/${item.slug}`),
    ...colors.map((item) => `/bang-mau/${item.code}`),
    ...spaces.map((item) => `/phoi-mau/khong-gian/${item.id}`),
    ...branches.map((item) => `/chi-nhanh/${item.slug}`),
  ]
  for (const path of paths) {
    await page.goto(path)
    await waitForApp(page)
    await expect(page.locator('main h1')).toBeVisible()
    await page.locator('img').evaluateAll((images) =>
      images.forEach((image) => {
        if (image instanceof HTMLImageElement) image.loading = 'eager'
      }),
    )
    await page.waitForFunction(() => [...document.images].every((image) => image.complete))
    expect(
      await page
        .locator('img')
        .evaluateAll((images) =>
          images.flatMap((image) =>
            image instanceof HTMLImageElement && !image.naturalWidth ? [image.src] : [],
          ),
        ),
      path,
    ).toEqual([])
    expect(await page.locator('a[href="#"]').count()).toBe(0)
  }
})

test('homepage cycles twelve spaces with the matching paint bucket and no footer controls', async ({
  page,
}, info) => {
  await page.goto('/')
  await waitForApp(page)
  const hero = page.locator('[data-home-hero]')
  await page.evaluate(() => document.fonts.ready)
  const initialHeight = await hero.evaluate((element) => element.getBoundingClientRect().height)
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText(
    'Minolux - công nghệ sơn chuyên biệt cho từng vùng miền',
  )
  await expect(hero.locator('.swiper-slide')).toHaveCount(12)
  await expect(hero.getByRole('button', { name: /^Cảm hứng \d+$/ })).toHaveCount(0)
  await expect(hero.getByRole('group', { name: 'Chọn dòng sơn' })).toHaveCount(0)
  await expect(hero.getByRole('heading', { level: 2 })).toHaveCount(0)
  await expect(hero.getByRole('button', { name: /Tự chuyển đã tắt/ })).toHaveCSS(
    'clip-path',
    'inset(50%)',
  )
  const seenBuckets = new Set<string>()
  for (let step = 0; step < heroSlides.length * 2; step++) {
    const index = step % heroSlides.length
    const slide = heroSlides[index]
    const categoryId = index < 6 ? 'decorative' : index < 9 ? 'stone' : 'sports'
    const category = heroCategories[categoryId]
    if (step > 0) await hero.press('ArrowRight')
    await expect(hero).toHaveAttribute('data-hero-slide', String(index))
    await expect(hero).toHaveAttribute('data-hero-category', categoryId)
    const background = slide.background.match(/[a-f\d]{2}/gi)?.map((hex) => parseInt(hex, 16))
    await expect(hero).toHaveCSS('background-color', `rgb(${background?.join(', ')})`)
    if (index === 0 || index === 1) {
      await expect(hero.getByRole('heading', { level: 1 })).toHaveCSS(
        'color',
        index === 1 ? 'rgb(255, 255, 255)' : 'rgb(41, 43, 39)',
      )
    }
    const bucket = hero.getByRole('img', { name: /Thùng .* MINOLUX/ })
    const product = heroBucketAtStep(step)
    seenBuckets.add(product.image)
    await expect(bucket).toHaveAttribute('src', new RegExp(product.image.replace('.webp', '-')))
    await expect(bucket).toHaveAttribute('alt', `Thùng sơn ${product.name}`)
    await expect(bucket.locator('..')).toHaveAttribute('href', category.to)
    await expect(hero.locator('.swiper-slide-active [data-hero-space] img')).toHaveAttribute(
      'alt',
      slide.alt,
    )
    await expect(hero.locator('.swiper-slide-active [data-hero-space]')).toHaveAttribute(
      'href',
      category.to,
    )
    await expect(bucket).toBeVisible()
    await page.waitForFunction(() =>
      [...document.querySelectorAll<HTMLImageElement>('[data-home-hero] img')]
        .filter((image) => image.closest('.swiper-slide-active') || !image.closest('.swiper-slide'))
        .every((image) => image.complete && image.naturalWidth > 0),
    )
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await hero.evaluate((element) => element.getBoundingClientRect().height)).toBeCloseTo(
      initialHeight,
    )
    if ([0, 1, 6, 9].includes(step)) {
      await mkdir('docs/screenshots', { recursive: true })
      await hero.screenshot({
        path: `docs/screenshots/home-hero-${step === 1 ? 'background' : slide.category}-${info.project.name}.png`,
      })
    }
  }
  expect(seenBuckets.size).toBe(14)
  await hero.press('ArrowRight')
  await expect(hero).toHaveAttribute('data-hero-slide', '0')
  await expect(hero).toHaveAttribute('data-hero-category', 'decorative')
  await hero.press('ArrowLeft')
  await expect(hero).toHaveAttribute('data-hero-slide', '11')
  await expect(hero).toHaveAttribute('data-hero-category', 'sports')
})

test('search, save colors and restore them after reload', async ({ page }) => {
  await page.goto('/bang-mau')
  await waitForApp(page)
  await page.getByRole('searchbox').fill('reu da')
  await expect(page.getByRole('status')).toHaveText('Hiển thị 1 sắc màu')
  await expect(page).toHaveURL(/q=reu/)
  await page.getByRole('button', { name: 'Lưu Rêu Đá Vùng Cao' }).click()
  await expect(page.getByRole('button', { name: 'Bỏ lưu Rêu Đá Vùng Cao' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.reload()
  await waitForApp(page)
  await expect(page.getByRole('button', { name: 'Bỏ lưu Rêu Đá Vùng Cao' })).toBeVisible()
  await page.locator('main').getByRole('link', { name: 'Màu đã lưu', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Rêu Đá Vùng Cao', exact: true })).toBeVisible()
})

test('comparison limits, URL sharing and removing colors', async ({ page }) => {
  await page.goto('/bang-mau')
  await waitForApp(page)
  for (const color of colors.slice(0, 5))
    await page.getByRole('checkbox', { name: `So sánh ${color.name}`, exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: 'tối đa 4 màu' })).toBeVisible()
  await expect(
    page.getByRole('checkbox', { name: `So sánh ${colors[4].name}`, exact: true }),
  ).not.toBeChecked()
  await page.getByRole('button', { name: 'Đóng thông báo' }).click()
  await page.getByRole('link', { name: 'So sánh ngay' }).click()
  await expect(page).toHaveURL(/so-sanh\?codes=/)
  await expect(page.locator('main h2')).toHaveCount(4)
  await page.reload()
  await waitForApp(page)
  await expect(page.locator('main h2')).toHaveCount(4)
  await page.getByRole('button', { name: 'Bỏ Kem Vôi Cổ', exact: true }).click()
  await expect(page.locator('main h2')).toHaveCount(3)
})

test('calculates, saves and exports an estimate', async ({ page }) => {
  await page.goto('/tinh-luong-son')
  await waitForApp(page)
  await page.getByLabel('Diện tích tường trước khi trừ cửa (m²)', { exact: true }).fill('120')
  await page.getByLabel('Hao hụt dự trù (%)', { exact: true }).fill('0')
  await page.getByRole('button', { name: 'Tính lượng sơn', exact: true }).click()
  await expect(page.locator('.estimate-summary')).toContainText('120 m²')
  await expect(page.locator('.estimate-rows')).toContainText('24 lít')
  await page.getByRole('button', { name: 'Lưu kết quả', exact: true }).click()
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Tải kết quả', exact: true }).click()
  expect((await downloading).suggestedFilename()).toBe('minolux-du-toan-son.json')
  await page.reload()
  await waitForApp(page)
  await page.getByRole('button', { name: 'Mở lần tính đã lưu' }).click()
  await expect(page.locator('.estimate-summary')).toContainText('120 m²')
  await page.getByLabel('Độ phủ sơn phủ (m²/lít/lớp)', { exact: true }).fill('0')
  await page.getByRole('button', { name: 'Tính lượng sơn', exact: true }).click()
  await expect(page.getByRole('alert')).toBeVisible()
})

test('paints a zone, undoes, saves, restores and exports a real PNG', async ({ page }, info) => {
  await page.goto('/phoi-mau/khong-gian/biet-thu-san-vuon')
  await waitForApp(page)
  const green = page.getByRole('button', { name: 'Áp dụng Rêu Đá Vùng Cao', exact: true })
  await green.click()
  await expect(green).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: '↶ Hoàn tác' }).click()
  await expect(green).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: '↷ Làm lại' }).click()
  await expect(green).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: '◧ Xem trước / sau' }).click()
  await expect(page.getByRole('slider')).toBeVisible()
  await page.getByRole('button', { name: 'Lưu phương án', exact: true }).click()
  await page.getByLabel('Tên phương án', { exact: true }).fill('Sân vườn của tôi')
  await page.getByRole('button', { name: 'Lưu vào bộ sưu tập' }).click()
  await expect(page).toHaveURL(/phuong-an\/scheme-/)
  await page.reload()
  await waitForApp(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sân vườn của tôi')
  await expect(green).toHaveAttribute('aria-pressed', 'true')
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Xuất ảnh phối màu', exact: true }).click()
  const download = await downloading
  const path = info.outputPath('scheme.png')
  await download.saveAs(path)
  const bytes = await readFile(path)
  expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
  expect(bytes.length).toBeGreaterThan(1000)
})

test('exports bedroom wall colors while preserving artwork inside the mask', async ({
  page,
}, info) => {
  await page.goto('/phoi-mau/khong-gian/phong-ngu-tinh-lang')
  await waitForApp(page)
  await page.getByRole('button', { name: 'Áp dụng Rêu Đá Vùng Cao', exact: true }).click()
  const sourcePixels = await page
    .getByRole('img', { name: 'Phòng ngủ tĩnh lặng — Vùng cao', exact: true })
    .evaluate((element) => {
      if (!(element instanceof HTMLImageElement)) throw new Error('Missing scene image')
      const canvas = document.createElement('canvas')
      canvas.width = element.naturalWidth
      canvas.height = element.naturalHeight
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas unavailable')
      context.drawImage(element, 0, 0)
      return [
        [295, 80],
        [200, 50],
      ].map(([x, y]) => Array.from(context.getImageData(x, y, 1, 1).data).slice(0, 3))
    })
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Xuất ảnh phối màu', exact: true }).click()
  const output = info.outputPath('bedroom.png')
  await (await downloading).saveAs(output)
  const { data, info: image } = await sharp(output)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const difference = (x: number, y: number, source: number[]) =>
    source.reduce(
      (total, value, channel) =>
        total + Math.abs(value - data[(y * image.width + x) * image.channels + channel]),
      0,
    )
  expect(difference(295, 80, sourcePixels[0]), 'Artwork remains unchanged').toBeLessThanOrEqual(3)
  expect(difference(200, 50, sourcePixels[1]), 'Wall receives the selected paint').toBeGreaterThan(
    10,
  )
})

test('requires warranty verification, reports wrong codes and ends access on logout', async ({
  page,
}) => {
  await page.goto('/bao-hanh/phieu/DEMO-BH-001')
  await waitForApp(page)
  await expect(page.getByRole('heading', { name: 'Xác thực trước khi xem hồ sơ.' })).toBeVisible()
  await page.getByRole('link', { name: 'Đi đến tra cứu' }).click()
  await page.getByLabel('Số điện thoại đăng ký').fill('0912345678')
  await page.getByRole('button', { name: 'Bắt đầu tra cứu minh họa' }).click()
  await expect(page.getByRole('button', { name: /Gửi lại sau/ })).toBeDisabled()
  await page.getByLabel('Mã xác thực 6 chữ số').fill('000000')
  await page.getByRole('button', { name: 'Xác nhận mã' }).click()
  await expect(page.getByRole('alert')).toContainText('Mã chưa đúng')
  await page.getByLabel('Mã xác thực 6 chữ số').fill('123456')
  await page.getByRole('button', { name: 'Xác nhận mã' }).click()
  await expect(page.getByRole('table')).toBeVisible()
  await page.getByRole('link', { name: 'Xem phiếu →' }).first().click()
  await expect(page.getByRole('heading', { name: 'DEMO-BH-001', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Quay lại danh sách' }).click()
  await page.getByRole('button', { name: 'Kết thúc phiên' }).click()
  await expect(page.getByLabel('Số điện thoại đăng ký')).toBeVisible()
})

test('contact demo downloads a draft and never claims it was sent', async ({ page }) => {
  await page.goto('/lien-he')
  await waitForApp(page)
  await page.getByLabel('Họ và tên *', { exact: true }).fill('Người kiểm thử')
  await page.getByLabel('Số điện thoại *', { exact: true }).fill('0912345678')
  await page
    .getByLabel('Nội dung cần tư vấn *', { exact: true })
    .fill('Tôi cần tư vấn sắc màu cho ngôi nhà.')
  await page.getByRole('checkbox').check()
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Tải bản nháp yêu cầu' }).click()
  expect((await downloading).suggestedFilename()).toContain('yeu-cau-tu-van')
  await expect(page.getByRole('status')).toContainText('chưa được gửi')
})

test('search dialog works by keyboard and restores focus', async ({ page }) => {
  await page.goto('/')
  await waitForApp(page)
  const opener = page.getByRole('button', { name: 'Tìm kiếm', exact: true })
  await opener.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(opener).toBeFocused()
  await opener.click()
  await page.getByRole('searchbox').fill('son da')
  await page.getByRole('searchbox').press('Enter')
  await expect(page).toHaveURL(/tim-kiem\?q=/)
  await expect(page.locator('.search-results')).toContainText('Sơn đá')
})

test('unknown routes use the 404 view without hydration errors', async ({ page }) => {
  await page.goto('/trang-khong-ton-tai')
  await waitForApp(page)
  await expect(
    page.getByRole('heading', { name: 'Trang này chưa có trong câu chuyện.' }),
  ).toBeVisible()
  await expect(page).toHaveTitle(/Không tìm thấy trang/)
})

test('chooses a palette before applying paint to a space', async ({ page }) => {
  await page.goto('/phoi-mau')
  await waitForApp(page)
  await page.getByRole('link', { name: 'Chọn không gian này' }).first().click()
  await expect(page).toHaveURL(/buoc=chon-mau/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Chọn dải màu')
  await page.getByRole('button', { name: 'Chọn Rêu Đá Vùng Cao', exact: true }).click()
  await expect(page.getByRole('status')).toHaveText('Đã chọn 4/6 sắc độ')
  await page.getByRole('button', { name: 'Tiếp tục thử phối màu' }).click()
  await expect(page).toHaveURL(/bang-mau=/)
  await page.getByRole('button', { name: 'Áp dụng Rêu Đá Vùng Cao' }).click()
  await expect(page.getByRole('button', { name: 'Áp dụng Rêu Đá Vùng Cao' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('recovers from corrupted persisted colors without a blank page', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('minolux.favorites', '{broken'))
  await page.goto('/bang-mau')
  await waitForApp(page)
  await expect(
    page.getByRole('status').filter({ hasText: /Không đọc được|không còn tương thích/ }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Đóng thông báo' }).click()
  await page.getByRole('button', { name: 'Lưu Kem Vôi Cổ', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Bỏ lưu Kem Vôi Cổ', exact: true })).toBeVisible()
})

test('reports denied storage while allowing in-session color browsing', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(Storage.prototype, 'setItem', {
      value: () => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError')
      },
    }),
  )
  await page.goto('/bang-mau')
  await waitForApp(page)
  await expect(page.getByRole('status').filter({ hasText: 'Không thể lưu' })).toBeVisible()
  await page.getByRole('button', { name: 'Lưu Kem Vôi Cổ', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Bỏ lưu Kem Vôi Cổ', exact: true })).toBeVisible()
})

test('expires the demonstration OTP and allows requesting a new challenge', async ({ page }) => {
  await page.clock.install()
  await page.goto('/bao-hanh')
  await waitForApp(page)
  await page.getByLabel('Số điện thoại đăng ký').fill('0912345678')
  await page.getByRole('button', { name: 'Bắt đầu tra cứu minh họa' }).click()
  await page.clock.fastForward(121_000)
  await expect(page.getByRole('status')).toContainText('Mã đã hết hạn')
  await expect(page.getByRole('button', { name: 'Xác nhận mã' })).toBeDisabled()
  await page.getByRole('button', { name: 'Yêu cầu mã mới' }).click()
  await page.getByLabel('Mã xác thực 6 chữ số').fill('123456')
  await page.getByRole('button', { name: 'Xác nhận mã' }).click()
  await expect(page.getByRole('table')).toBeVisible()
})

test('mobile menu opens, navigates and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await waitForApp(page)
  await page.getByRole('button', { name: 'Mở menu' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Mở mục Màu sơn', exact: true }).click()
  await dialog.getByRole('link', { name: 'Bảng màu', exact: true }).click()
  await expect(page).toHaveURL('/bang-mau')
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Khám phá sắc màu MINOLUX.')
})

test('mobile drawer keeps submenus collapsed until requested and restores keyboard focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await waitForApp(page)
  const opener = page.getByRole('button', { name: 'Mở menu' })
  await opener.click()
  const dialog = page.getByRole('dialog', { name: 'Khám phá MINOLUX' })
  const bounds = await dialog.boundingBox()
  expect(bounds?.x).toBe(0)
  expect(bounds?.width).toBeCloseTo(312, 0)
  await expect(dialog.getByRole('link', { name: 'Sơn đá', exact: true })).toBeHidden()
  const submenu = dialog.getByRole('button', { name: 'Mở mục Sản phẩm', exact: true })
  await submenu.focus()
  await page.keyboard.press('Enter')
  await expect(submenu).toHaveAttribute('aria-expanded', 'true')
  await expect(dialog.getByRole('link', { name: 'Sơn đá', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(opener).toBeFocused()
})

test('keeps the gold button gradient on hover and loads the reference fonts', async ({ page }) => {
  await page.goto('/')
  await waitForApp(page)
  await page.evaluate(() => document.fonts.ready)
  expect(
    await page.evaluate(
      () =>
        document.fonts.check('400 36px "Beautique Display"') &&
        document.fonts.check('400 15px "Google Sans Flex"'),
    ),
  ).toBe(true)
  const button = page.locator('footer .button.gold')
  const gradient = await button.evaluate((element) => getComputedStyle(element).backgroundImage)
  expect(gradient).toContain('linear-gradient')
  await button.hover()
  await expect(button).toHaveCSS('background-image', gradient)
})

test('autoplay pauses on request and respects changes to reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install()
  await page.goto('/')
  await waitForApp(page)
  const hero = page.locator('[data-home-hero]')
  await page.mouse.move(0, 0)
  await page.clock.fastForward(5100)
  await expect(hero).toHaveAttribute('data-hero-slide', '1')
  await hero.press(' ')
  await expect(hero).toHaveAttribute('data-autoplay', 'paused')
  await page.mouse.move(0, 0)
  await page.locator('header a').first().focus()
  await page.clock.fastForward(10000)
  await expect(hero).toHaveAttribute('data-hero-slide', '1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(
    page.getByRole('button', { name: 'Tự chuyển đã tắt theo cài đặt giảm chuyển động' }),
  ).toBeDisabled()
  await page.waitForFunction(
    () =>
      !document.querySelector<HTMLElement & { swiper?: { animating: boolean } }>(
        '.home-hero-swiper',
      )?.swiper?.animating,
  )
  await hero.press('ArrowRight')
  await expect(hero).toHaveAttribute('data-hero-slide', '2')
  await expect(page.locator('[data-reveal-state="pending"]')).toHaveCount(0)
})

test('public content is present and styled with JavaScript disabled', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  const page = await context.newPage()
  try {
    await page.goto('/bang-mau')
    await expect(page.getByRole('heading', { name: 'Khám phá sắc màu MINOLUX.' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Rêu Đá Vùng Cao', exact: true })).toBeVisible()
    expect(
      await page
        .getByRole('link', { name: 'Xem màu Rêu Đá Vùng Cao' })
        .evaluate((element) => getComputedStyle(element.parentElement!).backgroundColor),
    ).toBe('rgb(89, 99, 78)')
  } finally {
    await context.close()
  }
})

test('serves compressed HTML, honors HEAD and keeps an identity fallback', async ({ request }) => {
  const response = await request.get('/bang-mau', {
    headers: { Accept: 'text/html', 'Accept-Encoding': 'gzip' },
  })
  expect(response.status()).toBe(200)
  expect(response.headers()['content-encoding']).toBe('gzip')
  expect(await response.text()).toContain('Khám phá sắc màu MINOLUX.')
  const head = await request.head('/bang-mau', {
    headers: { Accept: 'text/html', 'Accept-Encoding': 'br' },
  })
  expect(head.headers()['content-encoding']).toBe('br')
  expect((await head.body()).byteLength).toBe(0)
  const identity = await request.get('/bang-mau', {
    headers: { Accept: 'text/html', 'Accept-Encoding': 'gzip;q=0, br;q=0' },
  })
  expect(identity.headers()['content-encoding']).toBeUndefined()
  expect(await identity.text()).toContain('Khám phá sắc màu MINOLUX.')
})

for (const width of [360, 768, 1024, 1440]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of [
      '/',
      '/bang-mau',
      '/phoi-mau/khong-gian/biet-thu-san-vuon',
      '/tinh-luong-son',
      '/lien-he',
    ]) {
      await page.goto(path)
      await waitForApp(page)
      await expect(page.locator('main h1')).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        path,
      ).toBe(true)
    }
  })
}

test('captures the finished pages for visual review', async ({ page }, info) => {
  await mkdir('docs/screenshots', { recursive: true })
  for (const [name, path] of [
    ['home', '/'],
    ['colors', '/bang-mau'],
    ['visualizer', '/phoi-mau/khong-gian/biet-thu-san-vuon'],
    ['space-library', '/phoi-mau'],
    ['bedroom', '/phoi-mau/khong-gian/phong-ngu-tinh-lang'],
    ['calculator', '/tinh-luong-son'],
  ]) {
    await page.goto(path)
    await waitForApp(page)
    await page.evaluate(() => document.fonts.ready)
    await page.locator('img').evaluateAll((images) =>
      images.forEach((image) => {
        if (image instanceof HTMLImageElement) image.loading = 'eager'
      }),
    )
    await page.waitForFunction(() => [...document.images].every((image) => image.complete))
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot({
      path: `docs/screenshots/${name}-${info.project.name}.png`,
      fullPage: true,
    })
    if (name === 'home')
      await page.screenshot({ path: `docs/screenshots/home-${info.project.name}-viewport.png` })
  }
})
