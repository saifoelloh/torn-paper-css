// A small invoice app for one shop. `invoices` is all it knows, and `render()` writes that to the page.
// Nothing is stored or sent: where a real app would call its server, `work()` waits a moment.
import { toast } from 'thorn-paper-css/script'

const $ = (id) => document.getElementById(id)
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format
const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

function inDays(days) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + days)
  return date
}

/* ---- what the shop knows ---- */

let invoices = [
  { number: 2047, customer: 'Blue Door Cafe', email: 'orders@bluedoor.example.com', sent: 0, due: 14, payment: 'by bank transfer', items: [['Flour 25 kg, 2 sacks', 76], ['Sunflower oil, 1 case', 31], ['Sugar 10 kg', 18]] },
  { number: 2046, customer: 'Lantern Books', email: 'office@lantern.example,com', sent: -1, due: 13, payment: 'by card', items: [['Coffee beans 5 kg', 95], ['Paper cups, 500', 24.5]], failed: true },
  { number: 2045, customer: 'Little Oak Nursery', email: 'kitchen@littleoak.example.com', sent: -4, due: 10, payment: 'by card', items: [['Apples 12 kg', 27.6], ['Milk, 24 bottles', 33.6]], paid: true },
  { number: 2044, customer: 'Mill Street Bakery', email: 'hello@millstreet.example.com', sent: -17, due: -3, payment: 'by bank transfer', items: [['Rye flour 25 kg, 4 sacks', 148], ['Yeast 1 kg', 9.5]] },
  { number: 2043, customer: 'Riverside Hostel', email: 'desk@riverside.example.com', sent: -20, due: 10, payment: 'by bank transfer', items: [['Rice 25 kg, 2 sacks', 82], ['Lentils 10 kg', 26]], paid: true },
  { number: 2042, customer: 'Station Kiosk', email: 'kiosk@station.example.com', sent: -26, due: -12, payment: 'in cash', items: [['Lemonade, 10 crates', 120], ['Crisps, 4 boxes', 52]] },
  { number: 2041, customer: 'Garden Club', email: 'club@garden.example.com', sent: -25, due: 5, payment: 'by bank transfer', items: [['Tea, 6 tins', 41.4]] },
].map((invoice) => ({ ...invoice, sent: inDays(invoice.sent), due: inDays(invoice.due) }))

let nextNumber = 2048 // only counts up, so a deleted invoice can come back under its own number
let page = 0
let chosen // opened, saved or brought back last; its row is marked

const perPage = 5
const nameOf = ({ number }) => `INV-${number}`
const totalOf = ({ items }) => items.reduce((sum, [, price]) => sum + price, 0)
const daysLate = ({ due }) => Math.round((inDays(0) - due) / 86_400_000)
const statusOf = (invoice) => (invoice.paid ? 'Paid' : invoice.failed ? 'Not sent' : daysLate(invoice) > 0 ? 'Overdue' : 'Waiting')
const tones = { Paid: 'tp-tone-ok', 'Not sent': 'tp-tone-danger', Overdue: 'tp-tone-warn', Waiting: 'tp-tone-info' }

// By the id of the tab: what it shows, and what it says when there is nothing to show.
const filters = {
  'tab-all': [() => true, 'No invoices'],
  'tab-unpaid': [({ paid }) => !paid, 'Everything is paid'],
  'tab-overdue': [(invoice) => statusOf(invoice) === 'Overdue', 'Nothing is overdue'],
  'tab-paid': [({ paid }) => paid, 'Nothing is paid yet'],
}
const chosenTab = () => $('tabs').querySelector('[aria-selected="true"]').id
const listOf = (tab) => invoices.filter(filters[tab][0])

/* ---- writing it to the page ---- */

/** A copy of a <template> with its texts filled in. */
function copy(id, texts) {
  const part = $(id).content.cloneNode(true)
  for (const element of part.querySelectorAll('[data-text]')) {
    element.textContent = texts[element.dataset.text] ?? ''
    element.hidden = !element.textContent
  }
  return part
}

