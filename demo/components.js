// What only the documentation page needs: the HTML of every example, the list of contents and the theme.
import { start, toast } from '../script/manual.js'

/** The HTML inside an example, read from the page, so that the code and what you see cannot differ. */
function htmlOf(example) {
  const html = example.innerHTML
    .replace(/"data:[^"]*"/g, '"…"') // the build turns a small image into a long address
    .replace(/=""/g, '')
    .replace(/<(br|hr|img|input)\b([^>]*)>/g, '<$1$2 />')
  const indent = html.match(/^\n */)?.[0]
  return (indent ? html.replaceAll(indent, '\n') : html).trim()
}

const contents = document.querySelector('#contents > ul')
for (const section of document.querySelectorAll('main > section[id]')) {
  const { id, dataset } = section
  const title = section.querySelector('h2').textContent
  if (dataset.group) contents.insertAdjacentHTML('beforeend', `<li class="not-first:mt-4"><p class="tp-heading px-[18px] pb-1 text-lg">${dataset.group}</p><ul></ul></li>`)
  contents.lastElementChild.lastElementChild.insertAdjacentHTML('beforeend', `<li><a class="tp-menu-item lg:min-h-9 lg:py-1" href="#${id}">${title}</a></li>`)

  const code = Array.from(section.querySelectorAll('[data-example]'), (example) => `<!-- ${example.dataset.example} -->\n${htmlOf(example)}`)
  section.insertAdjacentHTML(
    'beforeend',
    `<details class="tp-fold xl:col-span-full">
      <summary>HTML</summary>
      <div>
        <pre class="overflow-x-auto text-sm leading-relaxed focus-visible:outline-3 focus-visible:outline-tp-action-ink" dir="ltr" tabindex="0" role="region" aria-label="HTML of ${title}"></pre>
        <button class="tp-btn tp-btn-sm mt-4" data-copy>Copy</button>
      </div>
    </details>`,
  )
  const block = section.querySelector('details:last-child pre')
  block.textContent = code.join('\n\n')
  block.innerHTML = block.innerHTML.replace(/(?<![\w-])tp-[\w-]+/g, '<b>$&</b>') // the names that you came for
}
document.querySelector('main details').open = true

document.addEventListener('click', async ({ target }) => {
  if (target.matches('[data-copy]')) {
    try {
      await navigator.clipboard.writeText(target.previousElementSibling.textContent)
      toast('The HTML is copied', { tone: 'success' })
    } catch {
      toast('This browser does not let the page copy. Select the text instead.', { tone: 'warning' })
    }
  }
  // An app does this itself. The days of a calendar are for its script.
  const toggle = target.closest('button[aria-pressed]:not(td *)')
  toggle?.setAttribute('aria-pressed', toggle.getAttribute('aria-pressed') !== 'true')
})

const { dataset } = document.documentElement
const themes = document.querySelector('fieldset:has([name="theme"])')
if (dataset.theme) themes.querySelector(`[value="${dataset.theme}"]`).checked = true
themes.addEventListener('change', ({ target }) => (target.value ? (dataset.theme = target.value) : delete dataset.theme))

// Only a customer from the list; the README explains it.
const buyer = document.getElementById('buyer')
buyer.addEventListener('input', () => buyer.setCustomValidity(buyer.value && 'Choose a customer from the list.'))
buyer.addEventListener('tp:select', () => buyer.setCustomValidity(''))

document.getElementById('mixed').indeterminate = true // only possible in JavaScript
window.toast = toast // for the `onclick` of the examples

// After the HTML was read, because it adds attributes. A page of your own imports 'thorn-paper-css/script', which starts by itself.
start()
if (location.hash) document.querySelector(location.hash)?.scrollIntoView() // the page has grown since the browser went there
