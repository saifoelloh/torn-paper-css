/**
 * page.screenshot() as base64: the whole page, `clip` in the window, or with `fullPage` `clip` in the page.
 * Chromium can make the same picture in less than half the time.
 */
export async function picture(page, { clip, fullPage = !clip, scale = 1 } = {}) {
  if (page.context().browser().browserType().name() !== 'chromium') return (await page.screenshot({ clip, fullPage })).toString('base64')
  const [x, y, height] = await page.evaluate(() => [scrollX, scrollY, document.documentElement.scrollHeight])
  const area = { x: 0, y: 0, width: page.viewportSize().width, height, ...clip }
  if (!fullPage) Object.assign(area, { x: area.x + x, y: area.y + y })
  const session = await page.context().newCDPSession(page)
  const { data } = await session.send('Page.captureScreenshot', { optimizeForSpeed: true, captureBeyondViewport: fullPage, clip: { ...area, scale } })
  await session.detach()
  return data
}

/**
 * Contrast measured on the pixels that were really painted, because a crumpled sheet has no single
 * background colour. Runs in the page: hides the text, then compares each text colour with the worst
 * 3x3 average behind it (single-pixel fold lines are thinner than a letter stroke).
 */
export async function measureText(page) {
  const texts = await page.evaluate(() => {
    const found = []
    const add = (text, style, box) =>
      found.push({
        text: text.trim().slice(0, 40),
        color: style.color,
        minimum: parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.66 && +style.fontWeight >= 700) ? 3 : 4.5,
        box: [box.x + scrollX, box.y + scrollY, box.width, box.height].map(Math.round),
      })
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const element = node.parentElement
      if (!node.data.trim() || !element.checkVisibility() || element.closest('script, option, :disabled')) continue
      if (getComputedStyle(element.closest('caption, th') ?? element).clipPath === 'inset(50%)') continue // only for screen readers
      // only what is visible: an overflowing table or carousel fades out over its last 48px
      const scroller = element.closest('.tp-table-scroll, .tp-carousel, pre')
      const end = scroller?.scrollWidth > scroller?.clientWidth ? scroller.getBoundingClientRect().right - 48 : Infinity
      const list = element.closest('.tp-menu')?.getBoundingClientRect() // what is scrolled out below it lies on something else
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const box of range.getClientRects()) {
        if (box.right <= end && !(box.bottom > list?.bottom)) add(node.data, getComputedStyle(element), box)
      }
    }
    // The text of a control is not a text node. Measured from the top of its first line to the baseline.
    const ruler = document.createElement('canvas').getContext('2d')
    for (const control of document.querySelectorAll('.tp-input:enabled:not([type=file], [type=date], [multiple])')) {
      const style = getComputedStyle(control)
      const text = control.value || control.placeholder
      ruler.font = style.font
      const { x, y, width } = control.getBoundingClientRect()
      const start = parseFloat(style.paddingLeft)
      const box = { x: x + start, y: y + 14, width: Math.min(ruler.measureText(text).width, width - start - parseFloat(style.paddingRight)), height: 16 }
      add(text, control.value ? style : getComputedStyle(control, '::placeholder'), box)
    }
    return found
  })
  await page.addStyleTag({ content: '*, ::placeholder { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; caret-color: transparent }' })
  const image = await picture(page)
  return page.evaluate(
    async ({ texts, image }) => {
      const picture = new Image()
      picture.src = `data:image/png;base64,${image}`
      await picture.decode()
      const canvas = document.createElement('canvas')
      canvas.width = picture.width
      canvas.height = picture.height
      const context = canvas.getContext('2d', { willReadFrequently: true })
      context.drawImage(picture, 0, 0)
      const linear = Array.from({ length: 256 }, (_, v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
      const luminance = (r, g, b) => 0.2126 * linear[r] + 0.7152 * linear[g] + 0.0722 * linear[b]
      const swatch = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
      const rgb = (color) => {
        swatch.fillStyle = color // understands every notation, oklch() included
        swatch.fillRect(0, 0, 1, 1)
        return swatch.getImageData(0, 0, 1, 1).data
      }
      return texts.map(({ text, color, minimum, box }) => {
        const [x, y, w, h] = [Math.max(0, box[0]), box[1], Math.min(box[2], picture.width - Math.max(0, box[0])), box[3]]
        if (w < 3 || h < 3) return { text, ratio: Infinity, minimum }
        const { data } = context.getImageData(x, y, w, h)
        const light = new Float32Array(w * h)
        for (let i = 0; i < light.length; i++) light[i] = luminance(data[i * 4], data[i * 4 + 1], data[i * 4 + 2])
        const [r, g, b] = rgb(color)
        const ink = luminance(r, g, b)
        let ratio = Infinity
        for (let i = w + 1; i < light.length - w - 1; i++) {
          if (i % w === 0 || i % w === w - 1) continue
          const paper = (light[i - w - 1] + light[i - w] + light[i - w + 1] + light[i - 1] + light[i] + light[i + 1] + light[i + w - 1] + light[i + w] + light[i + w + 1]) / 9
          ratio = Math.min(ratio, (Math.max(paper, ink) + 0.05) / (Math.min(paper, ink) + 0.05))
        }
        return { text, ratio: +ratio.toFixed(2), minimum }
      })
    },
    { texts, image },
  )
}

export const tooFaint = (results) => results.filter(({ ratio, minimum }) => ratio < minimum)
