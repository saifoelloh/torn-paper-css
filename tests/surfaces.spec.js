// Every text colour against a whole texture tile of every paper, so the result does not depend on
// where a fold happens to land in the demo. Runs in all three engines.
import { expect, test } from '@playwright/test'
import { measureText } from './contrast.js'

const [muted, action, danger] = ['var(--tp-color-muted)', 'var(--tp-color-action-ink)', 'var(--tp-color-danger-ink)']

// [classes, text colours that are allowed on it besides its own]
const papers = [
  ['tp-ground', muted],
  ['tp-paper', muted, action, danger],
  ['tp-paper tp-stock-pink'],
  ['tp-paper tp-stock-blue'],
  ['tp-paper tp-stock-yellow'],
  ['tp-paper tp-paper-emerald-200 tp-crumple-45'],
  ...['info', 'success', 'warning', 'danger'].map((tone) => [`tp-alert tp-tone-${tone}`, muted]),
  ['fold', muted, action, danger], // and a menu item under the pointer
]

const lines = (text) => `${`${text} `.repeat(9).slice(0, 88)}\n`.repeat(44)
// beside the sign of an alert, not on it
const texts = (name, colours) =>
  ['inherit', ...colours].map((colour) => `<p style="position:absolute;inset:24px 24px 24px 80px;font:16px/1.2 monospace;white-space:pre;color:${colour}">${lines(`${name} ${colour}`)}</p>`).join('')
const small = (where) => `<p class="tp-hint">hint ${where}</p><p class="tp-error">error ${where}</p><a class="tp-btn tp-btn-ghost" href="#">ghost ${where}</a>`

// what has its own paper must not keep the ink of the paper it lies on
const nested = (paper) => `<div class="${paper}" style="padding:24px">${small(`on ${paper}`)}
  <div class="tp-alert">${small(`in alert on ${paper}`)}</div>
  <details class="tp-fold" open><summary>fold on ${paper}</summary><div>${small(`in fold on ${paper}`)}</div></details>
  <table class="tp-table"><thead><tr><th><a class="tp-link" href="#">link in a heading on ${paper}</a></th><th></th></tr></thead><tbody><tr aria-selected="true"><td>${small(`in row on ${paper}`)}</td><td><span class="tp-badge">badge on ${paper}</span></td></tr></tbody></table></div>`

for (const theme of ['light', 'dark']) {
  test(`text on every paper, ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 960, height: 900 })
    await page.goto(`/demo/?theme=${theme}`)
    const size = 'position:relative;height:900px;overflow:hidden'
    const blocks = papers.map(([paper, ...colours]) =>
      paper === 'fold'
        ? `<details class="tp-fold" open><summary></summary><div style="${size}">${texts(paper, colours)}</div></details>`
        : `<div class="${paper}" style="${size}">${texts(paper, colours)}</div>`,
    )
    const pressed = ['tp-btn', 'tp-btn tp-btn-primary', 'tp-btn tp-btn-danger'].map(
      (name) => `<button class="${name}" style="--tp-crumple:var(--tp-crumple-pressed)">Pressed ${name}, wide enough for a fold</button>`,
    )
    await page.evaluate((html) => (document.body.innerHTML = html), [...blocks, ...papers.slice(0, 6).map(([paper]) => nested(paper)), ...pressed].join(''))
    const worst = {}
    for (const { text, ratio } of await measureText(page)) worst[text] = Math.min(worst[text] ?? Infinity, ratio)
    expect(Object.entries(worst).filter(([, ratio]) => ratio < 4.5)).toEqual([])
  })
}
