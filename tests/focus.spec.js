// Focus has to be visible in every engine. Masks can cut an outline off, so this looks at pixels:
// enough of them to draw a 2px frame must change by at least 3:1 (WCAG 2.4.13).
import { expect, test } from '@playwright/test'

const controls = ['#name', '#account', '#method', '#note', '#code', '.tp-table-scroll', '[type=checkbox]', '[type=radio]', 'form .tp-btn', '.tp-rip .tp-btn', '.tp-btn-ghost', 'summary']

for (const theme of ['light', 'dark']) {
  test(`focus is visible on every control, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`/demo/?theme=${theme}`)
    await page.keyboard.press('Shift') // keyboard mode, so :focus-visible applies
    const weak = []
    for (const control of controls) {
      const element = page.locator(control).first()
      await element.scrollIntoViewIfNeeded()
      const box = await element.boundingBox()
      const clip = { x: Math.max(0, box.x - 8), y: box.y - 8, width: box.width + 16, height: box.height + 16 }
      await page.evaluate(() => document.activeElement.blur())
      const before = (await page.screenshot({ clip })).toString('base64')
      await element.focus()
      const after = (await page.screenshot({ clip })).toString('base64')
      const changed = await page.evaluate(async (images) => {
        const [a, b] = await Promise.all(
          images.map(async (image) => {
            const picture = new Image()
            picture.src = `data:image/png;base64,${image}`
            await picture.decode()
            const canvas = Object.assign(document.createElement('canvas'), { width: picture.width, height: picture.height })
            const context = canvas.getContext('2d')
            context.drawImage(picture, 0, 0)
            const { data } = context.getImageData(0, 0, picture.width, picture.height)
            const linear = (v) => (v / 255) ** 2.2
            return Array.from({ length: data.length / 4 }, (_, i) => 0.2126 * linear(data[i * 4]) + 0.7152 * linear(data[i * 4 + 1]) + 0.0722 * linear(data[i * 4 + 2]))
          }),
        )
        return a.filter((v, i) => (Math.max(v, b[i]) + 0.05) / (Math.min(v, b[i]) + 0.05) >= 3).length
      }, [before, after])
      const needed = 4 * (box.width + box.height)
      if (changed < needed) weak.push(`${control}: ${changed} of ${Math.round(needed)} px`)
    }
    expect(weak).toEqual([])
  })
}
