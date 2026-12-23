// Generates src/assets.css: the crumple texture, the torn-edge strips and the fibre grain.
// Everything is seeded, so the same input always gives the same paper.
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const TILE = 640 // px, texture tile
const PIXELS = TILE * TILE

function random(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// --- Crumple -------------------------------------------------------------------------------

const wrap = (d) => d - TILE * Math.round(d / TILE) // distance on a torus keeps the tile seamless
const at = (x, y) => ((y + TILE) % TILE) * TILE + ((x + TILE) % TILE)
const mapPixels = (fn) => {
  const out = new Float64Array(PIXELS)
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) out[y * TILE + x] = fn(x, y)
  return out
}
const slope = (h) => mapPixels((x, y) => 0.3 * (h[at(x + 1, y)] - h[at(x - 1, y)]) + 0.4 * (h[at(x, y + 1)] - h[at(x, y - 1)]))
const curvature = (h) => mapPixels((x, y) => h[at(x + 1, y)] + h[at(x - 1, y)] + h[at(x, y + 1)] + h[at(x, y - 1)] - 4 * h[at(x, y)])

/** Box blur, run twice per axis, wrapping around the tile. */
function blur(source, radius) {
  let h = source
  for (const index of [at, (x, y) => at(y, x), at, (x, y) => at(y, x)]) {
    const out = new Float64Array(PIXELS)
    for (let j = 0; j < TILE; j++) {
      let sum = 0
      for (let t = -radius; t <= radius; t++) sum += h[index(t, j)]
      for (let i = 0; i < TILE; i++) {
        out[index(i, j)] = sum / (2 * radius + 1)
        sum += h[index(i + radius + 1, j)] - h[index(i - radius, j)]
      }
    }
    h = out
  }
  return h
}

/** Shading of a sheet that was crumpled and flattened again: -1 shadow, 0 flat, 1 light. */
function crumple(seed) {
  const next = random(seed)
  const waves = (count, low, high, size) =>
    Array.from({ length: count }, () => {
      const k = () => Math.round((low + next() * (high - low)) * (next() < 0.5 ? -1 : 1))
      return [k(), k(), next() * 6.283, size * (0.5 + next())]
    })
  const bends = [...waves(4, 1, 3, 5), ...waves(6, 6, 14, 0.7)] // folds are almost straight, not ruler-straight
  const bent = (fn) => (x, y) => bends.reduce((sum, [a, b, phase, size]) => sum + size * fn((6.283 * (a * x + b * y)) / TILE + phase), 0)
  const bendX = mapPixels(bent(Math.sin))
  const bendY = mapPixels(bent(Math.cos))

  // Squared distance to the nearest point is a continuous surface with straight creases. The
  // difference of two such surfaces is made of flat facets that meet in ridges and valleys.
  function addSurface(height, count, amount) {
    const width = TILE / Math.sqrt(count)
    const points = Array.from({ length: count }, () => [next() * TILE, next() * TILE, (next() - 0.5) * width * width * 0.5])
    const block = 20
    const reach = block * 0.71 + 26
    for (let by = 0; by < TILE; by += block) {
      for (let bx = 0; bx < TILE; bx += block) {
        const gaps = points.map((p) => Math.hypot(wrap(bx + block / 2 - p[0]), wrap(by + block / 2 - p[1])))
        const limit = Math.min(...gaps.map((d, i) => (d + reach) ** 2 + points[i][2]))
        const nearby = points.filter((p, i) => Math.max(0, gaps[i] - reach) ** 2 + p[2] <= limit)
        for (let y = by; y < by + block; y++) {
          for (let x = bx; x < bx + block; x++) {
            const i = y * TILE + x
            let nearest = Infinity
            for (const p of nearby) nearest = Math.min(nearest, wrap(x + bendX[i] - p[0]) ** 2 + wrap(y + bendY[i] - p[1]) ** 2 + p[2])
            height[i] += (amount * nearest) / width
          }
        }
      }
    }
  }
  const surface = (layers) => {
    const height = new Float64Array(PIXELS)
    for (const [count, amount] of layers) {
      addSurface(height, count, amount / 2)
      addSurface(height, count, -amount / 2)
    }
    return height
  }

  const folds = surface([[7, 1], [20, 0.8], [60, 0.5]])
  const wrinkles = surface([[260, 0.55], [700, 0.4]])
  const creased = blur(curvature(folds).map(Math.abs), 9)
  const strongest = creased.reduce((a, b) => Math.max(a, b), 0)
  const fine = wrinkles.map((h, i) => h * Math.min(1, 0.06 + Math.max(0, creased[i] / strongest - 0.12) * 2.2)) // wrinkles gather at folds

  const light = slope(folds)
  const glow = blur(light, 15)
  const fineLight = slope(fine)
  const lines = blur(curvature(folds.map((h, i) => h + fine[i])), 1)
  const shade = light.map((v, i) => 0.7 * v + 0.39 * glow[i] + 1.1 * fineLight[i] - 0.6 * lines[i])

  const mean = shade.reduce((a, b) => a + b) / PIXELS
  const deviation = Math.sqrt(shade.reduce((a, b) => a + (b - mean) ** 2, 0) / PIXELS)
  return Array.from(shade, (v) => Math.tanh((v - mean) / deviation / 1.9))
}

