import { expect, test } from '@playwright/test'
import type { Swiper } from 'swiper'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.waitForFunction(() =>
    document.querySelector('.home-motion [data-aos]')?.classList.contains('aos-init'),
  )
  await page.evaluate(() =>
    document
      .querySelectorAll<HTMLElement & { swiper?: Swiper }>('.swiper')
      .forEach((element) => element.swiper?.autoplay.stop()),
  )
})

test('banner fills the viewport with a continuous rail around the centered product', async ({
  page,
}) => {
  await page.evaluate(() => document.fonts.ready)
  const hero = page.locator('[data-home-hero]')
  const layout = await hero.evaluate((element) => {
    const rect = (selector: string) => {
      const box = element.querySelector(selector)!.getBoundingClientRect()
      return {
        left: box.left,
        right: box.right,
        center: box.left + box.width / 2,
        width: box.width,
      }
    }
    const bounds = element.getBoundingClientRect()
    return {
      center: bounds.left + bounds.width / 2,
      bucket: rect('[data-hero-product]'),
      space: rect('.swiper-slide-active [data-hero-space]'),
      preview: rect('.swiper-slide-next [data-hero-preview]'),
      scenes: [...element.querySelectorAll('[data-hero-space]')].map((scene) => {
        const box = scene.getBoundingClientRect()
        return { left: box.left, right: box.right, width: box.width }
      }),
      stage: rect('[data-hero-stage]'),
      perspective: getComputedStyle(element.querySelector('.home-banner-item')!).perspective,
      viewport: innerWidth,
    }
  })
  expect(layout.bucket.center).toBeCloseTo(layout.center, 1)
  expect(layout.bucket.left).toBeGreaterThanOrEqual(0)
  expect(layout.bucket.right).toBeLessThanOrEqual(layout.viewport)
  expect(layout.space.center).toBeLessThan(layout.bucket.center)
  expect(layout.preview.center).toBeGreaterThan(layout.bucket.center)
  expect(layout.perspective).not.toBe('none')
  expect(layout.stage.width).toBeCloseTo(layout.viewport, 1)
  expect(layout.scenes).toHaveLength(12)
  const visible = layout.scenes.filter(
    (scene) => Math.min(scene.right, layout.viewport) - Math.max(scene.left, 0) > 12,
  )
  expect(visible.length).toBeGreaterThanOrEqual(layout.viewport >= 1024 ? 6 : 4)
  expect(Math.min(...visible.map((scene) => scene.left))).toBeLessThanOrEqual(30)
  expect(Math.max(...visible.map((scene) => scene.right))).toBeGreaterThanOrEqual(
    layout.viewport - 30,
  )
  await expect(hero.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(hero.getByRole('group', { name: 'Chọn dòng sơn' })).toHaveCount(0)
  await expect(hero.getByRole('heading', { level: 2 })).toHaveCount(0)
  await expect(hero.getByRole('link', { name: /^Khám phá (phối màu|sản phẩm)$/ })).toHaveCount(0)
  await expect(hero.getByRole('button', { name: /^Cảm hứng \d+$/ })).toHaveCount(0)
})

test('banner can be dragged across the central bucket without opening its link', async ({
  page,
}) => {
  const hero = page.locator('[data-home-hero]')
  await hero.press(' ')
  await expect(hero).toHaveAttribute('data-autoplay', 'paused')
  const bucket = await hero.locator('[data-hero-product]').boundingBox()
  if (!bucket) throw new Error('The central paint bucket is missing')
  const x = bucket.x + bucket.width / 2
  const y = bucket.y + bucket.height / 2
  const step = await hero
    .locator('.swiper-slide-active')
    .evaluate((element) => element.getBoundingClientRect().width)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - step * 0.8, y, { steps: 10 })
  await page.mouse.up()
  await expect(hero).not.toHaveAttribute('data-hero-slide', '0')
  await expect(page).toHaveURL('/')
})

test('scroll reveals use the same 120px threshold and reset above it', async ({ page }) => {
  const states = await page.evaluate(async () => {
    dispatchEvent(new Event('resize'))
    await new Promise((resolve) => setTimeout(resolve, 120))
    const element = [
      ...document.querySelectorAll<HTMLElement>('.home-motion [data-aos="fade-up"]'),
    ].find((node) => node.getBoundingClientRect().top + scrollY > innerHeight * 1.5)!
    let top = 0
    for (
      let node: HTMLElement | null = element;
      node;
      node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null
    )
      top += node.offsetTop
    const values = []
    for (const delta of [-3, 3, -3]) {
      scrollTo({ top: top + 120 - innerHeight + delta, behavior: 'instant' })
      await new Promise((resolve) => setTimeout(resolve, 180))
      values.push(element.classList.contains('aos-animate'))
    }
    return {
      values,
      duration: getComputedStyle(element).transitionDuration,
      easing: getComputedStyle(element).transitionTimingFunction,
    }
  })
  expect(states.values).toEqual([false, true, false])
  expect(states.duration).toBe('1.3s')
  expect(states.easing).toBe('ease-in-out')
})

