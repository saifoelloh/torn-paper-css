import { expect, test } from '@playwright/test'

test('React, Vue and Svelte paint what plain HTML paints', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }) // no half-finished hover in the picture
  for (const name of ['html', 'react', 'vue', 'svelte']) {
    await page.goto(`/tests/frameworks/${name}.html`)
    const button = page.getByRole('button')
    if (name !== 'html') await button.click()
    await expect(button).toHaveText('Saved 1') // the framework is really running
    await page.mouse.move(0, 0)
    await page.getByLabel('Name').focus()
    await page.getByLabel('Name').evaluate((input) => input.setSelectionRange(0, 0)) // WebKit sometimes selects the text
    // One picture for all four. The threshold only forgives rounding (1 of 255 levels) in the renderer.
    await expect(page).toHaveScreenshot('same-paper.png', { threshold: 0.02, maxDiffPixels: 0 })
  }
})
