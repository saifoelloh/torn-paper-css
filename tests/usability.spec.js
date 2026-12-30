// What people run into: small screens, large text, long words, fingers, and not seeing colour.
import { expect, test } from '@playwright/test'
import * as walk from './catalogue.js'
import { picture } from './contrast.js'

const catalogue = `${walk.catalogue}?theme=light`
const unfold = (page) => page.$$eval('details', (all) => all.forEach((one) => (one.open = true)))

test('nothing widens the page: text at 200%, or a word that cannot be broken', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  for (const path of ['/demo/', catalogue]) {
    await page.goto(path)
    await page.addStyleTag({ content: 'html { font-size: 200% }' })
    await unfold(page)
    for (const width of [320, 375]) {
      await page.setViewportSize({ width, height: 800 })
      expect.soft(await walk.tooWide(page), `text at 200% on ${path} at ${width}px`).toEqual([])
    }
  }
  const tab = page.getByRole('link', { name: 'Payments' })
  await tab.evaluate((tab) => tab.scrollIntoView({ block: 'nearest', inline: 'nearest' }))
  await expect(tab, 'a tab at 200%').toBeInViewport({ ratio: 0.99 })

  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto(catalogue)
  await unfold(page)
  await page.evaluate(() => {
    for (const element of document.querySelectorAll('h2, summary, legend, .tp-alert, .tp-badge, .tp-label, .tp-hint, .tp-error, .tp-fold > p, .tp-list > li:not(.flex), dd, .tp-prose > p, p.tp-prose, blockquote, caption span, .tp-table-empty > p, .tp-breadcrumb [aria-current]'))
      if (!element.closest('td:not(.tp-table-empty), th')) element.append(' keuangan.pusat@tokosinarabadisejahterabersama.co.id')
  })
  expect(await walk.tooWide(page), 'long words at 320px').toEqual([])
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

for (const [name, selector, property, some, none] of [
  ['table', '.tp-table-scroll', 'mask-size', '100% 100%', 'calc(100% + 48px) 100%'], // the faded part lies outside the box
  ['row of tabs', '.tp-tabs:has([aria-current])', 'mask-size', '100% 100%', 'calc(100% + 72px) 100%'],
  ['line of code', '.tp-prose pre', '--tp-fade', '64px', '0px'],
]) {
  test(`a wide ${name} fades at the far side, and shows its last part once you get there`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto(catalogue)
    const scroller = page.locator(selector)
    const mask = () => scroller.evaluate((element, property) => getComputedStyle(element).getPropertyValue(property), property)
    await expect.poll(mask).toBe(some)
    await scroller.evaluate((element) => (element.scrollLeft = element.scrollWidth))
    await expect.poll(mask).toBe(none)
    await page.setViewportSize({ width: 1000, height: 800 }) // it fits, so nothing fades
    await expect.poll(mask).toBe(none)
  })
}

test('receipts on a phone keep every heading that can be pressed, no higher than its button', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await page.goto(catalogue)
  const headings = page.locator('#stacked-tables table').first().locator('thead th')
  const sizes = () => headings.evaluateAll((all) => all.map((heading) => [heading.offsetWidth > 1, heading.offsetHeight - heading.querySelector('button')?.offsetHeight]))
  expect(await sizes()).toEqual([[true, 0], [true, 0], [false, NaN], [true, 0]])
  await headings.nth(2).evaluate((heading) => (heading.innerHTML = '<label class="tp-choice"><input class="tp-check" type="checkbox"> All</label>'))
  expect(await sizes()).toEqual([[true, 0], [true, 0], [true, NaN], [true, 0]]) // also beside a higher one
  await headings.nth(2).evaluate((heading) => (heading.style.width = '3.5rem')) // a column width from the large screen
  expect(await headings.nth(2).evaluate((heading) => heading.scrollWidth - heading.clientWidth), 'its word is cut off').toBeLessThanOrEqual(0)
  const widths = await page.$$eval('#stacked-tables table:has(tfoot) :is(tbody, tfoot) tr', (rows) => rows.map((row) => row.offsetWidth))
  expect(new Set(widths).size, 'a total is a receipt too').toBe(1)
  await page.setViewportSize({ width: 320, height: 800 })
  await headings.first().evaluate((heading) => {
    heading.style.width = '16rem'
    heading.querySelector('button').firstChild.textContent = 'Verantwoordelijkheidsverklaring'
  })
  expect(await walk.tooWide(page), 'a long word in a heading that has a width').toEqual([])
  await page.setViewportSize({ width: 375, height: 800 })
  await page.addStyleTag({ content: 'html { font-size: 200% }' })
  const cell = page.locator('#stacked-tables td[data-label]').first()
  for (const [label, value] of [['Verantwoordelijkheidsverklaring', 'x'], ['x', 'keuangan.pusat@tokosinarabadisejahterabersama.co.id']]) {
    await cell.evaluate((cell, [label, value]) => ((cell.dataset.label = label), (cell.textContent = value)), [label, value])
    expect(await cell.evaluate((cell) => cell.scrollWidth - cell.clientWidth), `a long ${value === 'x' ? 'label' : 'value'} runs off its receipt`).toBeLessThanOrEqual(0)
  }
})

