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
const sumOf = (list) => money(list.reduce((sum, invoice) => sum + totalOf(invoice), 0))
const daysLate = ({ due }) => Math.round((inDays(0) - due) / 86_400_000)
const statusOf = (invoice) => (invoice.paid ? 'Paid' : invoice.failed ? 'Not sent' : daysLate(invoice) > 0 ? 'Overdue' : 'Unpaid')
const tones = { Paid: 'tp-tone-success', 'Not sent': 'tp-tone-danger', Overdue: 'tp-tone-warning', Unpaid: 'tp-tone-info' }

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
  const { customer, email, sent, due, payment, remind, reminded, note } = invoice
  const today = reminded ? ' Reminder sent today.' : ''
  const terms = {
    Paid: `Paid ${payment}.`,
    'Not sent': 'Not sent, because the email address is wrong.',
    Overdue: `Due ${longDate(due)}, ${plural(daysLate(invoice), 'day')} late.${today}`,
    Unpaid: `Due ${longDate(due)}, ${payment}.${remind ? ' The customer gets a reminder three days before.' : ''}${today}`,
  }
  const part = copy('receipt', {
    number: nameOf(invoice),
    who: `${customer}, ${longDate(sent)}`,
    email,
    total: money(totalOf(invoice)),
    terms: terms[statusOf(invoice)],
    note: note && `Note: ${note}`,
  })
  part.querySelector('dl').append(...invoice.items.map(([what, price]) => copy('item', { what, price: money(price) })))
  return part
}

/** Shows only the buttons that make sense for this invoice. */
function offer(part, invoice) {
  const open = ['paid', invoice.reminded ? 'reminded' : 'remind']
  const possible = ['open', 'delete', ...{ Paid: ['unpaid'], 'Not sent': ['correct'], Overdue: open, Unpaid: open }[statusOf(invoice)]]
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
    advice: nothing ? 'Write one with the form. Load the page again to get the examples back.' : 'Look in the other tabs.',
    action: nothing ? 'Write an invoice' : 'Show all invoices',
  })
}

function pageButton(index) {
  const part = copy('page', { number: index + 1 })
  const button = part.querySelector('button')
  button.id = `page-${index}`
  button.setAttribute('aria-label', `Page ${index + 1}`)
  if (index === page) button.setAttribute('aria-current', 'page')
  return part
}

function writeList() {
  const list = listOf(chosenTab())
  const pages = Math.max(1, Math.ceil(list.length / perPage))
  page = Math.min(page, pages - 1)
  const visible = list.slice(page * perPage, (page + 1) * perPage)
  $('rows').replaceChildren(...(visible.length ? visible.map(row) : [emptyRow()]))
  $('pages').replaceChildren(...Array.from({ length: pages }, (_, index) => pageButton(index)))
  $('paging').hidden = pages === 1
  $('shown').textContent = plural(list.length, 'invoice') + (pages > 1 ? `, page ${page + 1} of ${pages}` : '')
  $('download').hidden = !list.length
  $('download-tip').textContent = `CSV, ${plural(list.length, 'invoice')}`
  for (const tab of $('tabs').children) tab.querySelector('span').textContent = listOf(tab.id).length
}

/** Customer → the address of the newest invoice. */
const addresses = () => new Map(invoices.toReversed().map(({ customer, email }) => [customer, email]))
/** The same customer, also when people write the name in small letters: [customer, address] or nothing. */
const known = (name) => [...addresses()].find(([customer]) => customer.toLowerCase() === name.trim().toLowerCase()) ?? []

function writeCustomers() {
  $('customers').replaceChildren(...[...addresses()].sort().map(([customer, email]) => copy('customer-option', { customer, email })))
}

/** The message about the invoice that could not be sent. */
function writeFailed() {
  const failed = invoices.find((invoice) => statusOf(invoice) === 'Not sent')
  if (failed && $('failed').hidden) {
    $('failed-title').textContent = `${nameOf(failed)} was not sent`
    $('failed-label').textContent = `Email of ${failed.customer}`
    $('failed-to').textContent = $('failed-email').value = failed.email // a long one does not fit in the field on a phone
    tell($('failed-email'), problem($('failed-email')))
  }
  $('failed').hidden = !failed
}