function receipt(invoice) {
  const { customer, sent, due, payment, remind, note } = invoice
  const terms = {
    Paid: `Paid ${payment}.`,
    'Not sent': 'Not sent, because the email address is wrong.',
    Overdue: `Due ${longDate(due)}, ${plural(daysLate(invoice), 'day')} late.`,
    Waiting: `Due ${longDate(due)}, ${payment}.${remind ? ' The customer gets a reminder three days before.' : ''}`,
  }
  const part = copy('receipt', {
    number: nameOf(invoice),
    who: `${customer}, ${longDate(sent)}`,
    total: money(totalOf(invoice)),
    terms: terms[statusOf(invoice)],
    note: note && `Note: ${note}`,
  })
  for (const [what, price] of invoice.items) {
    const [term, value] = ['dt', 'dd'].map((name) => document.createElement(name))
    term.textContent = what
    value.textContent = money(price)
    part.querySelector('dl').append(term, value)
  }
  return part
}

/** Shows only the buttons that make sense for this invoice. */
function offer(part, invoice) {
  const open = ['paid', invoice.reminded ? 'reminded' : 'remind']
  const possible = ['open', 'delete', ...{ Paid: ['unpaid'], 'Not sent': ['correct'], Overdue: open, Waiting: open }[statusOf(invoice)]]
  for (const button of part.querySelectorAll('[data-do]')) button.hidden = !possible.includes(button.dataset.do)
}

function row(invoice) {
  const { number, customer, due } = invoice
  const part = copy('row', { number: nameOf(invoice), customer, due: shortDate(due), status: statusOf(invoice), total: money(totalOf(invoice)) })
  const [open, more] = part.querySelectorAll('td > button')
  const menu = part.querySelector('[popover]')
  part.firstElementChild.dataset.invoice = number
  part.firstElementChild.ariaSelected = invoice === chosen ? 'true' : null
  part.querySelector('.tp-badge').classList.add(tones[statusOf(invoice)])
  open.id = `open-${number}`
  more.id = `more-${number}`
  menu.id = `menu-${number}`
  more.setAttribute('popovertarget', menu.id)
  more.setAttribute('aria-label', `Actions for ${nameOf(invoice)}`)
  offer(menu, invoice)
  return part
}

function emptyRow() {
  const nothing = !invoices.length
  return copy('empty', {
    title: filters[chosenTab()][1],
    advice: nothing ? 'Write one with the form. Load the page again to get the examples back.' : 'The other tabs have more.',
    action: nothing ? 'Write an invoice' : 'Show all invoices',
  })
}

function pageButton(index) {
  const item = document.createElement('li')
  item.innerHTML = `<button class="tp-btn" id="page-${index}" aria-label="Page ${index + 1}">${index + 1}</button>`
  if (index === page) item.firstChild.setAttribute('aria-current', 'page')
  return item
}

