// What people run into: small screens, large text, long words, fingers, and not seeing colour.
import { expect, test } from '@playwright/test'
import * as walk from './catalogue.js'

const catalogue = `${walk.catalogue}?theme=light`
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)

test('nothing widens the page: text at 200%, or a word that cannot be broken', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  for (const path of ['/demo/', catalogue]) {
    await page.goto(path)
    await page.addStyleTag({ content: 'html { font-size: 200% }' })
    expect(await overflow(page), `text at 200% on ${path}`).toBe(0)
  }

  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto(catalogue)
  await page.evaluate(() => {
    for (const element of document.querySelectorAll('h2, summary, legend, .tp-alert, .tp-badge, .tp-label, .tp-hint, .tp-error, .tp-fold > p'))
      if (!element.closest('table')) element.append(' keuangan.pusat@tokosinarabadisejahterabersama.co.id')
  })
  expect(await overflow(page), 'long words at 320px').toBe(0)
})

test('everything you press is at least 44px high and wide', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto(catalogue)
  const small = []
  for (const control of await walk.controls(page)) {
    // The label around a control counts, and a link in a sentence is exempt.
    const size = await control.evaluate((element) => {
      const target = element.closest('label') ?? element
      return getComputedStyle(target).display === 'inline' ? Infinity : Math.min(target.offsetWidth, target.offsetHeight)
    })
    if (size < 44) small.push(`${await walk.tag(control)}: ${size}px`)
  }
  expect(small).toEqual([])
})

test('a wide table fades at the far side, and shows its last column once you get there', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto(catalogue)
  const table = page.locator('.tp-table-scroll')
  const mask = () => table.evaluate((element) => getComputedStyle(element).maskSize)
  await expect.poll(mask).toBe('100% 100%')
  await table.evaluate((element) => (element.scrollLeft = element.scrollWidth))
  await expect.poll(mask).toBe('calc(100% + 48px) 100%') // the faded part lies outside the box
  await page.setViewportSize({ width: 1280, height: 800 }) // the table fits, so nothing fades
  await expect.poll(mask).toBe('calc(100% + 48px) 100%')
})

test('states do not depend on colour alone', async ({ page }) => {
  await page.goto(catalogue)
  const style = (selector, property) => page.$eval(selector, (element, property) => getComputedStyle(element)[property], property)
  expect(await style('#readonly', 'maskImage')).toBe('none') // printed text, not a hole to fill in
  expect(await style('.tp-check[aria-invalid]', 'boxShadow')).toContain('5px')
  await page.emulateMedia({ forcedColors: 'active' })
  expect(await style('#select', 'appearance')).toBe('auto') // the browser draws an arrow that stays visible
})

test('no line runs across the paper at a screen scale of 150%', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, deviceScaleFactor: 1.5, viewport: { width: 480, height: 300 } })
  await page.goto('/demo/?theme=dark')
  // It only shows when the button starts at a fraction of a pixel and its strip is shifted.
  await page.evaluate(() => (document.body.innerHTML = '<button class="tp-btn tp-btn-primary" style="--tp-shift:71px;position:absolute;top:24.6875px;left:24px;width:420px"></button>'))
  const image = (await page.screenshot({ clip: { x: 54, y: 30, width: 360, height: 42 } })).toString('base64')
  const lines = await page.evaluate(async (image) => {
    const picture = new Image()
    picture.src = `data:image/png;base64,${image}`
    await picture.decode()
    const { width, height } = picture
    const context = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')
    context.drawImage(picture, 0, 0)
    const { data } = context.getImageData(0, 0, width, height)
    const light = (x, y) => data[(y * width + x) * 4] + data[(y * width + x) * 4 + 1] + data[(y * width + x) * 4 + 2]
    // a line: a row that is darker than both of its neighbours over nearly the whole width
    const columns = Array.from({ length: width }, (_, x) => x)
    const isLine = (y) => columns.filter((x) => Math.min(light(x, y - 1), light(x, y + 1)) - light(x, y) >= 3).length > width * 0.9
    return Array.from({ length: height - 2 }, (_, i) => i + 1).filter(isLine)
  }, image)
  expect(lines).toEqual([])
  await page.close()
})