/** The strip across the page. Only two of the examples are late, and a new invoice is not. */
function writeOverdue() {
  const late = listOf('tab-overdue')
  const reminded = late.filter(({ reminded }) => reminded)
  const [next] = late.filter(({ reminded }) => !reminded)
  const oldest = plural(Math.max(...late.map(daysLate)), 'day')
  $('overdue-title').textContent = `${['Nothing is', 'One invoice is', 'Two invoices are'][late.length]} overdue`
  const news = !next ? ' You can send the next reminders tomorrow.' : reminded.length ? ` ${reminded[0].customer} got a reminder today.` : ''
  $('overdue-text').textContent = late.length
    ? `${late.map(({ customer }) => customer).join(' and ')} ${late.length > 1 ? 'owe' : 'owes'} you ${sumOf(late)}. ${late.length > 1 ? 'The oldest' : 'It'} is ${oldest} late.${news}`
    : 'Nobody needs a reminder today.'
  $('overdue').classList.toggle('tp-stock-pink', late.length > 0)
  $('overdue').classList.toggle('tp-stock-blue', !late.length)
  $('remind-all').hidden = !late.length
  $('remind-all').ariaDisabled = next ? null : 'true' // not `disabled`, which would drop the focus
  $('remind-all').textContent = !next ? 'Reminders sent today' : reminded.length ? `Remind ${next.customer}` : 'Send reminders'
  $('show-overdue').textContent = late.length ? 'Show them' : 'Show all invoices'
}

/** The yellow sheet, and the receipt next to the title. */
function writeSums() {
  const owed = listOf('tab-unpaid')
  const late = listOf('tab-overdue')
  $('owed').textContent = sumOf(owed)
  $('owed-text').textContent = owed.length ? `On ${plural(owed.length, 'invoice')}. ${late.length ? sumOf(late) : 'None'} of it is overdue.` : 'Everybody has paid.'
  $('newest').hidden = !invoices.length
  if (invoices.length) $('newest').replaceChildren(receipt(invoices[0]))
}

function render() {
  const focused = document.activeElement
  const focusedRow = [...$('rows').children].indexOf(focused.closest('tr'))
  writeList()
  writeCustomers()
  writeFailed()
  writeOverdue()
  writeSums()

  // The button that had the focus is a new one now. If its row is gone, the same button in the row that took its place.
  if (focused.isConnected) return
  const place = $('rows').children[focusedRow] ?? $('rows').lastElementChild
  const next = $(focused.id) ?? place.querySelector(`[id^="${focused.id.split('-')[0]}-"]`) ?? place.querySelector('button')
  next.focus({ preventScroll: true })
}

/** Goes to an invoice in the list and marks it. */
function show(invoice) {
  if (!invoices.includes(invoice)) return render() // it was deleted in the meantime
  chosen = invoice
  if (!listOf(chosenTab()).includes(invoice)) $('tab-all').click()
  page = Math.floor(listOf(chosenTab()).indexOf(invoice) / perPage)
  render()
  $(`open-${invoice.number}`).focus({ preventScroll: true })
  $(`open-${invoice.number}`).scrollIntoView({ block: 'center' })
}

let closeNote
/** One at a time, or they cover the list on a phone. */
function note(text, options) {
  closeNote?.()
  closeNote = toast(text, options)
}
const say = (text) => note(text, { tone: 'success' })

const undos = [] // what can be undone, the last one at the end: { where, done, label, restore }

/** Below the list, on top of the form and at its items: what was done there last, and a button that undoes it. */
function writeUndos() {
  for (const place of document.querySelectorAll('[data-undo]')) {
    const last = undos.findLast(({ where }) => where === place.dataset.undo)
    place.hidden = !last
    place.firstElementChild.textContent = last?.done
    place.lastElementChild.textContent = last?.label
  }
}