/** Grayscale for `multiply`: folds only ever darken the paper, so light text never loses contrast. */
async function encodeTexture(shades) {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const base64 = await page.evaluate(
    async ({ shades, size }) => {
      const canvas = new OffscreenCanvas(size, size)
      const context = canvas.getContext('2d')
      const image = context.createImageData(size, size)
      shades.forEach((s, i) => image.data.fill(225 + s * (s > 0 ? 30 : 110), i * 4, i * 4 + 3).fill(255, i * 4 + 3, i * 4 + 4))
      context.putImageData(image, 0, 0)
      const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.5 })
      const bytes = new Uint8Array(await blob.arrayBuffer())
      return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
    },
    { shades, size: TILE },
  )
  await browser.close()
  return `url("data:image/webp;base64,${base64}")`
}

// --- Torn edges ----------------------------------------------------------------------------

const svgUrl = (svg) => `url("data:image/svg+xml,${svg.replaceAll('<', '%3C').replaceAll('>', '%3E').replaceAll('#', '%23')}")`

/** Seamless 1D noise in 0..1; octaves are [points per period, amplitude]. */
function noise(seed, period, octaves) {
  const next = random(seed)
  const layers = octaves.map(([n, amp]) => ({ n, amp, v: Array.from({ length: n }, next) }))
  const total = octaves.reduce((sum, [, amp]) => sum + amp, 0)
  return (x) =>
    layers.reduce((sum, { n, amp, v }) => {
      const p = ((x / period) % 1) * n
      const i = Math.floor(p)
      const u = (p - i) ** 2 * (3 - 2 * (p - i))
      return sum + amp * (v[i] * (1 - u) + v[(i + 1) % n] * u)
    }, 0) / total
}

/** Rough, matted fibres on a wide lip. Too fine to see on small tears, so only the rip uses it. */
const FIBRES =
  `<filter id='f' x='0' y='0' width='100%' height='100%'>` +
  `<feTurbulence type='fractalNoise' baseFrequency='.16 .2' numOctaves='3' seed='8' stitchTiles='stitch'/>` +
  `<feDiffuseLighting lighting-color='#fff' surfaceScale='1.6'><feDistantLight azimuth='235' elevation='60'/></feDiffuseLighting>` +
  `<feComposite in2='SourceGraphic' operator='in'/></filter>`

/**
 * One torn edge as two strips of the same length: `tear` is the area that is gone (used as a mask),
 * `lip` is the same area plus the white core of the paper (painted on top of the sheet).
 * Lengths are whole multiples of the depth, so a strip scaled to any whole-pixel depth tiles without gaps.
 * The outermost `rim` stays empty: at a screen scale such as 150% Chrome blends the outer pixels into the opposite
 * side of the strip, which drew a line across the paper. The mask of the components cuts that rim off, and their
 * `clip-path` a little more: 12% of the depth, which is still outside the shallowest tear.
 */
