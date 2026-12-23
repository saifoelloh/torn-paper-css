// Buttons in a real product: any brand colour, any paper, any state.
import { expect, test } from '@playwright/test'

async function show(page, html, theme = 'light') {
  await page.goto(`/demo/components.html?theme=${theme}`)
  await page.evaluate((html) => (document.body.innerHTML = html), html)
}
const style = (page, selector, property, pseudo) =>
  page.$eval(selector, (element, [property, pseudo]) => getComputedStyle(element, pseudo)[property], [property, pseudo])

test('a popover made of paper stays where it is put and has no box of its own', async ({ page }) => {
  for (const paper of ['tp-paper', 'tp-alert']) {
    const place = 'top:auto;left:auto;right:30px;bottom:20px;width:200px;height:90px'
    await show(page, `<div popover="manual" id="plain" style="${place}"></div><div popover="manual" id="paper" class="${paper}" style="${place}"></div>`)
    await page.$$eval('[popover]', (elements) => elements.forEach((element) => element.showPopover()))
    expect(await page.locator('#paper').boundingBox()).toEqual(await page.locator('#plain').boundingBox())
    expect(await style(page, '#paper', 'backgroundColor')).toBe('rgba(0, 0, 0, 0)')
    expect(await style(page, '#paper', 'borderTopWidth')).toBe('0px')
  }
})
