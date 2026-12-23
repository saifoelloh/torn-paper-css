// Buttons in a real product: any brand colour, any paper, any state.
import { expect, test } from '@playwright/test'
import { measureText } from './contrast.js'

async function show(page, html, theme = 'light') {
  await page.goto(`/demo/components.html?theme=${theme}`)
  await page.evaluate((html) => (document.body.innerHTML = html), html)
}
const style = (page, selector, property, pseudo) =>
  page.$eval(selector, (element, [property, pseudo]) => getComputedStyle(element, pseudo)[property], [property, pseudo])

// deep, pale, almost black, and three around the point where the text on it turns from white to black
const brands = ['#7a1fa2', '#ffd02e', '#111111', '#2277d3', '#e91e63', '#ff5722']

for (const theme of ['light', 'dark']) {
  test(`one brand colour gives readable text, links and focus, ${theme}`, async ({ page }) => {
    const label = (name) => `<span>${`${name} `.repeat(12)}</span>`
    const row = `<tr aria-selected="true"><td><a class="tp-btn tp-btn-ghost">${label('row')}</a></td></tr>`
    const faint = []
    for (const brand of brands) {
      await show(
        page,
        `<style>:root { --tp-color-action: ${brand} }</style><div class="tp-paper p-8">
          <button class="tp-btn tp-btn-primary">${label('primary')}</button>
          <button class="tp-btn tp-btn-primary" aria-pressed="true">${label('pressed')}</button>
          <a class="tp-btn tp-btn-ghost">${label('link')}</a><table class="tp-table">${row}</table></div>`,
        theme,
      )
      expect(await style(page, '.tp-paper', '--tp-focus')).toBe(await style(page, '.tp-paper', '--tp-link')) // measured once, as a link
      for (const { text, ratio } of await measureText(page)) if (ratio < 4.5) faint.push(`${brand} ${text.slice(0, 8)} ${ratio}`)
    }
    expect(faint).toEqual([])
  })
}

test('the tick has the colour that is readable on the brand colour', async ({ page }) => {
  await show(page, '<style>:root { --tp-color-action: #ffd02e }</style><input class="tp-check" type="checkbox" checked><button class="tp-btn tp-btn-primary">a</button>')
  const [r, g, b, opacity] = await page.$eval('.tp-check', (element) => {
    const context = document.createElement('canvas').getContext('2d')
    context.fillStyle = getComputedStyle(element, '::before').backgroundColor
    context.fillRect(0, 0, 1, 1)
    return [...context.getImageData(0, 0, 1, 1).data]
  })
  expect(opacity).toBe(255)
  expect(Math.max(r, g, b)).toBeLessThan(10)
})

test('a danger button does not take the text colour of a primary one', async ({ page }) => {
  await show(page, '<style>:root { --tp-color-on-action: #00ff00 }</style><button class="tp-btn tp-btn-danger">a</button>')
  expect(await style(page, '.tp-btn', 'color')).not.toBe('rgb(0, 255, 0)')
})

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

test('an input is a scrap too, and shows its focus inside the mask', async ({ page }) => {
  await show(page, '<input class="tp-btn" type="submit" value="Kirim">')
  expect(await style(page, 'input', 'backgroundImage')).toContain('image/webp')
  expect(await style(page, 'input', 'maskImage')).toContain('url(')
  await page.keyboard.press('Shift') // keyboard mode, so :focus-visible applies; Safari does not tab to buttons
  await page.focus('input')
  expect(await style(page, 'input', 'boxShadow')).toContain('inset')
})

test('a busy button keeps its width and colour, and is not faded even if it is also disabled', async ({ page }) => {
  await show(page, `<style>* { transition: none !important }</style>${['', 'aria-busy="true"', 'aria-busy="true" disabled'].map((state) => `<button class="tp-btn tp-btn-primary" ${state}>Simpan</button>`).join('')}`)
  const looks = await page.$$eval('.tp-btn', (buttons) =>
    buttons.map((button) => [button.offsetWidth, getComputedStyle(button).color, getComputedStyle(button).opacity, getComputedStyle(button, '::after').backgroundColor].join()),
  )
  expect(new Set(looks).size).toBe(1)
  expect(await style(page, '[aria-busy]', 'animationName', '::after')).toBe('tp-punch')
  const duration = () => style(page, '[aria-busy]', 'animationDuration', '::after').then(parseFloat)
  const normal = await duration()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await duration()).toBeGreaterThan(normal * 3)
})

test('three sizes, and a square one for an icon', async ({ page }) => {
  await show(page, ['tp-btn-sm', '', 'tp-btn-lg'].map((size) => `<button class="tp-btn ${size}">Simpan</button><button class="tp-btn tp-btn-icon ${size}">x</button>`).join(''))
  const boxes = await page.$$eval('.tp-btn', (buttons) => buttons.map((button) => [button.offsetWidth, button.offsetHeight]))
  expect(boxes.map(([, height]) => height)).toEqual([44, 44, 52, 52, 60, 60])
  for (const [width, height] of [boxes[1], boxes[3], boxes[5]]) expect(width).toBe(height)
})

