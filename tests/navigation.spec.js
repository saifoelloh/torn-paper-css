// What opens above the page. The catalogue shows these parts lying open; here they are really opened.
import { expect, test } from '@playwright/test'
import { catalogue } from './catalogue.js'

const open = async (page, { width = 700, reducedMotion = 'reduce', dir = 'ltr' } = {}) => {
  await page.emulateMedia({ reducedMotion })
  await page.setViewportSize({ width, height: 600 })
  await page.goto(`${catalogue}?theme=light`)
  await page.evaluate((dir) => (document.documentElement.dir = dir), dir)
}
const box = async (page, selector) => {
  const { x, y, width, height } = await page.locator(selector).boundingBox()
  return { left: x, right: x + width, top: y, bottom: y + height, width, height }
}

test('a popover opens at its button, and flips instead of shrinking where there is no room', async ({ page }) => {
  await open(page)
  const button = page.locator('[popovertarget=popover]')
  await button.click()
  const [at, below] = [await box(page, '[popovertarget=popover]'), await box(page, '#popover')]
  expect(below.left).toBeCloseTo(at.left, 0)
  expect(below.top - at.bottom).toBeCloseTo(6, 0)

  await page.keyboard.press('Escape')
  await expect(page.locator('#popover')).toBeHidden()
  await button.evaluate((element) => (element.style.cssText = 'position:fixed;right:0;bottom:0'))
  await button.click()
  const [corner, flipped] = [await box(page, '[popovertarget=popover]'), await box(page, '#popover')]
  expect(flipped.right).toBeCloseTo(corner.right, 0)
  expect(corner.top - flipped.bottom).toBeCloseTo(6, 0)
  expect(flipped.width).toBeCloseTo(below.width, 0)
})

test('without an anchor a popover is in the middle', async ({ page }) => {
  await open(page)
  await page.$eval('#popover', (element) => element.showPopover())
  const { left, right, top, bottom } = await box(page, '#popover')
  expect(left + right).toBeCloseTo(700, 0)
  expect(top + bottom).toBeCloseTo(600, 0)
})

test('the navigation is a row on a wide screen and a popover on a small one', async ({ page }) => {
  await open(page, { width: 1280 })
  const [list, button] = [page.locator('#nav-menu'), page.locator('[popovertarget=nav-menu]')]
  await expect(list).toBeVisible()
  await expect(button).toBeHidden()
  await page.setViewportSize({ width: 320, height: 600 })
  await expect(list).toBeHidden()
  await button.click()
  await expect(list).toBeVisible()
  const { left, right } = await box(page, '#nav-menu')
  expect(left).toBeGreaterThanOrEqual(0)
  expect(right).toBeLessThanOrEqual(320)
})

test('a tooltip shows on focus and on hover, and stays while the pointer moves onto it', async ({ page }) => {
  await open(page)
  const [button, tip] = [page.locator('[aria-describedby=tip]'), page.locator('#tip')]
  await expect(tip).toBeHidden()
  await page.keyboard.press('Shift') // keyboard mode, so :focus-visible applies
  await button.focus()
  await expect(tip).toBeVisible()
  await button.blur()
  await expect(tip).toBeHidden()
  await button.hover()
  const [at, above] = [await box(page, '[aria-describedby=tip]'), await box(page, '#tip')]
  expect(at.top - above.bottom).toBeCloseTo(0, 0) // no gap that the pointer falls into
  expect((above.left + above.right) / 2).toBeCloseTo((at.left + at.right) / 2, 0)
  await page.mouse.move((above.left + above.right) / 2, above.bottom - 14, { steps: 12 })
  await page.waitForTimeout(400)
  await expect(tip).toBeVisible()
  await tip.evaluate((element) => (element.hidden = true)) // what a script does on Esc
  await expect(tip).toBeHidden()
})

for (const [id, dir, side] of [['drawer', 'ltr', 'right'], ['drawer', 'rtl', 'left'], ['drawer-start', 'ltr', 'left'], ['drawer-bottom', 'ltr', 'bottom']]) {
  test(`#${id} lies against the ${side} in ${dir}, and its corner button closes it`, async ({ page }) => {
    await open(page, { dir })
    await page.click(`[commandfor=${id}]`)
    const drawer = await box(page, `#${id}`)
    const gaps = { left: drawer.left, right: 700 - drawer.right, top: drawer.top, bottom: 600 - drawer.bottom }
    const free = { left: 'right', right: 'left', bottom: 'top' }[side]
    for (const [edge, gap] of Object.entries(gaps)) edge === free ? expect(gap).toBeGreaterThan(40) : expect(gap, edge).toBeCloseTo(0, 0)
    await page.click(`#${id} .tp-dialog-close button`)
    await expect(page.locator(`#${id}`)).toBeHidden()
  })
}

test('what opens moves into place, but not with reduced motion', async ({ page }) => {
  const still = (selector) => page.$eval(selector, (element) => getComputedStyle(element).transitionDuration.split(', ').every((time) => time === '0s'))
  await open(page)
  for (const selector of ['#menu', '#drawer', '#dialog']) expect(await still(selector), selector).toBe(true)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const selector of ['#menu', '#drawer', '#dialog']) expect(await still(selector), selector).toBe(false)
})

test('the catalogue lists every section, and shows and copies its HTML', async ({ page, browserName }) => {
  await open(page)
  const sections = await page.$$eval('main > section:has(h2)', (all) => all.map((section) => [`#${section.id}`, section.querySelector('details:last-child > div > pre')?.textContent.includes('class="tp-')]))
  expect(sections.filter(([, hasCode]) => !hasCode), 'sections without a class name in the HTML they show: data-example goes on an element around the component').toEqual([])
  expect(await page.$$eval('#contents a', (all) => all.map((link) => link.getAttribute('href')))).toEqual(sections.map(([id]) => id))

  await page.getByRole('button', { name: 'Contents' }).click()
  await page.locator('#contents').getByText('Badges').click()
  await expect(page.getByRole('heading', { name: 'Badges' })).toBeInViewport()
  await page.locator('#badges > details > summary').click()
  if (browserName === 'chromium') await page.context().grantPermissions(['clipboard-read', 'clipboard-write']) // the others have no such permission
  await page.locator('#badges [data-copy]').click()
  await expect(page.locator('.tp-toast:visible', { hasText: 'copied' })).toBeVisible()
  if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('<!-- Badges -->\n' + (await page.$eval('#badges [data-example]', (example) => example.innerHTML.trim().replaceAll(/\n */g, '\n'))))
})
