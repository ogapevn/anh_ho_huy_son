import { chromium } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const phase = process.argv[2] || 'before'
if (!['before', 'after'].includes(phase)) throw new Error('Choose before or after')
const directory = 'docs/visual-audit'
await mkdir(directory, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const results = []
const selectors = {
  kova: {
    header: '.global-header',
    navigation: '.menu-wrapper .menu > ul > li > a',
    searchToggle: '.search-link',
    menuToggle: '.menu-toggle',
    heading: '.section-home-2 h2',
    button: '.btn-secondary',
    submenu: '.global-header .sub-menu',
    menu: '.menu-mobile',
    search: '.search-popup__inner',
    searchLabel: '.search-popup__label',
    searchInput: '.search-popup__input',
  },
  minolux: {
    header: 'header',
    navigation: 'nav[aria-label="Điều hướng chính"] > div > a',
    searchToggle: 'header button[aria-label="Tìm kiếm"]',
    menuToggle: 'header button[aria-label="Mở menu"]',
    heading: '.section-heading h2',
    button: 'footer .button.gold',
    submenu: 'nav[aria-label="Điều hướng chính"] > div > div',
    menu: 'dialog[aria-label="Khám phá MINOLUX"]',
    search: 'dialog[aria-label="Bạn đang tìm kiếm điều gì?"]',
    searchLabel: 'dialog .modal-heading h2',
    searchInput: '#site-search',
  },
}

async function measure(page, selector) {
  return page
    .locator(selector)
    .first()
    .evaluate((element) => {
      const properties = [
        'fontFamily',
        'fontSize',
        'fontWeight',
        'lineHeight',
        'letterSpacing',
        'color',
        'backgroundColor',
        'backgroundImage',
        'borderColor',
        'borderWidth',
        'borderRadius',
        'boxShadow',
        'padding',
        'gap',
        'transition',
        'transform',
        'opacity',
        'position',
        'zIndex',
      ]
      const style = getComputedStyle(element)
      const rect = element.getBoundingClientRect()
      const before = getComputedStyle(element, '::before')
      return {
        text: element.textContent.trim().slice(0, 70),
        bounds: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
        ...Object.fromEntries(properties.map((name) => [name, style[name]])),
        before: {
          content: before.content,
          opacity: before.opacity,
          background: before.backgroundImage,
          inset: before.inset,
          transition: before.transition,
        },
      }
    })
}

async function renderedFonts(page, selector) {
  const client = await page.context().newCDPSession(page)
  try {
    await client.send('DOM.enable')
    await client.send('CSS.enable')
    const { root } = await client.send('DOM.getDocument')
    const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector })
    return (await client.send('CSS.getPlatformFontsForNode', { nodeId })).fonts
  } finally {
    await client.detach()
  }
}

try {
  for (const [viewportName, width, height] of [
    ['desktop', 1440, 900],
    ['tablet', 768, 1024],
    ['mobile', 390, 844],
  ]) {
    for (const [name, url] of [
      ['kova', 'https://kovapaint.com.vn/'],
      ['minolux', 'http://127.0.0.1:4173/'],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor: 1,
        reducedMotion: 'no-preference',
      })
      await page.route('**/*', (route) =>
        route.request().resourceType() === 'media' ||
        /\.(?:mp4|mp3|m4a|wav|ogg)(?:\?|$)/i.test(route.request().url())
          ? route.abort()
          : route.continue(),
      )
      await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 })
      if (name === 'kova') {
        const close = page.locator('.pum-close:visible').first()
        if (await close.count()) await close.click()
      } else await page.waitForFunction(() => document.documentElement.dataset.pageReady === '/')
      await page.evaluate(() => document.fonts.ready)
      const mapping = selectors[name]
      const record = { name, viewportName, width, height, url, normal: {}, hover: {}, fonts: {} }
      for (const key of [
        'header',
        'navigation',
        'searchToggle',
        'menuToggle',
        'heading',
        'button',
      ]) {
        if (await page.locator(mapping[key]).count())
          record.normal[key] = await measure(page, mapping[key])
      }
      record.fonts.heading = await renderedFonts(page, mapping.heading)
      record.fonts.body = await renderedFonts(page, mapping.navigation)
      await page.screenshot({ path: `${directory}/${phase}-${name}-${viewportName}.png` })
      if (width > 1024) {
        await page.locator(mapping.navigation).nth(1).hover()
        await page.waitForTimeout(350)
        record.hover.submenu = await measure(page, mapping.submenu)
        await page.screenshot({ path: `${directory}/${phase}-${name}-desktop-submenu.png` })
      }
      await page.locator(mapping.button).first().scrollIntoViewIfNeeded()
      await page.locator(mapping.button).first().hover()
      await page.waitForTimeout(350)
      record.hover.button = await measure(page, mapping.button)
      record.scrolledHeader = await measure(page, mapping.header)
      record.motion = await page.evaluate(() => ({
        reveals: [...document.querySelectorAll('[data-aos], [data-reveal]')]
          .slice(0, 8)
          .map((element) => ({
            type: element.getAttribute('data-aos') || element.getAttribute('data-reveal'),
            transition: getComputedStyle(element).transition,
          })),
        sliders: [...document.querySelectorAll('.swiper')].slice(0, 3).map((element) => ({
          autoplay: element.swiper?.params.autoplay,
          speed: element.swiper?.params.speed,
          effect: element.swiper?.params.effect,
        })),
      }))
      await page.evaluate(() => scrollTo(0, 0))
      await page.locator(mapping.searchToggle).click()
      await page.waitForTimeout(450)
      record.search = await measure(page, mapping.search)
      record.searchLabel = await measure(page, mapping.searchLabel)
      record.searchInput = await measure(page, mapping.searchInput)
      await page.screenshot({ path: `${directory}/${phase}-${name}-${viewportName}-search.png` })
      if (name === 'kova') await page.locator('.search-popup__close').click()
      else await page.keyboard.press('Escape')
      await page.waitForTimeout(350)
      if (width <= 1024) {
        record.menuClosed = name === 'kova' ? await measure(page, mapping.menu) : null
        await page.locator(mapping.menuToggle).click()
        await page.waitForTimeout(450)
        record.menu = await measure(page, mapping.menu)
        await page.screenshot({ path: `${directory}/${phase}-${name}-${viewportName}-menu.png` })
      }
      results.push(record)
      if (name === 'kova' && viewportName === 'desktop') {
        const hashes = []
        for (const font of [
          'Google_Sans_Flex-normal-400.woff',
          'Google_Sans_Flex-normal-500.woff',
          'Google_Sans_Flex-normal-700.woff',
          'BeautiqueDisplay-Regular.woff2',
          'BeautiqueDisplay-Medium.woff2',
          'BeautiqueDisplay-Bold.woff2',
        ]) {
          const response = await page.request.get(
            `https://kovapaint.com.vn/wp-content/themes/CanhCamTheme/fonts/${font}`,
          )
          if (!response.ok()) throw new Error(`Cannot verify ${font}`)
          const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
          const remote = hash(await response.body())
          const local = hash(await readFile(`public/fonts/${font}`))
          hashes.push({ font, remote, local, identical: remote === local })
        }
        await writeFile(
          `${directory}/font-verification.json`,
          JSON.stringify(hashes, null, 2) + '\n',
        )
      }
      await page.close()
      console.log(`${phase}: ${name} ${viewportName}`)
    }
  }
  await writeFile(
    `${directory}/${phase}.json`,
    JSON.stringify({ measuredAt: new Date().toISOString(), results }, null, 2) + '\n',
  )
} finally {
  await browser.close()
}
