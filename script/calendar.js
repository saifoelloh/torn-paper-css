/*
 * Fills a <table> with a month, and writes the day that people choose in one or two date fields.
 * A day is a number, midnight in UTC, as in `valueAsNumber` of a field: no time zone can turn it into the day before.
 */
const DAY = 864e5
const calendar = '[data-tp="calendar"]'
const ourButton = '[popovertarget][aria-haspopup="dialog"]' // the script gives it this role, so without the script the browser's own stays
const valuesOf = (fields) => fields.map((field) => field.valueAsNumber).filter(Number.isFinite)
const inOrder = (days) => days.sort((a, b) => a - b)

/** The same day in another month, or the last one where that month is shorter. */
function addMonths(day, months) {
  const date = new Date(day)
  const number = date.getUTCDate()
  return Math.min(date.setUTCMonth(date.getUTCMonth() + months + 1, 0), date.setUTCDate(number))
}

/** The language of the page, or of the browser when there is none or it does not exist, such as `en_US`. */
function localeOf(element) {
  try {
    return new Intl.Locale(element.closest('[lang]').lang)
  } catch {
    return new Intl.Locale(navigator.language)
  }
}

export function calendars({ root, all, on, set, usable, direction, isOpen }) {
  const states = new WeakMap() // table → the day that Tab goes to, and what we added
  const fieldsOf = (table) => (table.getAttribute('aria-controls') ?? '').split(' ').map((id) => root.getElementById(id)).filter(Boolean)
  const focusDay = (table) => table.querySelector('[tabindex="0"]').focus()

  /** Shows the month of `wanted`, or else brings the month that is there in line with the fields. */
  function draw(table, wanted) {
    const state = states.get(table) ?? { parts: [] }
    states.set(table, state)
    const fields = fieldsOf(table)
    const chosen = valuesOf(fields)
    const now = new Date()
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
    const limits = (name) => fields.map((field) => Date.parse(field[name])).filter(Number.isFinite)
    const min = Math.max(...limits('min'))
    const max = Math.min(...limits('max'))
    const current = (state.day = Math.min(Math.max([wanted, state.day, ...chosen, today].find(Number.isFinite), min), max))
    // While people look for the second day of a period, it runs up to where they are.
    const isHalf = chosen.length < fields.length
    const [from, to] = inOrder(isHalf && chosen.length ? [...chosen, current] : [...chosen])

    const first = new Date(current).setUTCDate(1)
    const last = addMonths(first, 1) - DAY
    const isLocked = fields.some((field) => field.readOnly || field.matches(':disabled'))
    const closed = table.dataset.closed?.split(' ') ?? []
    const locale = localeOf(table)

    // Any change in the page brings us here, and our own change too, so the slow part waits until something is different.
    const key = `${[current, chosen, fields.length, today, min, max, isLocked, closed, locale]}`
    if (state.key !== key || !state.parts[0].isConnected) {
      const format = (options) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', calendar: 'gregory', ...options }).format
      const weekday = format({ weekday: 'short' })
      const full = format({ dateStyle: 'full' })
      const { firstDay } = locale.getWeekInfo?.() ?? locale.weekInfo ?? { firstDay: 1 }

      let head = '<thead><tr>'
      let body = '<tbody>'
      let day = first - ((new Date(first).getUTCDay() - firstDay + 7) % 7) * DAY
      for (let i = 0; day <= last || i % 7; i++, day += DAY) {
        if (i < 7) head += `<th scope="col">${weekday(day)}`
        if (i % 7 === 0) body += '<tr>'
        if (day < first || day > last) {
          body += '<td>'
          continue
        }
        const date = new Date(day)
        const isBetween = day > from && day < to
        const range = isBetween ? 'middle' : from < to && (day === from ? 'start' : day === to && 'end')
        const isOff = isLocked || day < min || day > max || closed.includes(`${date.getUTCDay() || 7}`) || closed.includes(date.toISOString().slice(0, 10))
        body += `<td${range ? ` data-range="${range}"` : ''}><button type="button" value="${day}" aria-label="${full(day)}" tabindex="${day === current ? 0 : -1}"`
        body += ` aria-pressed="${chosen.includes(day) || (isBetween && !isHalf)}"${day === today ? ' aria-current="date"' : ''}${isOff ? ' aria-disabled="true"' : ''}>`
        body += date.getUTCDate().toLocaleString(locale)
      }
      const hadFocus = state.parts[1]?.contains(root.activeElement)
      const made = document.createElement('table')
      made.innerHTML = head + body
      for (const part of state.parts) part.remove()
      table.append(...(state.parts = [...made.children]))
      if (hadFocus) focusDay(table)
      state.name = format({ month: 'long', year: 'numeric' })(first)
      state.key = key
    }

    const { name } = state
    set(table, 'aria-label', name) // or the buttons in the caption would be a part of it
    for (const part of table.querySelectorAll('[data-tp]')) {
      const { tp } = part.dataset
      if (tp !== 'month') set(part, 'aria-disabled', (tp === 'next' ? last >= max : first <= min) ? 'true' : null)
      else if (part.textContent !== name) part.textContent = name
    }
  }

  function choose(table, day) {
    const fields = fieldsOf(table)
    const chosen = valuesOf(fields)
    const isDone = !fields[1] || chosen.length === 1 // a period needs a second day
    const days = isDone && fields[1] ? inOrder([...chosen, day]) : [day, NaN]
    const changed = fields.filter((field, i) => !Object.is(field.valueAsNumber, days[i]))
    fields.forEach((field, i) => (field.valueAsNumber = days[i])) // not `value`: React would not notice
    for (const field of changed) for (const type of ['input', 'change']) field.dispatchEvent(new Event(type, { bubbles: true }))
    draw(table, day)
    const popover = table.closest('[popover]')
    if (isDone && isOpen(popover)) popover.hidePopover()
  }

  /** Our button beside a date field. The calendar of the browser then stays closed. */
  const openerOf = (field) => field.type === 'date' && field.parentElement.querySelector(ourButton)

  on('click', (event) => {
    if (openerOf(event.target) && matchMedia('(pointer: fine)').matches) event.preventDefault() // Safari opens its own on every click
    const button = event.target.closest('button')
    if (!button?.matches(usable)) return
    if (event.detail && button.matches(ourButton)) button.focus() // Safari does not, and the focus has to come back here
    const table = button.closest(calendar)
    if (!table) return
    const { tp } = button.dataset
    if (tp) draw(table, addMonths(states.get(table).day, tp === 'next' ? 1 : -1))
    else choose(table, +button.value)
  })

  on('keydown', (event) => {
    const { target, key } = event
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const table = target.closest(calendar)
    const at = target.closest('td')?.cellIndex
    const day = +target.value
    const months = event.shiftKey ? 12 : 1
    if (key === ' ' && openerOf(target)) openerOf(target).click()
    else if (table && at >= 0) {
      const next = {
        ArrowLeft: day - direction(table) * DAY,
        ArrowRight: day + direction(table) * DAY,
        ArrowUp: day - 7 * DAY,
        ArrowDown: day + 7 * DAY,
        Home: day - at * DAY,
        End: day + (6 - at) * DAY,
        PageUp: addMonths(day, -months),
        PageDown: addMonths(day, months),
      }[key]
      if (next === undefined) return
      draw(table, next)
    } else return
    event.preventDefault()
  })

  on('pointerover', ({ target }) => {
    const table = target.closest(calendar)
    if (table && target.closest('td button') && fieldsOf(table)[1] && valuesOf(fieldsOf(table)).length === 1) draw(table, +target.value)
  })

  on('input', ({ target }) => {
    for (const table of all(calendar)) if (fieldsOf(table).includes(target)) draw(table, target.valueAsNumber)
  })

  on('toggle', ({ target }) => {
    const table = isOpen(target) && target.querySelector(calendar)
    if (!table) return
    draw(table, valuesOf(fieldsOf(table))[0])
    focusDay(table)
  })

  return {
    prepare() {
      for (const table of all(calendar)) {
        set(table, 'hidden', null)
        for (const button of all(`[popovertarget="${table.closest('[popover]')?.id}"]`)) {
          set(button, 'hidden', null)
          set(button, 'aria-haspopup', 'dialog')
        }
        draw(table)
      }
    },
    undo() {
      for (const table of all(calendar)) {
        for (const part of states.get(table)?.parts ?? []) part.remove()
        table.querySelector('[data-tp="month"]')?.replaceChildren()
      }
    },
  }
}