function offerUndo(undo) {
  undos.push(undo)
  writeUndos()
}

/** For a change in the list. A note says it as well if the row is gone and the place below the list is out of sight. */
function offerUndoOf(invoice, done, restore) {
  const undo = { where: 'list', done: `${nameOf(invoice)} ${done}.`, label: `Undo ${nameOf(invoice)}`, restore }
  offerUndo(undo)
  const { top, bottom } = document.querySelector('[data-undo="list"]').getBoundingClientRect()
  if ($(`open-${invoice.number}`) || (top >= 0 && bottom <= innerHeight)) return
  note(undo.done, { time: 10_000, action: { label: undo.label, onClick: () => takeBack(undo) } })
}

function takeBack(undo) {
  closeNote?.()
  undos.splice(undos.indexOf(undo), 1)
  writeUndos()
  undo.restore()
}

document.addEventListener('click', ({ target }) => {
  const place = target.closest('[data-undo] button')?.parentElement
  if (place) takeBack(undos.findLast(({ where }) => where === place.dataset.undo))
})

/**
 * Stands for a call to a server. A second press while it runs does nothing, and nobody can write in the form: that text
 * would be lost.
 */
function work(button, label, done) {
  if (button.ariaBusy === 'true') return
  const text = button.textContent
  const others = [...(button.form?.elements ?? [])].filter((element) => element !== button)
  button.focus({ preventScroll: true }) // before its field cannot have the focus any more
  for (const element of others) element.inert = true
  button.style.minWidth = `${button.offsetWidth}px` // a shorter word must not move what stands next to it
  button.ariaBusy = 'true'
  button.textContent = label
  setTimeout(() => {
    button.style.minWidth = ''
    button.ariaBusy = null
    button.textContent = text
    for (const element of others) element.inert = false
    done()
  }, 900)
}

/* ---- what is wrong with a field ---- */

/** 12,50 is 12.50, 1.250,50 is 1250.50 and 1.250.000 is 1250000. `amountOf` also reads 1,250 and 1 250. */
const pointed = (text) => (/^([^.,]*|\$?\s*[1-9]\d{0,2}(\.\d{3})+)(,\d{1,2})?$/.test(text) ? text.replaceAll('.', '').replace(',', '.') : text)
const noteLength = 200 // not as `maxlength`, which silently cuts what people paste
const amountOf = (text) => Number(pointed(text.trim()).replace(/[$,\s]/g, ''))
const inDigits = (amount) => money(amount).slice(1)

/** A sentence that says how to fix it, or nothing when the field is right. */
function problem({ name, value }) {
  const text = value.trim()
  if (name === 'customer' && !text) return 'Write who the invoice is for.'
  if (name === 'what' && !text) return 'Write what you sold, for example: Flour 25 kg.'
  if (name === 'email') {
    if (!text) return 'Write the address the invoice goes to.'
    if (!/^[^\s@,;]+@[^\s@,;.]+(\.[^\s@,;.]+)+$/.test(text)) return 'Check the address. It should look like name@example.com.'
  }
  if (name === 'amount') {
    if (!text) return 'Write the amount, for example: 120.50.'
    if (/^\$?\s*[1-9]\d{0,2}\.\d{3}$/.test(text)) return `Do you mean ${inDigits(amountOf(text))} or ${inDigits(+text.replace('$', ''))}? Write it like that.`
    if (!/^\$?\s*(\d+|\d{1,3}([,\s]\d{3})+)(\.\d{1,2})?$/.test(pointed(text))) return 'Use digits, and a point before the cents: 120.50.'
    if (!amountOf(text)) return 'The amount has to be more than 0.'
    if (amountOf(text) >= 1_000_000) return 'The amount has to be less than 1,000,000.'
  }
  if (name === 'note' && text.length > noteLength) return `Make it shorter. It has ${text.length} letters, and ${noteLength} fit.`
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
    const check = () => setTimeout(() => left === target && target.isConnected && tell(target, problem(target)))
    if (isPressed) addEventListener('pointerup', check, { once: true })
    else check()
  })
}

