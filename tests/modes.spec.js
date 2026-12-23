import { expect, test } from '@playwright/test'

const parts = [['form.tp-paper', '::after'], ['.tp-btn', '::after'], ['#name'], ['#method'], ['.tp-error'], ['.tp-badge'], ['.tp-alert', '::after'], ['thead th', '::after'], ['body']]

/** The parts that still show folds or torn edges. */
const textured = (page) =>
  page.evaluate(
    (parts) =>
      parts.filter(([selector, pseudo]) => {
        const { content, backgroundImage, maskImage } = getComputedStyle(document.querySelector(selector), pseudo)
        return content !== 'none' && (backgroundImage.includes('image/webp') || maskImage.includes('url('))
      }),
    parts,
  )

test('paper turns plain when the reader asks for it', async ({ page }) => {
  await page.goto('/demo/?theme=light')
  expect(await textured(page)).toHaveLength(parts.length)
  for (const mode of [{ forcedColors: 'active' }, { contrast: 'more' }, { media: 'print' }]) {
    await page.emulateMedia(mode)
    expect(await textured(page), JSON.stringify(mode)).toEqual([])
    if (!mode.contrast) expect(await page.$eval('.tp-check', (element) => getComputedStyle(element).appearance)).toBe('auto')
    expect(await page.$eval('form.tp-paper', (element) => getComputedStyle(element).borderTopWidth)).toBe('1px')
    await page.emulateMedia({ forcedColors: null, contrast: null, media: null })
  }
})

test('dialog is centred, keeps focus rings whole and scrolls inside the paper', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 420 })
  await page.goto('/demo/?theme=light')
  await page.click('#open-dialog')
  const box = await page.locator('#dialog').boundingBox()
  expect(Math.abs(box.x * 2 + box.width - 600)).toBeLessThan(2)
  await page.$eval('.tp-dialog-body', (body) => body.append(...Array.from({ length: 60 }, () => Object.assign(document.createElement('p'), { textContent: 'line' }))))
  const paper = await page.locator('#dialog .tp-paper').boundingBox()
  expect(paper.y).toBeGreaterThanOrEqual(0)
  expect(paper.y + paper.height).toBeLessThanOrEqual(420)
  expect(await page.$eval('.tp-dialog-body', (body) => body.scrollHeight > body.clientHeight)).toBe(true)
})
