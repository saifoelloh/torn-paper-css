import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { measureText, tooFaint } from './contrast.js'

const pages = { page: '/demo/', components: '/demo/components.html' }

for (const [name, path] of Object.entries(pages)) {
  for (const theme of ['light', 'dark']) {
    test(`${name}, ${theme}`, async ({ page }) => {
      await page.goto(`${path}?theme=${theme}`)
      await page.evaluate(() => document.fonts.ready)

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(overflow, 'horizontal overflow in px').toBe(0)
      await expect.soft(page).toHaveScreenshot(`${name}-${theme}.png`, { fullPage: true, maxDiffPixelRatio: 0.001 })

      const { violations } = await new AxeBuilder({ page }).analyze()
      expect.soft(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target).join()])).toEqual([])

      const texts = await measureText(page)
      expect(texts.length).toBeGreaterThan(30)
      expect(tooFaint(texts)).toEqual([])
    })
  }
}