function render() {
  const focused = document.activeElement
  const focusedRow = [...$('rows').children].indexOf(focused.closest('tr'))

  // the list
  const list = listOf(chosenTab())
  const pages = Math.max(1, Math.ceil(list.length / perPage))
  page = Math.min(page, pages - 1)
  const from = page * perPage
  const visible = list.slice(from, from + perPage)
  $('rows').replaceChildren(...(visible.length ? visible.map(row) : [emptyRow()]))
  $('pages').replaceChildren(...Array.from({ length: pages }, (_, index) => pageButton(index)))
  $('paging').hidden = pages === 1
  $('shown').textContent = pages === 1 ? plural(list.length, 'invoice') : `${from + 1} to ${from + visible.length} of ${plural(list.length, 'invoice')}`
  $('download').hidden = !list.length
  $('download-tip').textContent = `CSV, ${plural(list.length, 'invoice')}`
  for (const tab of $('tabs').children) tab.querySelector('span').textContent = listOf(tab.id).length

  // the invoice that could not be sent
  const failed = invoices.find((invoice) => statusOf(invoice) === 'Not sent')
  if (failed && $('failed').hidden) {
    $('failed-title').textContent = `${nameOf(failed)} was not sent`
    $('failed-label').textContent = `Email of ${failed.customer}`
    $('failed-email').value = failed.email
    tell($('failed-email'), problem($('failed-email')))
  }
  $('failed').hidden = !failed

  // the strip across the page; only two of the examples are late, and a new invoice is not
  const late = listOf('tab-overdue')
  const isReminded = late.every(({ reminded }) => reminded)
  const oldest = Math.max(...late.map(daysLate))
  $('overdue-title').textContent = `${['Nothing is', 'One invoice is', 'Two invoices are'][late.length]} overdue`
  $('overdue-text').textContent = !late.length
    ? 'Nobody needs a reminder today.'
    : `${late.length > 1 ? 'The oldest' : 'It'} is ${plural(oldest, 'day')} late.${isReminded ? ' Reminders went out today, so the next ones can go tomorrow.' : ''}`
  $('overdue').classList.toggle('tp-stock-pink', late.length > 0)
  $('overdue').classList.toggle('tp-stock-blue', !late.length)
  $('remind-all').hidden = !late.length
  $('remind-all').ariaDisabled = isReminded ? 'true' : null
  $('show-overdue').textContent = late.length ? 'Show them' : 'Show all invoices'

  // the two receipts
  const owed = listOf('tab-unpaid')
  const sum = (some) => money(some.reduce((sum, invoice) => sum + totalOf(invoice), 0))
  $('owed').textContent = sum(owed)
  $('owed-text').textContent = owed.length ? `On ${plural(owed.length, 'invoice')}. ${late.length ? sum(late) : 'Nothing'} of it is overdue.` : 'Everybody has paid.'
  $('newest').hidden = !invoices.length
  if (invoices.length) $('newest').replaceChildren(receipt(invoices[0]))

  // The button that had the focus is a new one now. If its row is gone, the same button in the row that took its place.
  if (focused.isConnected) return
  const place = $('rows').children[focusedRow] ?? $('rows').lastElementChild
  const next = $(focused.id) ?? place.querySelector(`[id^="${focused.id.split('-')[0]}-"]`) ?? place.querySelector('button')
  next.focus({ preventScroll: true })
}

/** Goes to an invoice in the list and marks it. */
function show(invoice) {
  chosen = invoice
  if (!listOf(chosenTab()).includes(invoice)) $('tab-all').click()
  page = Math.floor(listOf(chosenTab()).indexOf(invoice) / perPage)
  render()
  $(`open-${invoice.number}`).focus({ preventScroll: true })
  $(`open-${invoice.number}`).scrollIntoView({ block: 'center' })
}

const notes = []
/** Not more than two notes at once, or they cover the list on a phone. */
function say(text, options) {
  notes.push(toast(text, options))
  if (notes.length > 2) notes.shift()()
}

/** Stands for a call to a server. A second press while it runs does nothing. */
function work(button, label, done) {
  if (button.ariaBusy === 'true') return
  const text = button.textContent
  button.style.minWidth = `${button.offsetWidth}px` // a shorter word must not move what stands next to it
  button.ariaBusy = 'true'
  button.textContent = label
  setTimeout(() => {
    button.style.minWidth = ''
    button.ariaBusy = null
    button.textContent = text
    done()
  }, 900)
}

/* ---- what is wrong with a field ---- */

const amountOf = (text) => Number(text.replace(/[$,\s]/g, ''))

