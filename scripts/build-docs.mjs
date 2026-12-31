// Writes docs/components.md: what the catalogue says and the HTML it shows, to read on GitHub.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { build, preview } from 'vite'

/** What a section does not show until something is pressed: what to press, and what to take a picture of then. */
export const opened = {
  combobox: { press: '#buyer', show: '.tp-popover:has(#buyers)' },
  menus: { press: '[popovertarget="menu"]', show: '#menu' },
  popovers: { press: '[popovertarget="several"]', show: '#several' },
  dialogs: { press: '[commandfor="dialog"]', show: '#dialog > .tp-paper' },
}

/** Pictures come from the repository, because the npm package does not contain them. */
export const rawRoot = 'https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/'

const picture = (name, title) => `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${rawRoot}docs/images/components/${name}-dark.webp">
  <img src="${rawRoot}docs/images/components/${name}.webp" alt="${title}">
</picture>`

const classes = (html) => {
  const names = [...html.matchAll(/class="([^"]*)"/g)].flatMap(([, list]) => list.match(/(?<![\w-])tp-[a-z0-9-]*[a-z0-9]/g) ?? [])
  return [...new Set(names)].map((name) => `\`${name}\``).join(' ')
}

/** The catalogue as Markdown. A test compares the file with it. */
export async function componentsMarkdown(page) {
  const sections = await page.$$eval('main > section[id]', (all) =>
    all.map((section) => {
      const text = section.querySelector('h2 + p').cloneNode(true)
      for (const code of text.querySelectorAll('code')) code.replaceWith(`\`${code.textContent}\``)
      return {
        id: section.id,
        group: section.dataset.group,
        title: section.querySelector('h2').textContent,
        text: text.textContent.trim().replace(/\s+/g, ' '),
        html: section.querySelector('details:last-child pre').textContent,
      }
    }),
  )
  const parts = sections.map(({ id, group, title, text, html }) =>
    [
      group && `## ${group}`,
      `### ${title}`,
      text,
      picture(id, title),
      opened[id] && picture(`${id}-open`, `${title}, opened`),
      `\`\`\`html\n${html}\n\`\`\``,
      `[Classes](classes.md): ${classes(html)}`,
    ]
      .filter(Boolean)
      .join('\n\n'),
  )
  return `<!-- Made by \`npm run docs\` from demo/components.html. Change it there. -->

# Components

A picture and the HTML of every example in the catalogue. [Classes](classes.md) says what each class goes on and what it needs.

${parts.join('\n\n')}
`
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await build({ logLevel: 'error' })
  const server = await preview({ preview: { port: 4180, host: '127.0.0.1' }, logLevel: 'error' })
  const browser = await chromium.launch()
  const page = await browser.newPage()
  await page.goto(`${server.resolvedUrls.local[0]}demo/components.html`)
  writeFileSync('docs/components.md', await componentsMarkdown(page))
  await browser.close()
  await server.close()
}
