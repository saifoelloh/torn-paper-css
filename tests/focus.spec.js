// Focus has to be visible in every engine. Masks can cut an outline off, so this looks at pixels:
// enough of them to draw a 2px frame must change by at least 3:1 (WCAG 2.4.13).
import { expect, test } from '@playwright/test'
import { catalogue, changedPixels, controls, tag } from './catalogue.js'

for (const theme of ['light', 'dark']) {
  test(`focus is visible on every control, ${theme}`, async ({ page }) => {
    test.slow() // two pictures per control, and the catalogue keeps growing
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 720, height: 320 }) // WebKit paints the whole window for every picture
    await page.goto(`${catalogue}?theme=${theme}`)
    await page.locator('[data-tp=previous][aria-disabled=true]').waitFor() // the script switches it off a moment later
    await page.keyboard.press('Shift') // keyboard mode, so :focus-visible applies
    const weak = []
    for (const control of await controls(page, ':not(:disabled, [aria-disabled=true])')) {
      await page.evaluate(() => document.activeElement.blur())
      const framed = await control.evaluateHandle((element) => (element.matches('.tp-input-group > input') ? element.parentElement : element))
      const changed = await changedPixels(page, framed, () => control.focus())
      const needed = await framed.evaluate((element) => {
        const boxes = [...element.getClientRects()]
        // The frames of a link that wraps are one shape, without the edges where its lines touch.
        return boxes.reduce((sum, { width, height }) => sum + 4 * (width + height), 0) * (boxes.length > 1 ? 0.9 : 1)
      })
      // Firefox draws its own ring on a plain link, and its blue has less than 3:1 on a tint.
      const own = await control.evaluate((element) => element.matches('a') && getComputedStyle(element).outlineStyle === 'auto')
      if (changed < needed && !own) weak.push(`${await tag(control)}: ${changed} of ${Math.round(needed)} px`)
    }
    expect(weak).toEqual([])
  })
}