function edge(side, seed, { length, depth, waves, wander, rough, core, fine = 2, step = 4, rim = 1.4, least = 0.5, fibrous }) {
  const vertical = side === 'l' || side === 'r'
  const per = (n) => Math.max(3, Math.round((n * length) / 960))
  const slow = noise(seed, length, [[per(waves), 1], [per(waves * 2.6), 0.6]])
  const ragged = noise(seed + 1, length, [[per(37), 1], [per(90), 0.6]])
  const teeth = noise(seed + 2, length, [[per(230), 1]])
  const lift = noise(seed + 3, length, [[per(6), 1], [per(17), 0.8], [per(60), 0.35]])
  const nibble = noise(seed + 4, length, [[per(110), 1], [per(220), 0.6]])
  const [w, h] = vertical ? [depth, length] : [length, depth]
  const place = (x, d) => ({ t: [x, d], b: [x, depth - d], l: [d, x], r: [depth - d, x] })[side]
  const path = (at) => {
    // One step past both ends, so the contour of a hole draws no line where two strips meet. Not closed, or it
    // would run back along the rim. It stays half its own width away from the rim as well.
    const points = [place(-step, rim)]
    for (let x = -step; x <= length + step; x += step) points.push(place(x, Math.max(rim + 0.5, depth * Math.tanh(at((x + length) % length) / depth)))) // eases off instead of ending flat at the full depth
    points.push(place(length + step, rim))
    return `M${points.map((p) => p.map((n) => +n.toFixed(1)).join(' ')).join('L')}`
  }
  const tear = (x) => least + slow(x) * wander + ragged(x) * rough + teeth(x) * fine
  const lip = (x) => tear(x) + 0.6 + Math.max(0, lift(x) - (fibrous ? 0.12 : 0.28)) ** 2 * core + nibble(x) * fine
  const svg = (body, height = h) => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${height}' viewBox='0 0 ${w} ${height}'>${body}</svg>`)
  const lipPath = path(lip)
  return {
    tear: svg(`<path d='${path(tear)}'/>`),
    // Fibre is slightly see-through, so it is white on white paper, tinted on dyed paper and grey on dark paper.
    lip: svg(fibrous ? `${FIBRES}<path fill='#fff' filter='url(#f)' d='${lipPath}'/>` : `<path fill='#fff' fill-opacity='.74' d='${lipPath}'/>`),
    // The same lip around a hole: a dark contour keeps the boundary visible on white paper.
    hole: svg(`<path fill='#fff' fill-opacity='.74' stroke='#1a2036' stroke-opacity='.75' d='${lipPath}'/>`),
    // Shadow the lip throws on the paper below it; neighbours are drawn too so the blur tiles.
    shade: svg(
      `<filter id='b' x='-5%' width='110%' height='200%'><feGaussianBlur stdDeviation='7'/></filter>` +
        `<g filter='url(#b)' opacity='.55'><path id='p' d='${lipPath}' transform='translate(0 9)'/><use href='#p' x='${-w}'/><use href='#p' x='${w}'/></g>`,
      h * 1.5,
    ),
  }
}

/** Checkbox and radio: one ragged outline each, as a mask, plus the white rim around the hole. */
function hole(seed, round) {
  const next = random(seed)
  const wobble = Array.from({ length: 44 }, () => next())
  const outline = (inset, jitter) =>
    wobble
      .map((n, i) => {
        const angle = (i / wobble.length) * 2 * Math.PI
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
        const square = Math.min(1 / Math.max(Math.abs(cos), Math.abs(sin)), 1.36)
        const radius = (13.6 - inset - jitter * (inset ? wobble[(i + 17) % 44] : n)) * (round ? 1 : square)
        return `${(14 + cos * radius).toFixed(1)} ${(14 + sin * radius).toFixed(1)}`
      })
      .join('L')
  const svg = (body) => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 28'>${body}</svg>`)
  const outer = `M${outline(0, 1.6)}z`
  return {
    shape: svg(`<path d='${outer}'/>`),
    rim: svg(`<path fill='#fff' fill-rule='evenodd' stroke='#1a2036' stroke-opacity='.75' d='M-2-2h32v32h-32zM${outline(2.2, 1.6)}z'/>`),
  }
}