/* ---- what the buttons do ---- */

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
    say(`Reminder sent to ${invoice.customer}.`)
  },
  delete(invoice) {
    invoices = invoices.filter((other) => other !== invoice)
    render()
    const restore = () => {
      invoices = [...invoices, invoice].sort((a, b) => b.number - a.number)
      show(invoice)
    }
    offerUndoOf(invoice, 'deleted', restore)
  },
}

function markPaid(invoice, paid) {
  invoice.paid = paid
  render()
  const restore = () => {
    invoice.paid = !paid
    show(invoice)
  }
  offerUndoOf(invoice, `marked as ${paid ? 'paid' : 'unpaid'}`, restore)
}

// The menu marks the part of the page that people went to.
addEventListener('hashchange', () => {
  const links = [...$('main-menu').querySelectorAll('a')]
  if (links.some(({ hash }) => hash === location.hash)) for (const link of links) link.ariaCurrent = link.hash === location.hash ? 'true' : null
})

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
  $('tabs').scrollIntoView({ block: 'nearest' }) // a shorter page can pull the list out of sight
})

$('tabs').addEventListener('tp:select', () => {
  page = 0
  render()
  $(chosenTab()).scrollIntoView({ block: 'nearest', inline: 'nearest' }) // not all fit on a phone with large text
})

$('show-overdue').addEventListener('click', () => $(listOf('tab-overdue').length ? 'tab-overdue' : 'tab-all').click())

$('remind-all').addEventListener('click', ({ currentTarget }) => {
  const late = listOf('tab-overdue').filter(({ reminded }) => !reminded)
  if (!late.length) return
  work(currentTarget, 'Sending', () => {
    for (const invoice of late) invoice.reminded = true
    render()
    say(`Reminders sent to ${late.map(({ customer }) => customer).join(' and ')}.`)
  })
})

$('download').addEventListener('click', () => {
  const list = listOf(chosenTab())
  const lines = list.map((invoice) => [nameOf(invoice), invoice.customer, invoice.email, longDate(invoice.due), statusOf(invoice), totalOf(invoice).toFixed(2)])
  const csv = [['Invoice', 'Customer', 'Email', 'Due', 'Status', 'Amount'], ...lines].map((line) => line.map((text) => `"${text.replaceAll('"', '""')}"`).join()).join('\n')
  Object.assign(document.createElement('a'), { download: 'invoices.csv', href: `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}` }).click()
  say(`${plural(list.length, 'invoice')} downloaded as invoices.csv.`)
})

$('failed').addEventListener('submit', (event) => {
  event.preventDefault()
  if (!isRight(event.target)) return
  const invoice = invoices.find((invoice) => statusOf(invoice) === 'Not sent')
  const email = $('failed-email').value.trim()
  work($('send-again'), 'Sending', () => {
    Object.assign(invoice, { email, failed: false })
    show(invoice)
    say(`${nameOf(invoice)} sent to ${email}.`)
  })
})

/* ---- the items of a new invoice ---- */

const itemRows = () => [...$('items').children]
let lastItem = 0 // only counts up, for the ids

/** After a change in the items: their names, which can be removed, and the total. */
function writeItems() {
  for (const [index, row] of itemRows().entries()) {
    row.ariaLabel = `Item ${index + 1}`
    row.lastElementChild.ariaLabel = `Remove item ${index + 1}`
    row.lastElementChild.hidden = itemRows().length === 1
  }
  const amounts = itemRows().map((row) => row.querySelector('[name="amount"]')).filter((field) => !problem(field))
  $('sum').textContent = money(amounts.reduce((sum, { value }) => sum + amountOf(value), 0))
}

