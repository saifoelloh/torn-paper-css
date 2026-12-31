// What a consumer's own Tailwind build does with the package.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { expect, test } from '@playwright/test'
import { componentsMarkdown, rawRoot } from '../scripts/build-docs.mjs'
import { catalogue } from './catalogue.js'

function build(html, tailwind = '"tailwindcss"') {
  const folder = test.info().outputPath('consumer')
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, 'index.html'), html)
  writeFileSync(join(folder, 'in.css'), `@import ${tailwind} source("${folder}");\n@import "${resolve('src/index.css')}";`)
  return execFileSync('npx', ['tailwindcss', '-i', join(folder, 'in.css')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
}

const style = (page, selector, property, pseudo) =>
  page.$eval(selector, (element, [property, pseudo]) => getComputedStyle(element, pseudo).getPropertyValue(property), [property, pseudo])

test('utilities beat modifiers, and modifiers beat bases, in any class order', async ({ page }) => {
  const html = `
    <button id="padded" class="tp-btn px-8">a</button>
    <button id="reversed" class="tp-btn-primary tp-btn">a</button>
    <button id="off" class="tp-btn tp-btn-primary" disabled>a</button>
    <div id="red" class="tp-paper-red-500 tp-paper tp-crumple-0">a<div id="nested" class="tp-paper">b</div></div>
    <div id="edge" class="tp-paper md:tp-torn-b">a</div>
    <a id="ghost" class="tp-btn tp-btn-ghost px-8">a</a>
    <a id="aria-off" class="tp-btn tp-btn-danger" aria-disabled="true">a</a>
    <div id="hex" class="tp-paper tp-paper-[#0000ff]">a</div>
    <button id="green" class="tp-btn tp-paper-[#00ff00]">a</button>
    <div class="tp-alert tp-tone-danger"><span id="badge" class="tp-badge">a</span></div>
    <div class="tp-prose"><a id="in-text" class="tp-btn" href="#">a</a><a id="link" href="#">a</a><p style="width: 120px">The class <code id="code">tp-spinner</code></p><h6 id="small-heading">a</h6><ol id="letters" type="a"><li>a</li></ol></div>
    <ol class="tp-list" type="a"><li id="lettered">a</li></ol>
    <select id="select" class="tp-input" aria-invalid="true"></select>
    <div dir="rtl" lang="en"><select id="rtl" class="tp-input"></select><span id="spinner" class="tp-spinner"></span><div dir="ltr"><select id="back" class="tp-input"></select></div></div>
    <textarea id="long" class="tp-input"></textarea>
    <h2 id="arabic" class="tp-heading text-5xl" lang="ar">a</h2><h2 id="loose" class="tp-heading text-5xl leading-loose" lang="ar">a</h2>
    <fieldset role="radiogroup" aria-invalid="true"><input id="answer" class="tp-check" type="radio"></fieldset>`
  await page.setContent(`<style>${build(html)}</style>${html}`)
  const plain = await style(page, '#nested', 'background-color', '::after')

  expect(await style(page, '#padded', 'padding-left')).toBe('32px')
  expect(await style(page, '#reversed', 'background-color', '::after')).toBe('rgb(18, 74, 168)')
  expect(await style(page, '#ghost', 'padding-left')).toBe('32px')
  expect(await style(page, '#off', 'background-color', '::after')).toBe('rgb(226, 231, 230)')
  expect(await style(page, '#aria-off', 'background-color', '::after')).toBe('rgb(226, 231, 230)')
  expect(await style(page, '#badge', 'background-color')).toBe('rgb(226, 231, 230)') // not the tone of the alert
  expect(await style(page, '#link', 'text-decoration-line')).toBe('underline')
  expect(await style(page, '#in-text', 'text-decoration-line')).toBe('none') // tp-prose styles plain elements only
  expect(await page.$eval('#code', (code) => code.offsetHeight)).toBeLessThan(30) // or people copy half a name
  expect(await style(page, '#small-heading', 'font-weight')).toBe('800') // an editor offers six levels
  expect(await style(page, '#letters', 'list-style-type')).toBe('lower-alpha') // or "see point b" points at nothing
  expect(await style(page, '#lettered', 'content', '::before')).toContain('lower-alpha')
  expect(await style(page, '#hex', 'background-color', '::after')).toBe('rgb(0, 0, 255)')
  expect(await style(page, '#green', 'background-color', '::after')).toBe('rgb(0, 255, 0)')
  expect(await style(page, '#hex', 'color')).toBe('color(xyz-d65 0.9505 1 1.089)') // white on dark paper, black on bright paper
  expect(await style(page, '#green', 'color')).toBe('color(xyz-d65 0 0 0)')
  expect(await style(page, '#select', '--tp-arrow')).toBe(await style(page, '#rtl', '--tp-arrow')) // an invalid select keeps its arrow
  expect(await style(page, '#rtl', '--tp-end')).toBe('left')
  expect(await style(page, '#back', '--tp-end')).toBe('right')
  expect(await style(page, '#long', 'border-top-width')).toBe('11px') // the rim: scrolled text is cut off there
  expect(await style(page, '#spinner', 'animation-direction')).toBe('reverse')
  expect(await style(page, '#arabic', 'line-height')).toBe('67.2px') // text-5xl alone would set it to 48px, the size of the letters
  expect(await style(page, '#loose', 'line-height')).toBe('96px')
  expect(await style(page, '#answer', '--tp-rim')).toBe(await style(page, '#answer', '--tp-torn-radio')) // the question is wrong, so every answer is
  expect(await style(page, '#red', 'background-color', '::after')).not.toBe(plain)
  expect(plain).toBe('rgb(244, 246, 246)') // a nested paper does not inherit the red
  expect(await style(page, '#edge', '--tp-cut-b')).toBe('1')
  await page.setViewportSize({ width: 500, height: 500 })
  expect(await style(page, '#edge', '--tp-cut-b')).toBe('0')
})

test('works with a Tailwind prefix and leaves unused components out', async ({ page }) => {
  const html = '<b class="tw:tp-badge">a</b><div id="tear" class="tw:tp-paper tw:tp-torn-b tw:tp-torn-4">a</div>'
  const css = build(html, '"tailwindcss" prefix(tw)')
  await page.setContent(`<style>${css}</style>${html}`)
  expect(await style(page, '#tear', 'background-size', '::after')).toMatch(/^auto 16px/)
  expect(css).toContain('.tw\\:tp-badge')
  expect(css).not.toContain('tp-table')
})

// The base rules of @tailwindcss/forms, which lie on every control, cut down to what they set.
const formsPlugin = `@layer base {
  input:not([type=checkbox], [type=radio]), select, textarea { appearance: none; background-color: #fff; border-width: 1px; padding: 8px 12px; font-size: 14px; line-height: 20px }
  [type=checkbox], [type=radio] { appearance: none; background-color: #fff; border-width: 1px; padding: 0 }
  input:focus, select:focus, textarea:focus { box-shadow: 0 0 0 2px blue }
  input:checked { background-color: currentColor; background-image: linear-gradient(red, red) }
  input::placeholder { color: red }
  [type=checkbox], [type=radio] { color: blue }
  input:focus { outline: 2px solid transparent; outline-offset: 2px }
}`

test('a plugin that resets forms does not show through', async ({ page }) => {
  const html = `
    <input id="on" class="tp-switch" type="checkbox" role="switch" checked>
    <input id="off" class="tp-switch" type="checkbox" role="switch">
    <input id="box" class="tp-check" type="checkbox">
    <div class="tp-input tp-input-group"><span>Rp</span><input id="grouped" placeholder="1"></div>
    <input id="field" class="tp-input" placeholder="a">`
  await page.setContent(`<style>${build(html)}</style>${html}`)
  const read = () =>
    Promise.all(
      ['#on', '#off', '#box', '#grouped', '#field'].map(async (selector) => {
        await page.focus(selector)
        return page.$eval(selector, (element) => {
          const properties = ['color', 'background-color', 'background-image', 'border-top-width', 'padding-left', 'font-size', 'line-height', 'box-shadow', 'outline-offset']
          return [element.id, ...properties.map((property) => getComputedStyle(element).getPropertyValue(property))]
        })
      }),
    )
  const plain = await read()
  const hint = (selector) => style(page, selector, 'color', '::placeholder')
  expect(await hint('#grouped')).toBe(await hint('#field')) // or it is too faint to read
  await page.addStyleTag({ content: formsPlugin })
  expect(await read()).toEqual(plain)
  expect(await hint('#grouped')).toBe(await hint('#field'))
})

test('docs/components.md is what the catalogue shows', async ({ page }) => {
  await page.goto(catalogue)
  const markdown = readFileSync('docs/components.md', 'utf8')
  expect(markdown, 'npm run docs writes it again').toBe(await componentsMarkdown(page))
  const pictures = [readFileSync('README.md', 'utf8'), markdown].flatMap((text) => [...text.matchAll(/(?:src|srcset)="([^"]+\.(?:webp|svg))"|\]\(([^)\s]+\.(?:webp|svg))\)/g)].map(([, html, md]) => html ?? md))
  expect(pictures.length, 'the pictures are found').toBeGreaterThan(0)
  const missing = pictures.filter((url) => !url.startsWith(rawRoot) || !existsSync(url.slice(rawRoot.length)))
  expect(missing, 'npm run pictures -- <id> takes them').toEqual([])
})

test('the documents name every class, and no class that does not exist', () => {
  const css = execFileSync('grep', ['-rhoE', '^@utility tp-[a-z-]+[*]?', 'src'], { encoding: 'utf8' })
  const classes = css.trim().split('\n').map((line) => line.replace('@utility ', ''))
  const exists = (name) => classes.some((known) => (known.endsWith('*') ? name.startsWith(known.slice(0, -1)) : name === known))
  const named = new Set()
  const wrong = []
  const documents = ['README.md', 'docs/accessibility.md', 'docs/classes.md', 'docs/script.md', 'docs/theming.md']
  for (const line of documents.flatMap((name) => readFileSync(name, 'utf8').split('\n'))) {
    const full = [...line.matchAll(/(?<![\w-])tp-[a-z0-9-]*[a-z0-9](?![\w-])/g)].map(([name]) => name)
    // a short form: `-lg` in the row of `tp-btn-sm`, or `-primary` in the row of `tp-btn`
    const short = [...line.matchAll(/`(-[a-z]+)`/g)].map(([, end]) => full.flatMap((name) => [name + end, name.replace(/-[a-z]+$/, end)]).filter(exists))
    if (full.length) wrong.push(...full.filter((name) => !exists(name)), ...short.filter((names) => !names.length).map(() => line))
    for (const name of [full, short].flat(2)) named.add(name)
  }

  expect(wrong).toEqual([])
  expect(classes.filter((name) => !name.endsWith('*') && !named.has(name))).toEqual([])
})