const lines = [`--tp-image-crumple: ${await encodeTexture(crumple(7))};`]
for (const [i, side] of ['t', 'r', 'b', 'l'].entries()) {
  const length = i % 2 ? 640 : 1600
  const { tear, lip } = edge(side, 11 + i * 31, { length, depth: 32, waves: 5, wander: 12, rough: 3.8, least: 1.5, core: { t: 40, r: 64, b: 80, l: 36 }[side] })
  lines.push(`--tp-image-tear-${side}: ${tear};`, `--tp-image-lip-${side}: ${lip};`)
}
for (const [i, side] of ['t', 'r', 'b', 'l'].entries()) {
  const small = { length: i % 2 ? 240 : 480, depth: 16, waves: 14, wander: 4, rough: 2.6, core: { t: 12, r: 26, b: 32, l: 8 }[side], fine: 1.4, step: 2, rim: 1, least: 0.9 }
  const { tear, lip, hole } = edge(side, 401 + i * 31, small)
  lines.push(`--tp-image-scrap-tear-${side}: ${tear};`, `--tp-image-scrap-lip-${side}: ${lip};`, `--tp-image-hole-${side}: ${hole};`)
}
for (const [name, round] of [['check', false], ['radio', true]]) {
  const { shape, rim } = hole(round ? 5 : 9, round)
  lines.push(`--tp-image-${name}: ${shape};`, `--tp-image-${name}-rim: ${rim};`)
}
const above = edge('t', 211, { length: 1680, depth: 56, waves: 3, wander: 30, rough: 5, core: 80, fibrous: true })
const below = edge('b', 307, { length: 1680, depth: 56, waves: 3, wander: 34, rough: 5, core: 16, fibrous: true })
lines.push(`--tp-image-rip-tear-t: ${above.tear};`, `--tp-image-rip-lip-t: ${above.lip};`, `--tp-image-rip-shade: ${above.shade};`)
lines.push(`--tp-image-rip-tear-b: ${below.tear};`, `--tp-image-rip-lip-b: ${below.lip};`)
// --- What is wrong, and the signs before a message -----------------------------------------

// The edge of the hole has torn on, down to red paper. The reds are --tp-color-danger of each mode; an SVG cannot read it.
const RED = { '': '#9a220a', '-dark': '#ffaa96' }
const torn = (width, height, red, fibre, core, rule = '') =>
  svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'>` +
      `<path fill='#fff' stroke='#1a2036' stroke-opacity='.75'${rule} d='${fibre}'/><path fill='${red}'${rule} d='${core}'/></svg>`,
  )

/** The lower edge of a field: a strip that tiles like the other small edges, with a few deep bites. The rim below it stays empty, see `edge`. */
function tornEdge(seed, length = 480, depth = 16) {
  const bites = noise(seed, length, [[6, 1], [15, 0.5]])
  const teeth = noise(seed + 1, length, [[60, 1], [120, 0.8]])
  const nibble = noise(seed + 2, length, [[70, 1]])
  const red = (x) => 6.2 + Math.max(0, bites(x) - 0.3) * 7.5 + teeth(x) * 2.4
  const path = (at) => {
    const points = []
    for (let x = -3; x <= length + 3; x += 3) points.push(`${x} ${(depth - Math.min(at((x + length) % length), depth - 2)).toFixed(1)}`)
    return `M-3 ${depth - 0.9}L${points.join('L')}L${length + 3} ${depth - 0.9}` // not closed, see `edge`
  }
  return (colour) => torn(length, depth, colour, path((x) => red(x) + 1.2 + nibble(x) ** 2 * 3), path(red))
}