/** A sentence that says how to fix it, or nothing when the field is right. */
function problem({ name, value, validity }) {
  const text = value.trim()
  if (name === 'customer' && !text) return 'Write who the invoice is for.'
  if (name === 'what' && !text) return 'Write what you sold, for example: Flour 25 kg.'
  if (name === 'email') {
    if (!text) return 'Write the address the invoice goes to.'
    if (validity.typeMismatch || !/\.\w+$/.test(text)) return 'Check the address. It should look like name@example.com.'
  }
  if (name === 'amount') {
    if (!text) return 'Write the amount, for example: 120.50.'
    if (!/^\$?\s*(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(text)) return 'Use digits, and a point before the cents: 120.50.'
    if (!amountOf(text)) return 'The amount has to be more than 0.'
    if (amountOf(text) >= 1_000_000) return 'The amount has to be less than 1,000,000.'
  }
  return ''
}

const errorOf = (field) => $(`${field.id}-error`)

function tell(field, sentence) {
  errorOf(field).textContent = sentence
  errorOf(field).hidden = !sentence
  field.ariaInvalid = sentence ? 'true' : null
}

let isPressed = false
addEventListener('pointerdown', () => (isPressed = true), true)
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => (isPressed = false), true)

let left // the field that lost the focus and is checked in a moment

/** Checks a form when it is sent. The focus goes to the first field that is wrong. */
function isRight(form) {
  left = null
  const fields = [...form.elements].filter(errorOf)
  for (const field of fields) tell(field, problem(field))
  const wrong = fields.find(problem)
  wrong?.focus()
  return !wrong
}

for (const form of [$('new'), $('failed')]) {
  // A message goes as soon as it is no longer true. The next one waits until people leave the field.
  form.addEventListener('input', ({ target }) => {
    if (errorOf(target) && problem(target) !== errorOf(target).textContent) tell(target, '')
  })
  // Not while a finger or the mouse is down: a message that appears would move the button away from under it.
  form.addEventListener('focusout', ({ target }) => {
    if (!errorOf(target) || target.value === target.defaultValue) return // nothing was written here
    left = target
    const check = () => setTimeout(() => left === target && tell(target, problem(target)))
    if (isPressed) addEventListener('pointerup', check, { once: true })
    else check()
  })
}

/* ---- what the buttons do ---- */

const undo = (onClick) => ({ action: { label: 'Undo', onClick } })

const actions = {
  open(invoice) {
    chosen = invoice
    render()
    const opener = $(`open-${invoice.number}`)
    if (!opener.closest('tr').contains(document.activeElement)) opener.focus({ preventScroll: true }) // gets the focus back later
    $('dialog').dataset.invoice = invoice.number
    $('dialog').setAttribute('aria-label', `Invoice ${nameOf(invoice)}`)
    $('opened').replaceChildren(receipt(invoice))
    offer($('dialog'), invoice)
    $('dialog').showModal()
  },
  correct() {
    $('failed-email').focus()
  },
  paid: (invoice) => markPaid(invoice, true),
  unpaid: (invoice) => markPaid(invoice, false),
  remind(invoice) {
    invoice.reminded = true
    render()
    say(`Reminder sent to ${invoice.email}.`, { tone: 'ok' })
  },
  delete(invoice) {
    invoices = invoices.filter((other) => other !== invoice)
    render()
    const restore = () => {
      invoices = [...invoices, invoice].sort((a, b) => b.number - a.number)
      show(invoice)
    }
    say(`${nameOf(invoice)} deleted.`, undo(restore))
  },
}

function markPaid(invoice, paid) {
  invoice.paid = paid
  render()
  const restore = () => {
    invoice.paid = !paid
    show(invoice)
  }
  say(`${nameOf(invoice)} marked as ${paid ? 'paid' : 'unpaid'}.`, { tone: paid ? 'ok' : 'info', ...undo(restore) })
}

// In the menu of a row and in the dialog.
document.addEventListener('click', ({ target }) => {
  const button = target.closest('[data-do]')
  const number = Number(button?.closest('[data-invoice]').dataset.invoice)
  const invoice = button && invoices.find((invoice) => invoice.number === number)
  if (!invoice) return
  $('dialog').close()
  actions[button.dataset.do](invoice)
})

