// For tests that walk through demo/components.html, so that a new component is checked as soon as it is in there.
import { picture } from './contrast.js'

export const catalogue = '/demo/components.html'

const roles = ['button', 'link', 'checkbox', 'radio', 'switch', 'slider', 'spinbutton', 'tab', 'menuitem', 'combobox', 'textbox']
const operable = ['a', 'button', 'input', 'select', 'textarea', 'summary', '[tabindex]', ...roles.map((role) => `[role=${role}]`)].join()

/** Everything that people operate, found by tag or role; `filter` is a selector that it has to match as well. */
export const controls = (page, filter = '*') => page.locator(`:is(${operable}):is(${filter})`).filter({ visible: true }).elementHandles()

/** The opening tag, to name an element in a failed test. */
export const tag = (element) => element.evaluate((element) => element.outerHTML.match(/^<[^>]*>/)[0])

/** What makes the page scroll sideways: how many pixels, and the elements that reach that far. `[]` if it does not. */
export const tooWide = (page) =>
  page.evaluate(() => {
    const wide = document.documentElement.scrollWidth - innerWidth
    if (wide <= 0) return []
    const farthest = [...document.body.querySelectorAll('*')].filter((element) => {
      const { left, right } = element.getBoundingClientRect()
      return Math.abs(right + scrollX - innerWidth - wide) < 2 || Math.abs(left + scrollX + wide) < 2 // the second one from right to left
    })
    const innermost = farthest.filter((element) => !farthest.some((other) => other !== element && element.contains(other)))
    return [`${wide}px too wide`, ...innermost.map((element) => element.outerHTML.slice(0, 120))]
  })

/** How many pixels of an element and its surroundings change by at least `ratio` to 1 when `change` runs. */
export async function changedPixels(page, element, change, ratio = 3) {
  await element.evaluate((element) => element.scrollIntoView({ block: 'center' }))
  const { x, y, width, height } = await element.boundingBox()
  const clip = { x: Math.max(0, x - 8), y: Math.max(0, y - 8), width: width + 16, height: height + 16 }
  const before = await picture(page, { clip })
  await change()
  const after = await picture(page, { clip })
  return page.evaluate(
    async ({ images, ratio }) => {
      const [a, b] = await Promise.all(
        images.map(async (image) => {
          const loaded = new Image()
          loaded.src = `data:image/png;base64,${image}`
          await loaded.decode()
          const { width, height } = loaded
          const context = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')
          context.drawImage(loaded, 0, 0)
          const { data } = context.getImageData(0, 0, width, height)
          const linear = (v) => (v / 255) ** 2.2
          return Array.from({ length: data.length / 4 }, (_, i) => 0.2126 * linear(data[i * 4]) + 0.7152 * linear(data[i * 4 + 1]) + 0.0722 * linear(data[i * 4 + 2]))
        }),
      )
      return a.filter((v, i) => (Math.max(v, b[i]) + 0.05) / (Math.min(v, b[i]) + 0.05) >= ratio).length
    },
    { images: [before, after], ratio },
  )
}