test('an input is as high as a button of the same size, alone and in a group', async ({ page }) => {
  await show(page, ['-sm', '', '-lg'].map((size) => {
    const [button, input] = [`tp-btn ${size && `tp-btn${size}`}`, `tp-input ${size && `tp-input${size}`}`]
    return `<button class="${button}">a</button><input class="${input}"><select class="${input}"></select><div class="${input} tp-input-group"><span>Rp</span><input><button class="tp-btn tp-btn-sm">a</button></div>`
  }).join(''))
  const heights = await page.$$eval('body > *', (all) => all.map((element) => element.offsetHeight))
  expect(heights).toEqual([44, 44, 44, 44, 52, 52, 52, 52, 60, 60, 60, 60])
})

test('a complete code stays in its cells', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 })
  await show(page, '<div class="tp-paper px-[48px]"><input class="tp-input tp-otp" maxlength="6"></div>')
  await page.focus('input')
  await page.keyboard.type('4081529')
  expect(await page.$eval('input', (input) => [input.value, input.scrollLeft])).toEqual(['408152', 0])
})

test('what the browser finds wrong is torn on, also around the input and the button that show it', async ({ page }) => {
  const parts = ['<div class="tp-input tp-input-group"><input required></div>', '<input class="tp-switch" type="checkbox" required>', '<div class="tp-group"><label class="tp-btn"><input type="radio" name="a" required>a</label></div>']
  await show(page, `<form>${parts.join('')}<button>send</button></form>`)
  const torn = () =>
    page.$$eval('.tp-input-group, .tp-switch, .tp-group > label', (all) =>
      all.map((one) => [null, '::before', '::after'].some((pseudo) => getComputedStyle(one, pseudo).backgroundImage.includes(encodeURIComponent('#9a220a')))),
    )
  expect(await torn()).toEqual([false, false, false])
  await page.click('form > button')
  expect(await torn()).toEqual([true, true, true])
  await page.$eval('form', (form) => (form.noValidate = true)) // then the app decides, and aria-invalid says so
  expect(await torn()).toEqual([false, false, false])
})

test('chosen and busy are visible without colour, also with forced colours', async ({ page }) => {
  for (const variant of ['', 'tp-btn-primary', 'tp-btn-ghost']) {
    const states = ['', 'aria-pressed="false"', 'aria-current="false"', 'aria-pressed="true"', 'aria-current="page"', 'aria-busy="true"']
    await show(page, states.map((state) => `<button class="tp-btn ${variant}" ${state}>Nota</button>`).join(''))
    const looks = (pseudo, property) => page.$$eval('.tp-btn', (all, [pseudo, property]) => all.map((one) => getComputedStyle(one, pseudo)[property]), [pseudo, property])
    const drawn = await looks('::after', 'backgroundImage')
    expect(new Set(drawn.slice(0, 3)).size).toBe(1)
    for (const image of drawn.slice(3)) expect(image).not.toBe(drawn[0])
    await page.emulateMedia({ forcedColors: 'active' })
    const borders = [await looks(null, 'borderBottomWidth'), await looks(null, 'borderBottomStyle')]
    expect(borders).toEqual([
      ['2px', '2px', '2px', '8px', '8px', '2px'],
      ['solid', 'solid', 'solid', 'solid', 'solid', 'dotted'],
    ])
    await page.emulateMedia({ forcedColors: null })
  }
})

test('in dark mode a button on coloured paper is light, and one on a dark strip inside it is not', async ({ page }) => {
  await show(page, '<div class="tp-paper tp-stock-pink"><button id="on" class="tp-btn">a</button><div class="tp-alert"><button id="in" class="tp-btn">a</button></div></div>', 'dark')
  expect(await style(page, '#on', 'backgroundColor', '::after')).toBe('rgb(255, 255, 255)')
  expect(await style(page, '#in', 'backgroundColor', '::after')).toBe('rgb(74, 84, 104)')
  await page.$$eval('button', (buttons) => buttons.forEach((button) => (button.disabled = true)))
  expect(await style(page, '#on', 'backgroundColor', '::after')).toBe('rgb(226, 231, 230)')
  expect(await style(page, '#in', 'backgroundColor', '::after')).toBe('rgb(39, 45, 56)')
})

test('a disabled ghost button does not react to hover', async ({ page }) => {
  await show(page, '<button class="tp-btn tp-btn-ghost" disabled>a</button>')
  await page.hover('.tp-btn', { force: true })
  expect(await style(page, '.tp-btn', 'textDecorationThickness')).toBe('2px')
})