test('a long number in a list grows away from the text', async ({ page }) => {
  await page.goto(catalogue)
  const besideNumber = async (start) => {
    await page.$eval('ol.tp-list', (list, start) => (list.outerHTML = `<ol class="tp-list" start="${start}"><li><br></li></ol>`), start)
    const { x, y } = await page.locator('ol.tp-list > li').boundingBox()
    return picture(page, { fullPage: true, clip: { x: x + 38, y, width: 24, height: 40 } })
  }
  expect(await besideNumber(1000)).toBe(await besideNumber(1))
})

test('states do not depend on colour alone', async ({ page }) => {
  await page.goto(catalogue)
  const style = (selector, property) => page.$eval(selector, (element, property) => getComputedStyle(element).getPropertyValue(property) || getComputedStyle(element)[property], property)
  expect(await style('#readonly', 'maskImage')).toBe('none') // printed text, not a hole to fill in
  expect(await style('.tp-check[aria-invalid]', '--tp-rim')).not.toBe(await style('.tp-check:not([aria-invalid])', '--tp-rim')) // torn wider
  const marks = await page.$$eval('.tp-steps > li', (steps) => steps.map((step) => getComputedStyle(step, '::before').content))
  expect(marks).toEqual(['""', 'counter(list-item)', 'counter(list-item)']) // a tick takes the place of the first number
  await page.emulateMedia({ forcedColors: 'active' })
  expect(await style('.tp-check[aria-invalid]', 'outlineStyle')).toBe('double')
  expect(await style('.tp-input[aria-invalid]', 'borderBottomWidth')).toBe('6px')
  expect(await style('#select', 'appearance')).toBe('auto') // the browser draws an arrow that stays visible
})

test('what lies under a chosen row is painted once, not per cell', async ({ page }) => {
  await page.goto(catalogue) // per cell it shows seams at 125 to 175%, too faint for the test below
  const [row, strip] = await page.$eval('tr[aria-selected]', (row) => [row.offsetWidth, parseFloat(getComputedStyle(row.cells[0], '::after').width)])
  expect(strip).toBeCloseTo(row, -0.5)
})

for (const scale of [1, 1.25, 1.5, 1.75, 2]) {
  for (const theme of ['light', 'dark']) {
    test(`no straight line runs across the paper at a screen scale of ${scale * 100}%, ${theme}`, async ({ browser, baseURL }) => {
      const page = await browser.newPage({ baseURL, deviceScaleFactor: scale, viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
      for (const path of ['/demo/', walk.catalogue]) {
        await page.goto(`${path}?theme=${theme}`)
        await page.evaluate(() => document.fonts.ready)
        // Straight on purpose: text, underlines, creases and dividers.
        await page.addStyleTag({
          content: `*, ::before, ::after, ::placeholder { box-shadow: none !important; -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important }
            hr { visibility: hidden }`,
        })
        const height = await page.evaluate(() => document.documentElement.scrollHeight)
        // In parts, because WebKit cannot read a picture of the whole catalogue at 200%. They overlap, for a line across the cut.
        for (let y = 0; y < height; y += 8000) {
          const image = await picture(page, { scale, fullPage: true, clip: { x: 0, y, width: 1280, height: Math.min(8100, height - y) } })
          expect.soft(await page.evaluate(straightLines, { image, scale }), `${path} below ${y}px`).toEqual([])
        }
      }
      await page.close()
    })
  }
}

/**
 * Runs in the page. A line: 48px or more, and at least 64 pixels of the screen, in one row or column, all lighter or all
 * darker than both neighbours. A shorter one can be a straight bit of the torn edge itself.
 */
async function straightLines({ image, scale }) {
  const picture = new Image()
  picture.src = `data:image/png;base64,${image}`
  await picture.decode()
  const { width, height } = picture
  const context = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')
  context.drawImage(picture, 0, 0)
  const { data } = context.getImageData(0, 0, width, height)
  const light = new Int16Array(width * height)
  for (let i = 0; i < light.length; i++) light[i] = data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]
  const found = []
  const scan = (name, lines, length, across, along) => {
    for (const sign of [1, -1]) {
      const runs = new Uint16Array(lines) // how long the line in each row or column is so far
      // Along the rows in memory for both directions, because jumping between rows is slow.
      const visit = (line, i) => {
        const at = line * across + i * along
        if (sign * (light[at] - light[at - across]) >= 24 && sign * (light[at] - light[at + across]) >= 24) {
          if (++runs[line] === Math.max(64, Math.ceil(48 * scale))) found.push(`${name} ${Math.round(line / scale)}px, near ${Math.round(i / scale)}px`)
        } else runs[line] = 0
      }
      if (along === 1) for (let line = 1; line < lines - 1; line++) for (let i = 0; i < length; i++) visit(line, i)
      else for (let i = 0; i < length; i++) for (let line = 1; line < lines - 1; line++) visit(line, i)
    }
  }
  scan('row', height, width, width, 1)
  scan('column', width, height, 1, width)
  return found
}
