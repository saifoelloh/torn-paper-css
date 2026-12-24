/*
 * A text field that finds something in a list. The focus stays in the field. The option that the arrow keys or the
 * pointer are at is `aria-selected`; the one that is in the field is `aria-current`.
 */
const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const textOf = (option) => (option.querySelector('[data-tp="text"]') ?? option).textContent.trim().replace(/\s+/g, ' ')

export function combobox({ all, named, on, set, usable }) {
  let field, list, popup, style // of the list that is open
  let active, activeText, query
  let ids = 0
  const changes = new MutationObserver(filter) // only of the options: what we write is outside them or an attribute

  function showCount(count) {
    const element = popup.querySelector('[data-tp="count"]')
    if (element) element.textContent = count
  }

  function activate(option) {
    if (active) set(active, 'aria-selected', null)
    active = option
    if (option) {
      activeText = textOf(option)
      set(option, 'id', option.id || `${list.id}-${ids++}`)
      set(option, 'aria-selected', 'true')
    }
    set(field, 'aria-activedescendant', option ? option.id : null)
  }

  function move(option) {
    activate(option)
    option?.scrollIntoView({ block: 'nearest' })
  }

  /** Also when the app has replaced the options. */
  function filter() {
    const words = plain(query).split(/\s+/)
    let count = 0
    for (const option of list.querySelectorAll('li')) {
      const text = plain(option.textContent)
      const fits = field.dataset.filter === 'none' || words.every((word) => text.includes(word))
      set(option, 'role', 'option')
      set(option, 'hidden', fits ? null : '')
      set(option, 'aria-current', textOf(option) === field.value ? 'true' : null)
      count += fits
    }
    // A framework may put another text in the same element: Enter must not take that one.
    if (active && (active.hidden || !list.contains(active) || textOf(active) !== activeText)) activate()
    showCount(count)
    place()
    requestAnimationFrame(place) // the app hears of the text after us, and may move the field with a message
  }

  /** Below the field, or above it where there is more room. An on-screen keyboard makes only the visual viewport smaller. */
  function place() {
    if (!field) return
    const { left, top, bottom, width } = (field.closest('[class*="tp-input-group"]') ?? field).getBoundingClientRect() // only reads the class name
    const { offsetTop, height } = visualViewport
    const above = top - offsetTop
    const below = offsetTop + height - bottom
    const isAbove = below < 240 && above > below // not by the height of the list, or it would jump while people type
    Object.assign(popup.style, {
      left: `${left}px`,
      width: `${width}px`,
      top: isAbove ? 'auto' : `${bottom}px`,
      bottom: isAbove ? `${document.documentElement.clientHeight - top}px` : 'auto',
      maxHeight: `${(isAbove ? above : below) - 8}px`,
    })
  }

  function show(target, isTyped) {
    if (target !== field) {
      close()
      list = named(target, 'aria-controls')
      popup = list?.closest('[popover]')
      if (!popup || target.readOnly || !target.matches(':focus')) return // the browser can fill in a field without focus
      field = target
      style = popup.style.cssText
      set(list, 'role', 'listbox')
      set(field, 'aria-expanded', 'true')
      popup.showPopover()
      changes.observe(list, { subtree: true, childList: true, characterData: true })
    }
    query = isTyped ? field.value : ''
    filter()
    move(isTyped ? null : list.querySelector('[aria-current]'))
  }

  function close() {
    if (!field) return
    activate()
    changes.disconnect()
    popup.hidePopover()
    popup.style.cssText = style
    if (!style) popup.removeAttribute('style')
    showCount('')
    set(field, 'aria-expanded', 'false')
    field = null
  }

  /** As if people typed it. `setRangeText` goes around the `value` that React watches, or React would see no change. */
  function take(option) {
    const target = field // the app may move the focus, which closes the list
    const detail = option.dataset.value // now, because the app may replace the options on `input`
    target.setRangeText(textOf(option), 0, target.value.length, 'end')
    target.dispatchEvent(new Event('input', { bubbles: true }))
    target.dispatchEvent(new Event('change', { bubbles: true }))
    target.dispatchEvent(new CustomEvent('tp:select', { bubbles: true, detail }))
    close()
  }

  const isCombobox = (element) => element.matches('[data-tp="combobox"]')
  const optionAt = (element) => {
    const option = element.closest(`li${usable}`)
    return field && list.contains(option) && option
  }

  on('input', ({ target }) => isCombobox(target) && show(target, true))
  on('click', ({ target }) => {
    if (isCombobox(target) && target !== field) show(target)
    if (optionAt(target)) take(optionAt(target))
  })
  on('mousedown', (event) => {
    if (!field || event.target === field) return
    if (popup.contains(event.target)) event.preventDefault() // the focus stays in the field
    else close()
  })
  on('mousemove', ({ target, movementX, movementY }) => {
    const option = (movementX || movementY) && optionAt(target) // else the list moved, not the pointer
    if (option && option !== active) activate(option)
  })
  on('focusout', close)
  on('scroll', place)
  on('scroll', place, visualViewport)
  on('resize', place, visualViewport)

  on('keydown', (event) => {
    if (!isCombobox(event.target) || event.isComposing || event.shiftKey) return
    const wasOpen = field
    const isArrow = event.key === 'ArrowDown' || event.key === 'ArrowUp'
    if (isArrow && !field) show(event.target)
    if (!field) return
    const items = [...list.querySelectorAll(`li:not([hidden])${usable}`)]
    const at = items.indexOf(active)
    const next = { ArrowDown: at + 1, ArrowUp: Math.max(at, 0) - 1 }[event.key]
    const isTaken = event.key === 'Enter' && active
    if (isArrow || isTaken || event.key === 'Escape') event.preventDefault() // no form is sent, and the dialog around it stays open
    if (isArrow && !event.altKey && (wasOpen || !active)) move(items.at(next % items.length))
    if (isTaken) take(active)
    if (event.key === 'Enter' || event.key === 'Escape' || event.key === 'Tab') close() // before Tab moves on: a list that scrolls would get the focus
  })

  function prepare() {
    for (const target of all('[data-tp="combobox"]')) {
      set(target, 'role', 'combobox')
      set(target, 'aria-autocomplete', 'list')
      if (target !== field) set(target, 'aria-expanded', 'false')
    }
  }
  return { prepare, undo: close }
}
