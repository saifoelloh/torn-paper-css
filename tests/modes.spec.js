import { expect, test } from '@playwright/test'
import { catalogue, changedPixels, controls, tag } from './catalogue.js'

/** The elements of the catalogue that show folds or torn edges. */
const textured = (page) =>
  page.$$eval('body, body *', (elements) =>
    elements
      .filter((element) => !(element.matches('input') && getComputedStyle(element).appearance === 'auto')) // the browser draws these itself
      .filter((element) =>
        [null, '::before', '::after', '::file-selector-button'].some((pseudo) => {
          const { content, backgroundImage, maskImage } = getComputedStyle(element, pseudo)
          const layers = maskImage.split('url(').length - 1
          return content !== 'none' && (backgroundImage.includes('image/webp') || layers > (pseudo ? 1 : 0)) // one layer on a pseudo-element is a sign, not a tear
        }),
      )
      .map((element) => element.outerHTML.slice(0, 80)),
  )

/** Text that is too faint on white: a browser prints no backgrounds, so white ink on bright paper is gone. */
const paleInk = (page) =>
  page.$$eval('body *', (elements) => {
    const context = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')
    const contrast = (color) => {
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((v) => (v / 255) ** 2.2)
      return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
    }
    return elements
      .filter((element) => element.checkVisibility() && [...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim()))
      .filter((element) => contrast(getComputedStyle(element).color) < 4.5)
      .map((element) => element.outerHTML.slice(0, 80))
  })

test('paper turns plain when the reader asks for it', async ({ page }) => {
  await page.goto(`${catalogue}?theme=light`)
  expect((await textured(page)).length).toBeGreaterThan(30)
  for (const mode of [{ forcedColors: 'active' }, { contrast: 'more' }, { media: 'print' }]) {
    await page.emulateMedia(mode)
    expect(await textured(page), JSON.stringify(mode)).toEqual([])
    // Without paper only a border, or the browser's own drawing, shows where a control or a sheet is.
    const invisible = await page.$$eval(':is(button, input, select, textarea, [role]):not(.tp-link, [readonly], [role=region], [role=alert], [role=status], [role=group], [role=radiogroup], [role=tablist], [role=tabpanel], [role=listbox]), .tp-btn, .tp-paper:not(nav > [popover])', (elements) =>
      elements
        .filter((element) => {
          const box = element.closest('.tp-input-group') ?? element // the hole around the input has the border
          return !(element.matches('input') && getComputedStyle(element).appearance === 'auto') && !box.querySelector('[readonly]') && getComputedStyle(box).borderTopWidth === '0px'
        })
        .map((element) => element.outerHTML.slice(0, 80)),
    )
    expect(invisible, `no border without paper, ${JSON.stringify(mode)}`).toEqual([])
    if (mode.media) {
      expect(await paleInk(page)).toEqual([])
      const cut = await page.$$eval('.tp-carousel, .tp-table-scroll', (all) => all.map((one) => [getComputedStyle(one).overflowX, one.scrollWidth - one.clientWidth]))
      expect(cut).toEqual([['visible', 0], ['visible', 0]]) // nobody can scroll a printed page
    }
    await page.emulateMedia({ forcedColors: null, contrast: null, media: null })
  }
})

test('a wrong field differs from a right one with forced colours', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto(`${catalogue}?theme=light`)
  // The page is light and the contrast theme dark: a mark in the colour of the page would be black on black.
  const marks = await page.$$eval('main *', (all) =>
    all.flatMap((element) =>
      ['::before', '::after']
        .map((mark) => getComputedStyle(element, mark))
        .filter(({ content, forcedColorAdjust }) => content !== 'none' && forcedColorAdjust === 'none')
        .map(({ backgroundColor }) => [element.outerHTML.slice(0, 60), backgroundColor]),
    ),
  )
  expect(marks.length).toBeGreaterThan(30)
  const words = await page.evaluate(() => getComputedStyle(document.body).color)
  expect(marks.filter(([, mark]) => mark !== words)).toEqual([])
  const unmarked = []
  for (const field of await controls(page, ':is(input, select, textarea):not([type=submit], :disabled, [readonly], [aria-invalid], :checked, :indeterminate)')) {
    const changed = await changedPixels(page, field, () => field.evaluate((element) => element.setAttribute('aria-invalid', 'true')), 2)
    if (changed < 40) unmarked.push(`${await tag(field)}: ${changed} px`)
    await field.evaluate((element) => element.removeAttribute('aria-invalid')) // or a second field in the same hole changes nothing
  }
  expect(unmarked).toEqual([])
})

test('dialog is centred, keeps focus rings whole and scrolls inside the paper', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 420 })
  await page.goto('/demo/?theme=light')
  await page.click('#open-2047')
  const box = await page.locator('#dialog').boundingBox()
  expect(Math.abs(box.x * 2 + box.width - 600)).toBeLessThan(2)
  await page.$eval('.tp-dialog-body', (body) => body.append(...Array.from({ length: 60 }, () => Object.assign(document.createElement('p'), { textContent: 'line' }))))
  const paper = await page.locator('#dialog .tp-paper').boundingBox()
  expect(paper.y).toBeGreaterThanOrEqual(0)
  expect(paper.y + paper.height).toBeLessThanOrEqual(420)
  expect(await page.$eval('.tp-dialog-body', (body) => body.scrollHeight > body.clientHeight)).toBe(true)
  const strip = () => page.$eval('.tp-dialog-body', (body) => getComputedStyle(body, '::after').opacity)
  await expect.poll(strip, 'says that there is more to see').toBe('1')
  await page.$eval('.tp-dialog-body', (body) => body.scrollTo(0, body.scrollHeight))
  await expect.poll(strip, 'at the end').toBe('0')
})
