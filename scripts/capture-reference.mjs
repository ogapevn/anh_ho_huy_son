import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
await mkdir('docs/reference', { recursive: true })
try {
  for (const [name, width, height] of [
    ['desktop', 1440, 900],
    ['tablet', 768, 1024],
    ['mobile', 390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    })
    await page.route('**/*', (route) =>
      route.request().resourceType() === 'media' ? route.abort() : route.continue(),
    )
    await page.goto('https://kovapaint.com.vn/', { waitUntil: 'networkidle', timeout: 60000 })
    await page.evaluate(() => document.fonts.ready)
    const popupClose = page.locator('.pum-close:visible').first()
    if (await popupClose.count()) await popupClose.click()
    await page.evaluate(async () => {
      for (let top = 0; top < document.body.scrollHeight; top += 500) {
        window.scrollTo(0, top)
        await new Promise((resolve) => setTimeout(resolve, 180))
      }
      window.scrollTo(0, 0)
    })
    await page.waitForTimeout(1000)
    await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' })
    await page.screenshot({ path: `docs/reference/kova-${name}.png`, fullPage: true })
    await page.screenshot({ path: `docs/reference/kova-${name}-viewport.png` })
    const measurements = await page.evaluate(() =>
      ['.global-header', '.container', '.heading-1', '.btn', 'body'].map((selector) => {
        const element = document.querySelector(selector)
        if (!element) return { selector }
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        return {
          selector,
          width: rect.width,
          height: rect.height,
          font: style.fontFamily,
          fontSize: style.fontSize,
          color: style.color,
          background: style.background,
          radius: style.borderRadius,
        }
      }),
    )
    await writeFile(
      `docs/reference/kova-${name}.json`,
      JSON.stringify(
        { capturedAt: new Date().toISOString(), width, height, measurements },
        null,
        2,
      ),
    )
    await page.close()
  }
} finally {
  await browser.close()
}
