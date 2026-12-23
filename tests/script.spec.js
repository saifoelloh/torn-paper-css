// The optional script, used by keyboard in a real page. The page is the built catalogue with other content.
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { build } from 'vite'
import { catalogue } from './catalogue.js'

const tabs = (id = 'a') => `
  <nav class="tp-tabs" data-tp="tabs" aria-label="Invoice">
    <a class="tp-tab" href="#${id}-details">Details</a>
    <a class="tp-tab" aria-disabled="true" aria-controls="none">Locked</a>
    <a class="tp-tab" href="#${id}-payments">Payments</a>
    <a class="tp-tab" href="#${id}-history">History</a>
  </nav>
  ${['details', 'payments', 'history'].map((name) => `<section class="tp-paper" id="${id}-${name}"><p id="${id}-${name}-text">${name}</p></section>`).join('')}`

const toasts = (id) => `
  <div class="tp-toasts" id="${id}" data-tp="toasts" popover="manual" role="status" aria-atomic="false">
    <div class="tp-alert tp-toast" data-tp="toast" hidden>
      <p data-tp="text"></p>
      <button class="tp-btn tp-btn-sm" data-tp="action"></button>
      <button class="tp-btn tp-btn-ghost tp-btn-sm tp-btn-icon" data-tp="dismiss" aria-label="Close">✕</button>
    </div>
  </div>`

const start = (page) => page.evaluate(async () => void (window.tp = await import('/script/index.js')))