test('card sliders use the reference schedules and stop autoplay after interaction', async ({
  page,
}) => {
  const configuration = await page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement & { swiper?: Swiper }>(
        '[data-home-carousel] .swiper',
      ),
    ].map((element) => {
      const swiper = element.swiper!
      const autoplay =
        typeof swiper.params.autoplay === 'object' ? swiper.params.autoplay : undefined
      return {
        speed: swiper.params.speed,
        delay: autoplay?.delay,
        disableOnInteraction: autoplay?.disableOnInteraction,
      }
    }),
  )
  expect(configuration).toEqual([
    { speed: 1000, delay: 4000, disableOnInteraction: true },
    { speed: 1000, delay: 3000, disableOnInteraction: true },
    { speed: 1000, delay: 4000, disableOnInteraction: true },
  ])
  await page.evaluate(() =>
    document
      .querySelector<HTMLElement & { swiper?: Swiper }>('[data-home-carousel="products"] .swiper')!
      .swiper!.autoplay.start(),
  )
  await page.getByRole('button', { name: 'Chất liệu nổi bật: tiếp theo', exact: true }).click()
  expect(
    await page.evaluate(
      () =>
        document.querySelector<HTMLElement & { swiper?: Swiper }>(
          '[data-home-carousel="products"] .swiper',
        )!.swiper!.autoplay.running,
    ),
  ).toBe(false)
})

test('banner loops from the last slide and clicking its preview keeps the homepage open', async ({
  page,
}) => {
  const hero = page.locator('[data-home-hero]')
  await hero.press('ArrowLeft')
  await expect(hero).toHaveAttribute('data-hero-slide', '11')
  await page.waitForFunction(
    () =>
      !document.querySelector<HTMLElement & { swiper?: Swiper }>('.home-hero-swiper')?.swiper
        ?.animating,
  )
  await hero.press('ArrowRight')
  await expect(hero).toHaveAttribute('data-hero-slide', '0')
  await page.waitForFunction(
    () =>
      !document.querySelector<HTMLElement & { swiper?: Swiper }>('.home-hero-swiper')?.swiper
        ?.animating,
  )
  await page.locator('.home-hero-swiper .swiper-slide-next [data-hero-preview]').click()
  await expect(hero).toHaveAttribute('data-hero-slide', '1')
  await expect(page).toHaveURL('/')
})

test('leaving and revisiting the homepage preserves scroll effects without blank content', async ({
  page,
}) => {
  await page.locator('main a[href="/ve-minolux"]').first().click()
  await expect(page.locator('.home-motion')).toHaveCount(0)
  await page.getByRole('link', { name: 'MINOLUX — Trang chủ', exact: true }).first().click()
  await expect(page.locator('.home-motion [data-aos].aos-init').first()).toBeAttached()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.home-motion [data-aos]')).toHaveCount(0)
  await expect(page.locator('main h1')).toBeVisible()
})

test('background video keeps original frame timing and stops for reduced motion', async ({
  page,
}) => {
  const video = page.locator('[data-background-video] video')
  await video.scrollIntoViewIfNeeded()
  await expect
    .poll(() =>
      video.evaluate((element) => (element instanceof HTMLVideoElement ? element.readyState : 0)),
    )
    .toBeGreaterThanOrEqual(2)
  const media = await video.evaluate((element) => {
    if (!(element instanceof HTMLVideoElement)) throw new Error('Missing background video')
    return {
      duration: element.duration,
      width: element.videoWidth,
      loop: element.loop,
      muted: element.muted,
      rate: element.playbackRate,
    }
  })
  expect(media.duration).toBeGreaterThan(0)
  expect(media.width).toBeGreaterThan(0)
  expect(media.loop).toBe(true)
  expect(media.muted).toBe(true)
  expect(media.rate).toBe(1)
  await expect
    .poll(() =>
      video.evaluate((element) => (element instanceof HTMLVideoElement ? element.currentTime : 0)),
    )
    .toBeGreaterThan(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect
    .poll(() => video.evaluate((element) => element instanceof HTMLVideoElement && element.paused))
    .toBe(true)
  await expect(video).not.toHaveAttribute('src')
})