/** The scrap in a slot (tp-switch, tp-slider): only its white lip and contour. The paper is a plain layer below, so nothing has to be masked and it can have a shadow. */
function handle(seed) {
  const next = random(seed)
  const outline = (inset, jitter) =>
    Array.from({ length: 40 }, (_, i) => {
      const angle = (i / 40) * 2 * Math.PI
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
      const radius = (13.4 - inset - jitter * next()) / Math.max(Math.abs(cos), Math.abs(sin))
      return `${(14 + cos * radius).toFixed(1)} ${(14 + sin * radius).toFixed(1)}`
    }).join('L')
  return svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 28' preserveAspectRatio='none'>` +
      `<path fill='#fff' fill-rule='evenodd' d='M${outline(0, 1.3)}zM${outline(2.4, 1.5)}z'/></svg>`,
  )
}

/** Checkbox and radio: torn wider all the way round, so it also shows when the box is ticked. */
function tornRing(seed, round) {
  const next = random(seed)
  const outline = (inset, jitter) =>
    `M-2-2h32v32h-32zM${Array.from({ length: 26 }, (_, i) => {
      const angle = (i / 26) * 2 * Math.PI
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
      const radius = (13.6 - inset - jitter * next()) * (round ? 1 : Math.min(1 / Math.max(Math.abs(cos), Math.abs(sin)), 1.36))
      return `${(14 + cos * radius).toFixed(1)} ${(14 + sin * radius).toFixed(1)}`
    }).join('L')}z`
  const [fibre, core] = [outline(5.6, 1), outline(3.9, 1.2)]
  return (colour) => torn(28, 28, colour, fibre, core, " fill-rule='evenodd'")
}

/** The sign before a message: a shape torn out by hand. A mask, so it always has the colour of the words. */
function tornSign(seed, shapes) {
  const next = random(seed)
  const ragged = (corners) =>
    corners
      .flatMap(([x, y], i) => {
        const [u, v] = corners[(i + 1) % corners.length]
        const steps = Math.max(1, Math.round(Math.hypot(u - x, v - y) / 2.4))
        return Array.from({ length: steps }, (_, k) => [x + ((u - x) * k) / steps, y + ((v - y) * k) / steps].map((n) => (n + (next() - 0.5) * 1.1).toFixed(1)).join(' '))
      })
      .join('L')
  return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='20' height='22' viewBox='0 0 20 22'><path fill-rule='evenodd' d='M${shapes.map(ragged).join('zM')}z'/></svg>`)
}

lines.push(`--tp-image-handle: ${handle(3)};`)
const edges = { 'torn-edge': tornEdge(140), 'torn-check': tornRing(9, false), 'torn-radio': tornRing(5, true) }
for (const [name, draw] of Object.entries(edges)) for (const [mode, red] of Object.entries(RED)) lines.push(`--tp-image-${name}${mode}: ${draw(red)};`)
const signs = {
  // with a flag and a foot, or it would be the exclamation mark upside down
  info: [[[8, 1.2], [12.6, 1.4], [12.4, 5.6], [8.2, 5.4]], [[5.4, 8.2], [12.6, 8], [12.6, 17.4], [15.6, 17.6], [15.4, 20.8], [5, 20.6], [5.2, 17.6], [8.4, 17.4], [8.4, 11.2], [5.4, 11.2]]],
  error: [[[6.6, 1.5], [13.6, 1.1], [11.7, 14], [8.4, 14.2]], [[7.9, 16.4], [12.3, 16.2], [12, 20.6], [8.1, 20.8]]],
  warning: [[[10, 1.4], [19.4, 20.2], [0.8, 20.4]], [[8.9, 8], [11.4, 8], [10.8, 17], [9.4, 17]]],
  success: [[[1.4, 11.8], [4.4, 9], [8, 13.6], [16.4, 2.6], [18.8, 4.6], [8.4, 19.6]]],
}
for (const [name, shapes] of Object.entries(signs)) lines.push(`--tp-image-sign-${name}: ${tornSign(name.length, shapes)};`)

const css = `/* Generated by scripts/build-assets.mjs. Do not edit. */\n:root,\n:host {\n  ${lines.join('\n  ')}\n}\n`
writeFileSync(new URL('../src/assets.css', import.meta.url), css)
console.log(`src/assets.css ${(css.length / 1024).toFixed(1)} KB`)