$('rows').addEventListener('click', ({ target, detail }) => {
  if (target.closest('.tp-table-empty button')) return invoices.length ? $('tab-all').click() : $('customer').focus()
  // Anywhere else on a row opens it, unless it is the second half of a double click or the end of selecting text.
  if (detail > 1 || target.closest('button, [popover]') || !getSelection().isCollapsed) return
  target.closest('tr').querySelector('[data-do="open"]')?.click()
})

$('pages').addEventListener('click', ({ target }) => {
  if (!target.id) return
  page = Number(target.id.slice('page-'.length))
  render()
})

// The script of the package chooses the tab, by click or arrow key. It sends no event, so this looks after both.
let shownTab = chosenTab()
for (const type of ['click', 'focusin'])
  $('tabs').addEventListener(type, () => {
    if (chosenTab() === shownTab) return
    shownTab = chosenTab()
    page = 0
    render()
  })

$('show-overdue').addEventListener('click', () => $(listOf('tab-overdue').length ? 'tab-overdue' : 'tab-all').click())

$('remind-all').addEventListener('click', ({ currentTarget }) => {
  const late = listOf('tab-overdue').filter(({ reminded }) => !reminded)
  if (!late.length) return
  work(currentTarget, 'Sending', () => {
    for (const invoice of late) invoice.reminded = true
    render()
    say(`Reminders sent to ${late.map(({ customer }) => customer).join(' and ')}.`, { tone: 'ok' })
  })
})

$('download').addEventListener('click', () => {
  const list = listOf(chosenTab())
  const lines = list.map((invoice) => [nameOf(invoice), invoice.customer, invoice.email, longDate(invoice.due), statusOf(invoice), totalOf(invoice).toFixed(2)])
  const csv = [['Invoice', 'Customer', 'Email', 'Due', 'Status', 'Amount'], ...lines].map((line) => line.map((text) => `"${text.replaceAll('"', '""')}"`).join()).join('\n')
  Object.assign(document.createElement('a'), { download: 'invoices.csv', href: `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}` }).click()
  say(`${plural(list.length, 'invoice')} downloaded as invoices.csv.`, { tone: 'ok' })
})

$('failed').addEventListener('submit', (event) => {
  event.preventDefault()
  if (!isRight(event.target)) return
  const invoice = invoices.find((invoice) => statusOf(invoice) === 'Not sent')
  const email = $('failed-email').value
  work($('send-again'), 'Sending', () => {
    Object.assign(invoice, { email, failed: false })
    show(invoice)
    say(`${nameOf(invoice)} sent to ${email}.`, { tone: 'ok' })
  })
})

function clearForm() {
  left = null
  for (const field of $('new').querySelectorAll('input[value]:not([type="radio"])')) field.defaultValue = ''
  $('number').defaultValue = nameOf({ number: nextNumber })
  $('new').reset()
  for (const field of $('new').querySelectorAll('[aria-invalid]')) tell(field, '')
  $('new-text').textContent = 'Fill in everything but the note.'
}

$('clear').addEventListener('click', () => {
  clearForm()
  $('customer').focus()
})

$('new').addEventListener('submit', (event) => {
  event.preventDefault()
  if (!isRight(event.target)) return
  const { customer, email, what, amount, payment, note, days, remind } = Object.fromEntries(new FormData(event.target))
  work($('save'), 'Saving', () => {
    const invoice = {
      number: nextNumber++,
      customer: customer.trim(),
      email,
      sent: inDays(0),
      due: inDays(Number(days)),
      payment,
      note: note.trim(),
      remind: Boolean(remind),
      items: [[what.trim(), amountOf(amount)]],
    }
    invoices = [invoice, ...invoices]
    clearForm()
    show(invoice)
    say(`${nameOf(invoice)} saved and sent to ${email}.`, { tone: 'ok' })
  })
})

$('number').defaultValue = nameOf({ number: nextNumber })
render()