function addItem(what = '', amount = '') {
  const row = copy('item-fields', {}).firstElementChild
  lastItem++
  row.innerHTML = row.innerHTML.replace(/(what|amount|unit)-0/g, `$1-${lastItem}`)
  row.querySelector('[name="what"]').defaultValue = what
  row.querySelector('[name="amount"]').defaultValue = amount
  $('items').append(row)
  writeItems()
  return row
}

$('add-item').addEventListener('click', () => addItem().querySelector('input').focus())
$('items').addEventListener('input', writeItems)
// People see at once how their 1.250,5 was read.
$('items').addEventListener('change', ({ target }) => {
  if (target.name === 'amount' && !problem(target)) target.value = inDigits(amountOf(target.value))
})
$('items').addEventListener('click', ({ target }) => {
  if (!target.closest('[data-remove]')) return
  const row = target.closest('[role="group"]')
  const next = row.nextElementSibling
  const [what, amount] = row.querySelectorAll('input')
  row.remove()
  writeItems()
  ;(next ?? itemRows().at(-1)).querySelector('input').focus()
  if (!what.value && !amount.value) return
  const restore = () => {
    $('items').insertBefore(row, next?.isConnected ? next : null)
    writeItems()
    what.focus()
  }
  const name = what.value.trim()
  offerUndo({ where: 'items', done: `${name || 'The item'} removed.`, label: `Undo ${name || 'the item'}`, restore })
})

const onlyTheNote = () => ($('new-text').textContent = 'Only the note can stay empty.')

function clearForm() {
  left = null
  onlyTheNote()
  for (const field of $('new').querySelectorAll('input[value]:not([type="radio"])')) field.defaultValue = ''
  $('items').replaceChildren()
  addItem()
  undos.splice(0, Infinity, ...undos.filter(({ where }) => where === 'list')) // the form of the others is gone
  writeUndos()
  $('number').defaultValue = nameOf({ number: nextNumber })
  $('new').reset()
  for (const field of $('new').querySelectorAll('[aria-invalid]')) tell(field, '')
}

$('clear').addEventListener('click', () => {
  const fields = [...$('new').elements].filter(({ name }) => name).map((field) => [field, field.value, field.checked])
  const rows = itemRows()
  const restore = () => {
    for (const [field, value, checked] of fields) Object.assign(field, { value, checked })
    $('items').replaceChildren(...rows)
    writeItems()
    $('customer').focus()
  }
  clearForm()
  offerUndo({ where: 'form', done: 'You cleared the form.', label: 'Bring my text back', restore })
  $('customer').focus()
})
$('new').addEventListener('input', onlyTheNote)
// A customer brings the address along. Another name does not keep it, or the invoice would go to somebody else.
$('customer').addEventListener('input', ({ target }) => {
  const [, email = ''] = known(target.value)
  if (!email && ![...addresses().values()].includes($('email').value)) return // people wrote it themselves
  $('email').value = email
  tell($('email'), email && problem($('email')))
})
$('customer').addEventListener('change', ({ target }) => {
  target.value = known(target.value)[0] ?? target.value // or the list would have the customer twice
})

$('new').addEventListener('submit', (event) => {
  event.preventDefault()
  if (!isRight(event.target)) return
  const { customer, email, payment, note, days, remind } = Object.fromEntries(new FormData(event.target))
  const items = itemRows().map((row) => {
    const [what, amount] = row.querySelectorAll('input')
    return [what.value.trim(), amountOf(amount.value)]
  })
  work($('save'), 'Saving', () => {
    const invoice = {
      number: nextNumber++,
      customer: customer.trim(),
      email: email.trim(),
      sent: inDays(0),
      due: inDays(Number(days)),
      payment,
      note: note.trim(),
      remind: Boolean(remind),
      items,
    }
    invoices = [invoice, ...invoices]
    clearForm()
    show(invoice)
    say(`${nameOf(invoice)} saved and sent to ${invoice.email}.`)
  })
})

$('number').defaultValue = nameOf({ number: nextNumber })
addItem('Olive oil, 2 cases', '84.00')
render()