async function open(page, html, { dir = 'ltr', script = true } = {}) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/script/*.js', (route) => route.fulfill({ contentType: 'text/javascript', body: readFileSync(`script/${route.request().url().split('/').pop()}`) }))
  await page.goto(`${catalogue}?theme=light`)
  await page.evaluate(
    ([html, dir]) => {
      document.documentElement.dir = dir
      document.querySelector('main').innerHTML = `<h1>Test</h1>${html}`
    },
    [html, dir],
  )
  if (script) await start(page)
}

const press = async (page, ...keys) => {
  for (const key of keys) await page.keyboard.press(key)
}

test('it loads without a DOM, and stays about 3 KB', async () => {
  expect(typeof document).toBe('undefined')
  expect(Object.keys(await import('../script/index.js')).sort()).toEqual(['start', 'toast'])
  const { output } = await build({
    configFile: false,
    logLevel: 'error',
    build: { write: false, rolldownOptions: { input: 'script/index.js', preserveEntrySignatures: 'strict' } },
  })
  expect(gzipSync(output[0].code).length).toBeLessThanOrEqual(3200)
})

for (const [dir, forward, back] of [['ltr', 'ArrowRight', 'ArrowLeft'], ['rtl', 'ArrowLeft', 'ArrowRight']]) {
  test(`tabs, ${dir}`, async ({ page }) => {
    await open(page, `${tabs()}<a id="link" href="#a-details-text">Back to the details</a>`, { dir, script: false })
    await expect(page.locator('main section:visible')).toHaveCount(3)
    await page.evaluate(() => document.addEventListener('tp:select', ({ target }) => (window.chosen ??= []).push(target.textContent)))
    await start(page)
    const shown = async (name) => {
      await expect(page.locator('main section:visible')).toHaveText([name.toLowerCase()])
      await expect(page.getByRole('tab', { selected: true })).toHaveText(name)
      await expect(page.locator('[role=tab][tabindex="0"]')).toHaveText(name)
      await expect(page.getByRole('tabpanel', { name })).toBeVisible()
    }
    await shown('Details')
    await page.getByRole('tab', { name: 'Details' }).focus()
    for (const [key, name] of [[forward, 'Payments'], [forward, 'History'], [forward, 'Details'], [back, 'History'], ['Home', 'Details'], ['End', 'History']]) {
      await press(page, key)
      await shown(name)
      await expect(page.locator(':focus')).toHaveText(name)
    }
    await page.getByRole('tab', { name: 'Payments' }).click()
    await shown('Payments')
    await page.click('#link')
    await shown('Details')
    expect(await page.evaluate(() => window.chosen)).toEqual(['Payments', 'History', 'Details', 'History', 'Details', 'History', 'Payments', 'Details'])
  })
}

const menu = `
  <button class="tp-btn" id="button" popovertarget="actions">Actions</button>
  <div class="tp-paper tp-torn tp-popover p-5" data-tp="menu" popover id="actions">
    <ul class="tp-menu">
      <li><a class="tp-menu-item" href="#">Open</a></li>
      <li><button class="tp-menu-item" disabled>Send</button></li>
      <li><button class="tp-menu-item">Copy</button></li>
      <li><button class="tp-menu-item" command="show-modal" commandfor="dialog">Delete</button></li>
    </ul>
  </div>
  <dialog class="tp-dialog" id="dialog" aria-label="Delete"><form method="dialog"><button>Cancel</button></form></dialog>`

test('menu', async ({ page }) => {
  await open(page, menu)
  const [button, list, focused] = [page.locator('#button'), page.locator('#actions'), page.locator(':focus')]
  await button.focus()
  await press(page, 'Enter')
  await expect(focused).toHaveText('Open')
  for (const [key, name] of [['ArrowDown', 'Copy'], ['ArrowUp', 'Open'], ['ArrowUp', 'Delete'], ['ArrowDown', 'Open'], ['End', 'Delete'], ['Home', 'Open'], ['c', 'Copy'], ['x', 'Copy']]) {
    await press(page, key)
    await expect(focused, key).toHaveText(name)
  }
  await press(page, 'Enter')
  await expect(list).toBeHidden()
  await expect(button).toBeFocused()

  await press(page, 'Enter')
  await expect(focused).toHaveText('Open')
  await press(page, 'd', 'Enter')
  await expect(page.locator('#dialog')).toBeVisible()
  await press(page, 'Escape')
  await expect(button).toBeFocused()
})

test('Esc hides a tooltip until the focus leaves, and only the tooltip', async ({ page }) => {
  await open(page, `<dialog open id="dialog"><button id="button" aria-describedby="tip">Size</button><span class="tp-badge tp-tooltip" data-tp="tooltip" role="tooltip" id="tip">240 KB</span><button>Next</button></dialog>`)
  await page.$eval('#dialog', (dialog) => (dialog.close(), dialog.showModal()))
  const tip = page.locator('#tip')
  await press(page, 'Shift')
  await page.locator('#button').focus()
  await expect(tip).toBeVisible()
  await press(page, 'Escape')
  await expect(tip).toBeHidden()
  await expect(page.locator('#dialog')).toBeVisible()
  await page.getByText('Next').focus()
  await expect(tip).not.toHaveAttribute('hidden')
  await page.locator('#button').focus()
  await expect(tip).toBeVisible()
})

test('slider: by keyboard, by code and after a reset', async ({ page }) => {
  await open(page, `<form><input type="range" data-tp="slider" aria-label="Discount" min="20" max="70" value="45" /></form>`)
  const slider = page.getByRole('slider')
  const value = () => slider.evaluate((element) => element.style.getPropertyValue('--tp-value'))
  await expect.poll(value).toBe('50%')
  await slider.focus()
  await press(page, 'End')
  expect(await value()).toBe('100%')
  await slider.evaluate((element) => (element.value = 30))
  expect(await value()).toBe('20%')
  await expect(slider).toHaveValue('30')
  await page.$eval('form', (form) => form.reset())
  await expect.poll(value).toBe('50%')
})

for (const dir of ['ltr', 'rtl']) {
  test(`carousel, ${dir}`, async ({ page }) => {
    const slide = (width) => `<li style="flex:0 0 ${width}px;height:50px;scroll-snap-align:start">Slide</li>`
    await open(
      page,
      `<button data-tp="previous" aria-controls="slides" hidden>Previous</button><button data-tp="next" aria-controls="slides" hidden>Next</button>
      <ul id="slides" data-tp="carousel" tabindex="0" aria-label="Plans" style="display:flex;width:300px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-inline:8px;padding:8px;gap:20px">${[200, 280, 150, 280].map(slide).join('')}</ul>`,
      { dir },
    )
    const [previous, next] = [page.getByText('Previous'), page.getByText('Next')]
    const at = () => page.$eval('#slides', (list) => Math.round(Math.abs(list.scrollLeft)))
    await expect(previous).toHaveAttribute('aria-disabled', 'true')
    await next.focus()
    await press(page, 'Enter')
    await expect.poll(at).toBe(220)
    await expect(previous).not.toHaveAttribute('aria-disabled')
    await press(page, 'Enter')
    await expect.poll(at).toBe(520)
    await press(page, 'Enter')
    await expect(next).toHaveAttribute('aria-disabled', 'true')
    await expect(next).toBeFocused()
    await previous.click()
    await expect.poll(at).toBe(520)
  })
}

test('an alert that is closed gives the focus to what comes next, and the app can keep it', async ({ page }) => {
  const alert = (id) => `<div class="tw:tp-alert" id="${id}">Saved <button data-tp="dismiss" aria-label="Close ${id}">✕</button></div>`
  await open(page, `<button id="before">Before</button>${alert('one')}<button disabled>Off</button>${alert('two')}`)
  await page.getByLabel('Close one').focus()
  await press(page, 'Enter')
  await expect(page.locator('#one')).toBeHidden()
  await expect(page.getByLabel('Close two')).toBeFocused()
  await page.$eval('#two', (alert) => alert.addEventListener('tp:dismiss', (event) => event.preventDefault(), { once: true }))
  await press(page, 'Enter')
  await expect(page.locator('#two')).toBeVisible()
  await press(page, 'Enter')
  await expect(page.locator('#two')).toBeHidden()
  await expect(page.locator('#before')).toBeFocused()
})

test('toast: its time stops while someone is on it, and there is none with an action', async ({ page }) => {
  await page.clock.install()
  await open(page, `<button id="button">Save</button>${toasts('toasts')}<dialog id="dialog" aria-label="Send">${toasts('inside')}</dialog>`)
  const notes = page.locator('.tp-toast:visible')
  await page.locator('#button').focus()
  await page.evaluate(() => {
    tp.toast('<b>Saved</b>', { tone: 'ok' })
    tp.toast('Deleted', { action: { label: 'Undo', onClick: () => (window.undone = true) }, time: 1000 })
  })
  await expect(page.locator('#button')).toBeFocused()
  await expect(notes.locator('p')).toHaveText(['Deleted', '<b>Saved</b>'])
  const [undo, saved] = [await notes.first().boundingBox(), await notes.last().boundingBox()]
  expect(saved.y + saved.height).toBeLessThan(undo.y) // the newest is nearest to the edge

  await page.mouse.move(saved.x + 40, saved.y + 20)
  await page.clock.runFor(20_000)
  await expect(notes).toHaveCount(2)
  await page.mouse.move(5, 5)
  await page.getByText('Undo').focus()
  await page.clock.runFor(20_000)
  await expect(notes).toHaveCount(2)
  await page.locator('#button').focus()
  await page.clock.runFor(7900)
  await expect(notes).toHaveCount(2)
  await page.clock.runFor(200)
  await expect(notes.locator('p')).toHaveText(['Deleted'])
  await page.clock.runFor(60_000)
  await page.getByText('Undo').focus()
  await press(page, 'Enter')
  expect(await page.evaluate(() => window.undone)).toBe(true)
  await expect(notes).toHaveCount(0)
  await expect(page.locator('#button')).toBeFocused()

  await page.evaluate(() => (document.getElementById('dialog').showModal(), tp.toast('Sent')))
  await expect(page.locator('#inside .tp-toast:visible')).toHaveText(/Sent/)
})

test('a dialog opens and closes in a browser without command and commandfor', async ({ page }) => {
  await open(page, '<form action="/wrong"><button command="show-modal" commandfor="dialog">Open</button></form><dialog id="dialog"><button command="close" commandfor="dialog">Close</button></dialog>')
  await page.evaluate(() => {
    delete HTMLButtonElement.prototype.command
    document.getElementById('dialog').addEventListener('command', (event) => event.preventDefault()) // stops what the browser itself does
  })
  await page.getByText('Open').focus()
  await press(page, 'Enter')
  await expect(page.locator('#dialog')).toBeVisible()
  await press(page, 'Enter')
  await expect(page.locator('#dialog')).toBeHidden()
})

test('what is added later works, start() twice is the same as once, and stop() undoes everything', async ({ page }) => {
  await open(page, '<div id="later"></div>', { script: false })
  const html = `${tabs('b')}<input type="range" data-tp="slider" style="--tp-value: 10%;" value="60" aria-label="x" /><button data-tp="dismiss">✕</button>`
  await page.$eval('#later', (element, html) => (element.innerHTML = html), html)
  const before = await page.$eval('#later', (element) => element.innerHTML)
  await page.$eval('#later', (element) => element.replaceChildren())
  await start(page)
  expect(await page.evaluate(() => tp.start() === tp.start())).toBe(true)

  await page.$eval('#later', (element, html) => (element.innerHTML = html), html)
  await expect(page.locator('#later section:visible')).toHaveCount(1)
  await page.getByRole('tab', { name: 'Details' }).focus()
  await press(page, 'ArrowRight')
  await expect(page.locator('#later section:visible')).toHaveText('payments')

  await page.evaluate(() => tp.start()())
  expect(await page.$eval('#later', (element) => element.innerHTML)).toBe(before)
  await press(page, 'ArrowRight')
  await page.getByRole('slider').evaluate((element) => (element.value = 90))
  expect(await page.$eval('#later', (element) => element.innerHTML)).toBe(before)
})

test('axe finds nothing in tabs, an open menu and a toast', async ({ page }) => {
  await open(page, `${tabs()}${menu}${toasts('toasts')}`)
  await page.locator('#button').press('Enter')
  await page.evaluate(() => tp.toast('Deleted', { tone: 'danger', action: { label: 'Undo', onClick() {} } }))
  await expect(page.locator('#actions')).toBeVisible()
  await expect(page.locator('.tp-toast:visible')).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})
