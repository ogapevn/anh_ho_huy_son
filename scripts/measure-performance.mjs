import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const measurements = []
try {
  for (const [name, width, height, throttled] of [
    ['desktop', 1440, 900, false],
    ['mobile-lab', 390, 844, true],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
    if (throttled) {
      const client = await page.context().newCDPSession(page)
      await client.send('Network.enable')
      await client.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 150,
        downloadThroughput: 1_600_000 / 8,
        uploadThroughput: 750_000 / 8,
      })
      await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    }
    await page.addInitScript(() => {
      window.__minoluxMetrics = { lcp: 0, cls: 0 }
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.__minoluxMetrics.lcp = entry.startTime
      }).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries())
          if (!entry.hadRecentInput) window.__minoluxMetrics.cls += entry.value
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
    await page.waitForFunction(() => document.documentElement.dataset.pageReady === '/')
    await page.waitForTimeout(1000)
    const result = await page.evaluate(() => ({
      ...window.__minoluxMetrics,
      fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      resources: performance.getEntriesByType('resource').length,
      transferredBytes: performance
        .getEntriesByType('resource')
        .reduce((sum, entry) => sum + entry.transferSize, 0),
    }))
    measurements.push({ name, viewport: { width, height }, throttled, ...result })
    await page.close()
  }
  await writeFile(
    'docs/performance.json',
    JSON.stringify(
      {
        measuredAt: new Date().toISOString(),
        method:
          'Single-run Chromium lab on local Vite preview; mobile uses 1.6 Mbps, 150 ms latency, 4x CPU slowdown. No field INP/p75 claim.',
        measurements,
      },
      null,
      2,
    ) + '\n',
  )
  console.log(JSON.stringify(measurements, null, 2))
} finally {
  await browser.close()
}
