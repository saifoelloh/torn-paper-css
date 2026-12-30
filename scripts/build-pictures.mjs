// Makes the pictures in the documents from the built demo: docs/images/*.webp and docs/images/components/*.webp.
// `npm run pictures -- dialogs menus` makes only the pictures of those sections of the catalogue.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { chromium } from '@playwright/test'
import { build, preview } from 'vite'
import { opened } from './build-docs.mjs'

const only = process.argv.slice(2)

const board = `
  <main class="grid grid-cols-[1.15fr_1fr_1fr] items-start gap-9 p-9">
    <section class="tp-paper tp-torn grid gap-5 px-9 py-9">
      <h1 class="tp-heading text-3xl">New customer</h1>
      <div class="tp-field">
        <label class="tp-label" for="name">Name</label>
        <input class="tp-input" id="name" value="Ilham Baskara" />
      </div>
      <div class="tp-field">
        <label class="tp-label" for="account">Account number</label>
        <input class="tp-input" id="account" value="0O1l 8820" aria-invalid="true" />
        <p class="tp-error">Use digits only, 10 in total.</p>
      </div>
      <div class="tp-field">
        <label class="tp-label" for="price">Price</label>
        <div class="tp-input tp-input-group"><span>Rp</span><input id="price" value="1.250.000" /></div>
      </div>
      <div class="grid grid-cols-2">
        <label class="tp-choice"><input class="tp-check" type="checkbox" checked /> Send a copy</label>
        <label class="tp-choice"><input class="tp-switch" type="checkbox" role="switch" checked /> Remind</label>
      </div>
      <div class="flex gap-4">
        <button class="tp-btn tp-btn-primary">Save</button>
        <button class="tp-btn">Cancel</button>
        <button class="tp-btn tp-btn-ghost">Help</button>
      </div>
    </section>
    <div class="grid gap-9">
      <section class="tp-paper tp-stock-yellow tp-torn px-9 py-8">
        <h2 class="tp-heading text-2xl">INV-2041</h2>
        <dl class="tp-list mt-1">
          <div><dt>Rice, 50 kg</dt><dd>Rp760.000</dd></div>
          <div><dt>Cooking oil</dt><dd>Rp310.000</dd></div>
        </dl>
        <hr class="tp-perforation my-4 border-current!" />
        <p class="tp-heading text-4xl">Rp1.070.000</p>
      </section>
      <div class="tp-alert tp-tone-danger"><strong>Not sent.</strong> The address was refused.</div>
      <div class="tp-alert tp-tone-success"><strong>Paid.</strong> Toko Sinar paid today.</div>
      <div class="tp-group">
        <button class="tp-btn">Day</button><button class="tp-btn" aria-pressed="true">Week</button><button class="tp-btn">Month</button>
      </div>
    </div>
    <div class="grid gap-9">
      <div>
        <nav class="tp-tabs"><a class="tp-tab" aria-current="page">Dates</a><a class="tp-tab">Payments</a><a class="tp-tab">Notes</a></nav>
        <section class="tp-paper tp-torn-x tp-torn-b px-6 pt-5 pb-7">
          <table class="tp-calendar">
            <thead><tr>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => `<th>${day}</th>`).join('')}</tr></thead>
            <tbody>
              ${[14, 21].map((monday) => `<tr>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<td><button ${monday + i === 23 ? 'aria-pressed="true"' : ''}>${monday + i}</button></td>`).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </section>
      </div>
      <div class="flex items-start justify-between gap-4">
        <div class="tp-paper tp-torn tp-popover p-5">
          <ul class="tp-menu">
            <li><button class="tp-menu-item">Send a copy</button></li>
            <li><button class="tp-menu-item" aria-pressed="true">Remind me</button></li>
            <li><hr class="tp-crease my-2" /></li>
            <li><button class="tp-menu-item tp-menu-item-danger">Delete</button></li>
          </ul>
        </div>
        <p class="grid justify-items-start gap-3 pt-3">
          <span class="tp-badge">Draft</span><span class="tp-badge tp-tone-info">New</span><span class="tp-badge tp-tone-success">Paid</span><span class="tp-badge tp-tone-warning">Waiting</span><span class="tp-badge tp-tone-danger">Failed</span>
        </p>
      </div>
    </div>
  </main>`

