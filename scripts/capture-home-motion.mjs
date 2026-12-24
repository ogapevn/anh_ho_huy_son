import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'

const target = process.argv[2]
if (!['reference', 'local'].includes(target)) throw new Error('Choose reference or local')
const reference = target === 'reference'
const url = reference ? 'https://kovapaint.com.vn/' : 'http://127.0.0.1:4173/'
const output = 'docs/home-motion'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const results = []
try {
  for (const [viewport, width, height] of [
    ['desktop', 1440, 900],
    ['tablet', 768, 1024],
    ['mobile', 390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: 'no-preference',
      deviceScaleFactor: 1,
    })
    await page.route('**/*', (route) =>
      route.request().resourceType() === 'media' ||
      /\.(mp4|mp3|wav|ogg|m4a)(\?|$)/i.test(route.request().url())
        ? route.abort()
        : route.continue(),
    )
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 })
    if (reference) {
      const close = page.locator('.pum-close:visible').first()
      if (await close.count()) await close.click()
    } else {
      await page.waitForFunction(
        () => document.documentElement.dataset.homeAosInitialized === 'true',
      )
    }
    await page.evaluate(() => document.fonts.ready)
    const selectors = reference
      ? {
          hero: '.section-home-banner',
          swiper: '.home-banner-slider .swiper',
          item: '.banner-item',
          reveal: '[data-aos]',
          product: '.section-home-2 .swiper-slide-active .product-item',
          image: '.section-home-2 .swiper-slide-active .product-item-image img',
        }
      : {
          hero: '[data-home-hero]',
          swiper: '.home-hero-swiper',
          item: '.home-banner-item',
          reveal: '.home-motion [data-aos]',
          product: '[data-home-carousel="products"] .swiper-slide-active .home-carousel-card > a',
          image: '[data-home-carousel="products"] .swiper-slide-active .home-carousel-card img',
        }
    await page.evaluate(() =>
      document.querySelectorAll('.swiper').forEach((element) => element.swiper?.autoplay?.stop()),
    )
    await page.waitForTimeout(400)
    const record = await page.evaluate(
      ({ selectors, reference }) => {
        const slider = document.querySelector(selectors.swiper).swiper
        const hero = document.querySelector(selectors.hero)
        const item = slider.slides[slider.activeIndex].querySelector(selectors.item)
        const next = slider.slides
          .find((element) => element.classList.contains('swiper-slide-next'))
          ?.querySelector(selectors.item)
        const style = (element) => {
          const s = getComputedStyle(element)
          return {
            transform: s.transform,
            duration: s.transitionDuration,
            easing: s.transitionTimingFunction,
            origin: s.transformOrigin,
            opacity: s.opacity,
          }
        }
        return {
          cards: Object.fromEntries(Object.entries(reference ? { products: '.section-home-2 .swiper', spaces: '.section-home-5 .swiper', stories: '.section-home-6 .swiper' } : { products: '[data-home-carousel="products"] .swiper', spaces: '[data-home-carousel="spaces"] .swiper', stories: '[data-home-carousel="stories"] .swiper' }).map(([kind, selector]) => {
            const swiper = document.querySelector(selector).swiper
            return [kind, { slidesPerView: swiper.params.slidesPerView, speed: swiper.params.speed, spaceBetween: swiper.params.spaceBetween, loop: Boolean(swiper.params.loop), watchOverflow: swiper.params.watchOverflow, delay: swiper.params.autoplay.delay, disableOnInteraction: swiper.params.autoplay.disableOnInteraction, waitForTransition: swiper.params.autoplay.waitForTransition }]
          })),
          configuration: {
            slidesPerView: slider.params.slidesPerView,
            spaceBetween: slider.params.spaceBetween,
            speed: slider.params.speed,
            loop: slider.params.loop,
            autoplay: slider.params.autoplay,
            touchRatio: slider.params.touchRatio,
            threshold: slider.params.threshold,
            longSwipesRatio: slider.params.longSwipesRatio,
            wrapperEasing: getComputedStyle(slider.wrapperEl).transitionTimingFunction,
            backgroundTransition: getComputedStyle(hero).transition,
            activeItem: style(item),
            nextItem: next ? style(next) : null,
          },
          reveal: {
            duration: document.body.dataset.aosDuration,
            easing: document.body.dataset.aosEasing,
            inventory: [...document.querySelectorAll(selectors.reveal)].map((element) => ({
              type: element.dataset.aos,
              delay: Number(element.dataset.aosDelay || 0),
            })),
          },
          captionVisible: reference
            ? getComputedStyle(document.querySelector('.banner-item-caption')).display !== 'none'
            : null,
        }
      },
      { selectors, reference },
    )
    record.banner = await page.evaluate(async (selectors) => {
      const slider = document.querySelector(selectors.swiper).swiper
      const hero = document.querySelector(selectors.hero)
      // Set a known starting slide and let the zero-duration state settle.
      slider.slideToLoop(0, 0)
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      for (const animation of document.getAnimations()) animation.finish()
      const oldItem = slider.slides[slider.activeIndex].querySelector(selectors.item)
      const nextItem = slider.slides
        .find((element) => element.classList.contains('swiper-slide-next'))
        .querySelector(selectors.item)
      void getComputedStyle(oldItem).transform
      slider.slideNext(1500)
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      void getComputedStyle(slider.wrapperEl).transform
      const targets = {
        track: slider.wrapperEl,
        outgoing: oldItem,
        incoming: nextItem,
        background: hero,
      }
      const transitions = Object.entries(targets).flatMap(([name, element]) =>
        element.getAnimations().map((animation) => ({ name, animation })),
      )
      for (const { animation } of transitions) {
        animation.pause()
        animation.currentTime = 0
      }
      const frames = []
      for (const time of [0, 75, 150, 225, 300, 450, 600, 750, 1125, 1500]) {
        for (const { animation } of transitions)
          animation.currentTime = Math.min(time, Number(animation.effect.getTiming().duration))
        const values = Object.fromEntries(
          Object.entries(targets).map(([name, element]) => {
            const s = getComputedStyle(element)
            const m = new DOMMatrix(s.transform === 'none' ? undefined : s.transform)
            return [
              name,
              {
                x: m.m41,
                normalizedX: m.m41 / Number.parseFloat(s.width),
                scale: m.m11,
                opacity: Number(s.opacity),
                background: s.backgroundColor,
              },
            ]
          }),
        )
        frames.push({ time, ...values })
      }
      const timings = transitions.map(({ name, animation }) => ({
        name,
        property: animation.transitionProperty,
        ...animation.effect.getTiming(),
      }))
      for (const { animation } of transitions) animation.finish()
      return { timings, frames }
    }, selectors)
    await page.evaluate(() => dispatchEvent(new Event('resize')))
    await page.waitForTimeout(120)
    record.scrollTrigger = await page.evaluate(async (selector) => {
      const element = [...document.querySelectorAll(selector)].find(
        (node) =>
          node.dataset.aos === 'fade-up' &&
          node.getBoundingClientRect().top + scrollY > innerHeight * 1.5,
      )
      let top = 0
      for (let node = element; node; node = node.offsetParent) top += node.offsetTop
      const threshold = top + 120 - innerHeight
      const states = []
      for (const delta of [-3, 3, -3]) {
        scrollTo({ top: threshold + delta, behavior: 'instant' })
        await new Promise((resolve) => setTimeout(resolve, 180))
        states.push({ delta, visible: element.classList.contains('aos-animate') })
      }
      return { offset: 120, states }
    }, selectors.reveal)
    record.revealCurve = await page.evaluate(async (selector) => {
      const element = [...document.querySelectorAll(selector)].find(
        (node) => node.dataset.aos === 'fade-up',
      )
      element.classList.remove('aos-animate')
      void getComputedStyle(element).transform
      for (const animation of element.getAnimations()) animation.finish()
      element.classList.add('aos-animate')
      void getComputedStyle(element).transform
      const animations = element.getAnimations()
      for (const animation of animations) {
        animation.pause()
        animation.currentTime = 0
      }
      const frames = []
      for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
        for (const animation of animations)
          animation.currentTime = fraction * Number(animation.effect.getTiming().duration)
        const s = getComputedStyle(element),
          matrix = new DOMMatrix(s.transform === 'none' ? undefined : s.transform)
        frames.push({ fraction, y: matrix.m42, opacity: Number(s.opacity) })
      }
      const timings = animations.map((animation) => ({
        property: animation.transitionProperty,
        ...animation.effect.getTiming(),
      }))
      for (const animation of animations) animation.finish()
      return { timings, frames }
    }, selectors.reveal)
    await page.locator(selectors.product).first().scrollIntoViewIfNeeded()
    await page.waitForTimeout(1500)
    await page.locator(selectors.product).first().hover()
    record.productHover = await page
      .locator(selectors.image)
      .first()
      .evaluate((element) => {
        const animations = element.getAnimations()
        animations.forEach((animation) => {
          animation.pause()
          animation.currentTime = 0
        })
        const frames = [0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          animations.forEach((animation) => {
            animation.currentTime = fraction * Number(animation.effect.getTiming().duration)
          })
          return { fraction, scale: new DOMMatrix(getComputedStyle(element).transform).m11 }
        })
        const timings = animations.map((animation) => ({ ...animation.effect.getTiming() }))
        animations.forEach((animation) => animation.finish())
        return { timings, frames }
      })
    await page.evaluate(() => scrollTo(0, 0))
    await page.screenshot({ path: `${output}/${target}-${viewport}.png` })
    results.push({ viewport, width, height, ...record })
    await page.close()
    console.log(`${target}: ${viewport}`)
  }
  await writeFile(
    `${output}/${target}.json`,
    JSON.stringify({ capturedAt: new Date().toISOString(), url, results }, null, 2) + '\n',
  )
} finally {
  await browser.close()
}
