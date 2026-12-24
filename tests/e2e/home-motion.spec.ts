import { expect, test } from '@playwright/test'
import type { Swiper } from 'swiper'
import reference from '../../docs/home-motion/reference.json' with { type: 'json' }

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

test('banner follows the reference track, scale and background curves', async ({ page }, info) => {
  const baseline = reference.results.find((result) => result.viewport === info.project.name)!
  const measured = await page.evaluate(async () => {
    const swiper = document.querySelector<HTMLElement & { swiper?: Swiper }>(
      '.home-hero-swiper',
    )?.swiper
    const background = document.querySelector<HTMLElement>('[data-home-hero]')
    if (!swiper || !background) throw new Error('Banner did not initialize')
    const outgoing =
      swiper.slides[swiper.activeIndex].querySelector<HTMLElement>('.home-banner-item')!
    const incoming = swiper.slides
      .find((slide) => slide.classList.contains('swiper-slide-next'))!
      .querySelector<HTMLElement>('.home-banner-item')!
    swiper.slideNext()
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const targets = { track: swiper.wrapperEl, outgoing, incoming, background }
    const animations = Object.entries(targets).flatMap(([name, element]) =>
      element
        .getAnimations()
        .filter((animation): animation is CSSTransition => animation instanceof CSSTransition)
        .map((animation) => ({ name, animation })),
    )
    animations.forEach(({ animation }) => {
      animation.pause()
      animation.currentTime = 0
    })
    const frames = [0, 75, 150, 225, 300, 450, 600, 750, 1125, 1500].map((time) => {
      animations.forEach(({ animation }) => {
        animation.currentTime = Math.min(time, Number(animation.effect!.getTiming().duration))
      })
      return Object.fromEntries(
        Object.entries(targets).map(([name, element]) => {
          const style = getComputedStyle(element)
          const matrix = new DOMMatrix(style.transform === 'none' ? undefined : style.transform)
          return [name, { x: matrix.m41, scale: matrix.m11, background: style.backgroundColor }]
        }),
      )
    })
    const timings = animations.map(({ name, animation }) => ({
      name,
      property: animation.transitionProperty,
      duration: Number(animation.effect!.getTiming().duration),
      easing: animation.effect!.getTiming().easing,
    }))
    animations.forEach(({ animation }) => animation.finish())
    return { frames, timings }
  })
  expect(measured.timings).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        name: 'track',
        property: 'transform',
        duration: 1500,
        easing: 'ease',
      }),
      expect.objectContaining({
        name: 'outgoing',
        property: 'transform',
        duration: 300,
        easing: 'ease-in-out',
      }),
      expect.objectContaining({
        name: 'background',
        property: 'background-color',
        duration: 600,
        easing: 'ease',
      }),
    ]),
  )
  const last = measured.frames.at(-1)!
  const initial = measured.frames[0]
  for (const [index, frame] of measured.frames.entries()) {
    const sample = baseline.banner.frames[index]
    const progress = (frame.track.x - initial.track.x) / (last.track.x - initial.track.x)
    const expected =
      (sample.track.x - baseline.banner.frames[0].track.x) /
      (baseline.banner.frames.at(-1)!.track.x - baseline.banner.frames[0].track.x)
    expect(progress).toBeCloseTo(expected, 4)
    expect(frame.outgoing.scale).toBeCloseTo(sample.outgoing.scale, 4)
    expect(frame.incoming.scale).toBeCloseTo(sample.incoming.scale, 4)
    expect(frame.background.background).toBe(sample.background.background)
  }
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
  await page.getByRole('button', { name: 'Cảm hứng 5', exact: true }).click()
  await page.waitForFunction(
    () =>
      !document.querySelector<HTMLElement & { swiper?: Swiper }>('.home-hero-swiper')?.swiper
        ?.animating,
  )
  await page.getByRole('button', { name: 'Cảm hứng tiếp theo', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Cảm hứng 1', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.waitForFunction(
    () =>
      !document.querySelector<HTMLElement & { swiper?: Swiper }>('.home-hero-swiper')?.swiper
        ?.animating,
  )
  await page.locator('.home-hero-swiper .swiper-slide-next').click({ position: { x: 20, y: 40 } })
  await expect(page.getByRole('button', { name: 'Cảm hứng 2', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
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