await build({ logLevel: 'error' })
const server = await preview({ preview: { port: 4180, host: '127.0.0.1' }, logLevel: 'error' })
const browser = await chromium.launch()

/** A picture of the page at one and a half times its size, for sharp screens. `html` replaces what is in the body. */
async function shoot(theme, html) {
  const page = await browser.newPage({ viewport: { width: 1200, height: html ? 600 : 750 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce' })
  await page.goto(`${server.resolvedUrls.local[0]}demo/?theme=${theme}`)
  if (html) await page.evaluate((html) => (document.body.innerHTML = html), html)
  await page.evaluate(() => document.fonts.ready)
  const picture = await page.screenshot({ fullPage: Boolean(html) })
  await page.close()
  return picture.toString('base64')
}

/** Writes a WebP file. With two pictures the second one covers the right half, along a slanted line. */
async function save(name, ...pictures) {
  const page = await browser.newPage()
  const base64 = await page.evaluate(async (pictures) => {
    const [left, right] = await Promise.all(pictures.map(async (picture) => createImageBitmap(await (await fetch(`data:image/png;base64,${picture}`)).blob())))
    const { width, height } = left
    const canvas = new OffscreenCanvas(width, height)
    const context = canvas.getContext('2d')
    context.drawImage(left, 0, 0)
    if (right) {
      context.beginPath()
      for (const [x, y] of [[0.55, 0], [1, 0], [1, 1], [0.45, 1]]) context.lineTo(x * width, y * height)
      context.clip()
      context.drawImage(right, 0, 0)
    }
    const reader = new FileReader()
    reader.readAsDataURL(await canvas.convertToBlob({ type: 'image/webp', quality: 0.7 }))
    await new Promise((resolve) => (reader.onload = resolve))
    return reader.result.split(',')[1]
  }, pictures)
  await page.close()
  mkdirSync(dirname(`docs/images/${name}.webp`), { recursive: true })
  writeFileSync(`docs/images/${name}.webp`, Buffer.from(base64, 'base64'))
  console.log(`docs/images/${name}.webp`, `${Math.round((base64.length * 3) / 4 / 1024)} KB`)
}

/** A picture of each section of the catalogue: only its examples, and what opens from it. */
async function shootSections() {
  const page = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce' })
  await page.clock.setFixedTime('2026-12-23T12:00:00') // the calendar marks today, and its picture must not change
  const catalogue = `${server.resolvedUrls.local[0]}demo/components.html`
  await page.goto(catalogue)
  const ids = only.length ? only : await page.$$eval('main > section[id]', (all) => all.map((section) => section.id))
  const png = async (element) => (await element.screenshot({ animations: 'disabled' })).toString('base64')

  for (const id of ids) {
    for (const [theme, suffix] of [['light', ''], ['dark', '-dark']]) {
      await page.goto(`${catalogue}?theme=${theme}`)
      await page.evaluate(() => document.fonts.ready)
      const section = page.locator(`main > section#${id}`)
      await section.evaluate((shown) => {
        shown.parentElement.querySelectorAll(':scope > section').forEach((other) => (other.hidden = other !== shown))
        shown.querySelectorAll(':scope > div:first-child, :scope > details:last-child').forEach((part) => (part.style.display = 'none'))
      })
      await save(`components/${id}${suffix}`, await png(section))
      if (!opened[id]) continue
      await page.click(opened[id].press)
      // what lies behind shows through the torn edge; transparent and not hidden, which would take the focus and close the list
      await section.evaluate((shown, show) => {
        const open = document.querySelector(show)
        shown.querySelectorAll('*').forEach((part) => (part.contains(open) || open.contains(part) ? null : (part.style.opacity = '0')))
      }, opened[id].show)
      await save(`components/${id}-open${suffix}`, await png(page.locator(opened[id].show)))
    }
  }
  await page.close()
}

if (!only.length) {
  for (const theme of ['light', 'dark']) await save(`components-${theme}`, await shoot(theme, board))
  await save('demo', await shoot('light'), await shoot('dark'))
}
await shootSections()

await browser.close()
await server.close()
