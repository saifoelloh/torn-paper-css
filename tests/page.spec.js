import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { catalogue, tooWide } from './catalogue.js'
import { measureText, tooFaint } from './contrast.js'

const pages = { page: '/demo/', components: catalogue }
// Small enough that a missing tick or another tint fails. `threshold` is the colour difference that still counts as equal.
const exact = { threshold: 0.05, maxDiffPixels: 5 }
// `CLASSES=tp-badge` compares only the sections that use one of these classes; if none does, all of them.
const classes = process.env.CLASSES?.split(',').filter(Boolean)
const uses = (section, classes) =>
  [section, ...section.querySelectorAll('[class]')].some((element) => [...element.classList].some((name) => classes.includes(name.split(':').pop())))

for (const [name, path] of Object.entries(pages)) {
  for (const theme of ['light', 'dark']) {
    test(`${name}, ${theme}`, async ({ page }, { project }) => {
      await page.clock.setFixedTime('2026-12-23T12:00:00') // the demo counts from today, and its picture must not change
      await page.goto(`${path}?theme=${theme}${project.name === 'right-to-left' ? '&dir=rtl' : ''}`)
      await page.evaluate(() => document.fonts.ready)

      expect(await tooWide(page)).toEqual([])
      if (name === 'components') {
        expect(await page.locator('main > :not(h1, section)').count(), 'outside a <section>, so not in any picture').toBe(0)
        const sections = await page.locator('main > section').all()
        const used = []
        if (classes?.length) for (const section of sections) if (await section.evaluate(uses, classes)) used.push(section)
        const wanted = used.length ? used : sections
        if (classes?.length) console.log(`comparing ${wanted.length} of ${sections.length} sections`)
        for (const section of sections) {
          // Alone under the heading, so its picture stays the same when another section comes or goes. Without the heading
          // it would stand beside the button for the contents, and be narrower than on a phone.
          await section.evaluate((shown) => shown.parentElement.querySelectorAll(':scope > section').forEach((other) => (other.hidden = other !== shown)))
          // The scroll position stays from one section to the next, and moves a line of pixels: pass the others too.
          if (!wanted.includes(section)) {
            await section.scrollIntoViewIfNeeded()
            continue
          }
          const title = await section.evaluate((element) => element.ariaLabel ?? element.querySelector('h2').textContent)
          await expect.soft(section).toHaveScreenshot(`${title}-${theme}.png`, exact)
        }
        await page.$$eval('main > section', (all) => all.forEach((one) => (one.hidden = false)))
      } else if (theme === 'light') await expect.soft(page).toHaveScreenshot('page.png', { fullPage: true, ...exact })

      const { violations } = await new AxeBuilder({ page }).analyze()
      expect.soft(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target).join()])).toEqual([])

      const texts = await measureText(page)
      expect(texts.length).toBeGreaterThan(30)
      expect(tooFaint(texts), 'too faint against the worst spot in the box of its line, where a torn edge or a frame counts too').toEqual([])
    })
  }
}
