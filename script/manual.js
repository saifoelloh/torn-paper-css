/*
 * What HTML and CSS cannot do. Elements opt in with `data-tp`; docs/script.md lists the values.
 * It listens on the document, so it does not matter when an element is added. It sets attributes, never a class, and
 * removes only its own toasts: a framework that finds one of its elements gone throws an error.
 */
import { calendars } from './calendar.js'
import { combobox } from './combobox.js'

const usable = ':not(:disabled, [aria-disabled="true"])'
/** 1, or -1 from right to left */
const direction = (element) => (getComputedStyle(element).direction === 'rtl' ? -1 : 1)
const isOpen = (popover) => popover?.matches(':popover-open')
const write = (element, name, value) => (value === null ? element.removeAttribute(name) : element.setAttribute(name, value))
const focusFirst = (elements) => elements.some((element) => (element?.focus(), element?.matches(':focus')))

const running = new WeakMap() // root → its stop()

export function start(root = document) {
  if (running.has(root)) return running.get(root)

  const listening = new AbortController()
  const all = (selector) => root.querySelectorAll(selector)
  const named = (element, attribute) => root.getElementById(element.getAttribute(attribute))
  const changed = new WeakMap() // element → what its attributes were before

  function set(element, name, value) {
    const before = element.getAttribute(name)
    if (before === value) return
    changed.set(element, { [name]: before, ...changed.get(element) }) // the oldest one counts
    write(element, name, value)
  }

  /* ---- tabs ---- */

  const tabsOf = (list) =>
    [...list.querySelectorAll('[role="tab"], [aria-controls], a[href^="#"]')].map((tab) => ({
      tab,
      panel: root.getElementById(tab.getAttribute('aria-controls') ?? tab.getAttribute('href')?.slice(1)),
    }))

  /** Without `chosen` it brings everything in line with what the page says. Sends `tp:select` when people choose another tab. */
  function showTab(list, chosen) {
    const tabs = tabsOf(list)
    if (!tabs.some(({ panel }) => panel)) return // links to other pages
    const find = (selector) => tabs.find(({ tab }) => tab.matches(selector))
    const current =
      tabs.find(({ tab }) => tab === chosen) ?? find('[aria-selected="true"]') ?? find('[aria-current]') ?? find(usable) ?? tabs[0]
    const isNew = chosen?.ariaSelected === 'false'
    set(list, 'role', 'tablist')
    for (const [i, { tab, panel }] of tabs.entries()) {
      const isCurrent = tab === current.tab
      set(tab, 'role', 'tab')
      set(tab, 'aria-selected', `${isCurrent}`)
      set(tab, 'aria-current', null) // it would keep the look of the chosen one
      set(tab, 'tabindex', isCurrent ? '0' : '-1')
      if (!panel) continue
      set(tab, 'aria-controls', panel.id)
      if (!tab.id) set(tab, 'id', `${panel.id}-tab${i}`)
      set(panel, 'role', 'tabpanel')
      if (isCurrent) set(panel, 'aria-labelledby', tab.id)
      set(panel, 'hidden', panel === current.panel ? null : '')
    }
    if (isNew) chosen.dispatchEvent(new Event('tp:select', { bubbles: true }))
  }

  /** A link to something in a hidden panel opens that panel. */
  function showTarget() {
    const target = root.querySelector(':target')
    const panel = target?.closest('[role="tabpanel"][hidden]')
    if (!panel) return
    const tab = root.querySelector(`[data-tp="tabs"] [aria-controls="${panel.id}"]`)
    if (tab) showTab(tab.closest('[data-tp="tabs"]'), tab)
    target.scrollIntoView()
  }

  function tabKey(event, list) {
    const tabs = tabsOf(list).map(({ tab }) => tab).filter((tab) => tab.matches(usable))
    const at = tabs.indexOf(event.target)
    const step = direction(list)
    const next = { ArrowRight: at + step, ArrowLeft: at - step, Home: 0, End: -1 }[event.key]
    if (at < 0 || next === undefined) return
    event.preventDefault()
    const tab = tabs.at(next % tabs.length)
    showTab(list, tab)
    tab.focus()
  }

  /* ---- menu ---- */

  const itemsOf = (menu) => [...menu.querySelectorAll(`:is(a[href], button)${usable}`)].filter((item) => item.getClientRects().length)

  function menuKey(event, menu) {
    if (!isOpen(menu) || event.target.matches('input, textarea, select')) return // on a wide screen it can be a row that is not open
    const items = itemsOf(menu)
    const at = items.indexOf(event.target)
    const next = { ArrowDown: at + 1, ArrowUp: Math.max(at, 0) - 1, Home: 0, End: -1 }[event.key]
    const item =
      next === undefined
        ? [...items.slice(at + 1), ...items].find((item) => item.textContent.trim()[0]?.toLowerCase() === event.key.toLowerCase())
        : items.at(next % items.length)
    if (!item) return
    event.preventDefault()
    item.focus()
  }

  /** Before the item does its own work, so that a dialog it opens gives the focus back to the button as well. */
  function closeMenu(menu, item) {
    if (!isOpen(menu) || item.matches('[popovertarget]')) return
    const focused = root.activeElement // Safari does not focus a button that is clicked
    menu.hidePopover()
    if (!focused || focused === document.body || menu.contains(focused)) root.querySelector(`[popovertarget="${menu.id}"]`)?.focus()
  }

  /* ---- tooltip ---- */

  function hideTips(event) {
    for (const tip of all('[data-tp="tooltip"]'))
      if (tip.getClientRects().length) {
        set(tip, 'hidden', '')
        event.preventDefault() // the dialog around it stays open
      }
  }

  function freeTips() {
    for (const tip of all('[data-tp="tooltip"][hidden]')) if (!tip.previousElementSibling?.matches(':hover, :focus')) set(tip, 'hidden', null)
  }

  /* ---- slider ---- */

  const sliders = new WeakMap() // slider → undoes what we did to it

  function fill(slider) {
    const { value, min, max } = slider
    slider.style.setProperty('--tp-value', `${(100 * (value - min)) / ((max || 100) - min) || 0}%`)
  }

  /** No event tells that code set the value, so this one element gets a `value` that also fills the slot. */
  function watchSlider(slider) {
    const before = slider.style.getPropertyValue('--tp-value')
    const earlier = Object.getOwnPropertyDescriptor(slider, 'value') ?? Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value') // React adds one too
    Object.defineProperty(slider, 'value', {
      ...earlier,
      set(value) {
        earlier.set.call(slider, value)
        fill(slider)
      },
    })
    sliders.set(slider, () => {
      Object.defineProperty(slider, 'value', earlier)
      slider.style.setProperty('--tp-value', before)
    })
  }

  /* ---- carousel ---- */

  const sizes = new ResizeObserver((entries) => entries.forEach(({ target }) => markEnds(target)))
  const buttonsOf = (carousel) => all(`[data-tp][aria-controls="${carousel.id}"]`)

  function markEnds(carousel) {
    const at = Math.abs(carousel.scrollLeft) // negative from right to left
    const end = carousel.scrollWidth - carousel.clientWidth
    for (const button of buttonsOf(carousel))
      set(button, 'aria-disabled', (button.dataset.tp === 'next' ? at >= end - 1 : at <= 1) ? 'true' : null) // `disabled` would drop the focus
  }

  function turn(button, isNext) {
    const carousel = named(button, 'aria-controls')
    const sign = direction(carousel)
    const start = (element) => element.getBoundingClientRect()[sign > 0 ? 'left' : 'right'] * sign
    const snap = start(carousel) + (parseFloat(getComputedStyle(carousel).scrollPaddingInlineStart) || 0)
    const distances = [...carousel.children].map((slide) => start(slide) - snap)
    carousel.scrollBy({ left: sign * ((isNext ? distances.find((d) => d > 2) : distances.findLast((d) => d < -2)) ?? 0) })
  }

  /* ---- closing an alert ---- */

  function dismiss(button) {
    // Only reads the class name, and finds it behind a prefix too.
    const note = button.closest('[class*="tp-alert"], [role="alert"], [role="status"]')
    if (!note?.dispatchEvent(new Event('tp:dismiss', { bubbles: true, cancelable: true }))) return
    const hadFocus = note.contains(root.activeElement)
    note.hidden = true
    if (!hadFocus) return
    // What comes after it, or else what is right before it, in the same dialog. What is hidden or disabled does not take it.
    const around = [...(note.closest('dialog, [popover]') ?? root).querySelectorAll('a, button, input, select, textarea, summary, [tabindex="0"]')].filter((element) => !note.contains(element))
    const after = around.findIndex((element) => note.compareDocumentPosition(element) & 4) // 4: follows
    focusFirst([...around.slice(after), ...around.reverse()])
  }

  /* ---- a dialog in a browser without command and commandfor ---- */

  function command(event, button) {
    const dialog = named(button, 'commandfor')
    const name = button.getAttribute('command')
    if (!dialog?.showModal) return
    event.preventDefault() // in a form it does not send the form
    if (name === 'show-modal') dialog.open || dialog.showModal()
    if (name === 'close') dialog.close(button.value)
  }

  /* ---- all together ---- */

  function prepare() {
    if (listening.signal.aborted) return
    for (const list of all('[data-tp="tabs"]')) showTab(list)
    for (const slider of all('[data-tp="slider"]')) {
      if (!sliders.has(slider)) watchSlider(slider)
      fill(slider)
    }
    for (const carousel of all('[data-tp="carousel"]')) {
      sizes.observe(carousel) // measures when the browser has laid out the page, also when we ask again
      for (const button of buttonsOf(carousel)) set(button, 'hidden', null)
    }
    all('[data-tp="toasts"]').forEach(open)
    for (const part of parts) part.prepare()
  }

  // Before the handlers of the app, which may open a dialog or take the element away. Some of these events do not bubble.
  const on = (type, listener, target = root) => target.addEventListener(type, listener, { signal: listening.signal, capture: true })

  on('click', (event) => {
    const button = event.target.closest('a, button')
    if (!button?.matches(usable)) return
    const { tp } = button.dataset
    const list = button.closest('[data-tp="tabs"]')
    if (list && button.matches('[role="tab"]') && !(event.ctrlKey || event.metaKey || event.shiftKey)) {
      event.preventDefault() // no jump to the panel
      showTab(list, button)
    }
    closeMenu(button.closest('[data-tp="menu"]'), button)
    if ((tp === 'previous' || tp === 'next') && button.matches('[aria-controls]')) turn(button, tp === 'next')
    if (tp === 'dismiss' && !isInRegion(button)) dismiss(button)
    if (!('command' in HTMLButtonElement.prototype) && button.matches('[commandfor]')) command(event, button)
  })

  on('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key === 'Escape') return hideTips(event)
    const part = event.target.closest('[data-tp="tabs"], [data-tp="menu"]')
    if (part) (part.dataset.tp === 'tabs' ? tabKey : menuKey)(event, part)
  })

  // The first item gets the focus, so the arrow keys work at once.
  on('toggle', ({ target }) => target.dataset.tp === 'menu' && isOpen(target) && !target.contains(root.activeElement) && itemsOf(target)[0]?.focus())
  on('scroll', ({ target }) => target.dataset?.tp === 'carousel' && markEnds(target))

  on('input', ({ target }) => target.dataset.tp === 'slider' && fill(target))
  on('reset', () => setTimeout(prepare)) // the values change after the event
  on('pointerover', freeTips)
  on('focusout', () => setTimeout(freeTips))
  on('hashchange', showTarget, window)

  const parts = [combobox, calendars].map((part) => part({ root, all, named, on, set, usable, direction, isOpen }))

  const observer = new MutationObserver(prepare)
  observer.observe(root, { subtree: true, childList: true, attributeFilter: ['data-tp', 'aria-selected', 'value', 'min', 'max', 'disabled'] })
  prepare()
  showTarget()

  function stop() {
    running.delete(root)
    listening.abort()
    observer.disconnect()
    sizes.disconnect()
    for (const { close } of toasts.values()) close()
    for (const part of parts) part.undo()
    for (const element of all('*')) {
      sliders.get(element)?.()
      for (const [name, before] of Object.entries(changed.get(element) ?? {})) write(element, name, before)
    }
  }
  running.set(root, stop)
  return stop
}

/* ---- toast ---- */

const toasts = new Map() // the notes on the screen → { close, wait }
let isPointerOver = false
let cameFrom // had the focus before it went to a note
let watching

/** The region is a popover, so that it lies above an open dialog. It is open all the time: a hidden one is not read out. */
function open(region) {
  if (region.popover && !isOpen(region)) region.showPopover()
}

const isInRegion = (element) => !!element?.closest('[data-tp="toasts"]')
const isHeld = () => isPointerOver || document.hidden || isInRegion(document.activeElement)

/** The time of all notes stops together, or one could go and move the others away from under the pointer. */
function watch() {
  watching = new AbortController()
  let wasHeld = isHeld()
  for (const type of ['pointerover', 'pointerout', 'focusin', 'focusout', 'visibilitychange'])
    document.addEventListener(
      type,
      ({ target, relatedTarget }) => {
        if (/^p/.test(type)) isPointerOver = type === 'pointerover' && isInRegion(target)
        if (type === 'focusin' && isInRegion(target) && !isInRegion(relatedTarget)) cameFrom = relatedTarget
        if (wasHeld !== (wasHeld = isHeld())) for (const { wait } of toasts.values()) wait()
      },
      { signal: watching.signal },
    )
}

/** Copies the note that waits, hidden, in the region. So the class names are the page's own, with any prefix. */
export function toast(text, { tone = 'info', action, time = action ? 0 : 8000 } = {}) {
  const modal = [...document.querySelectorAll('dialog:modal')].pop()
  const pattern = modal?.querySelector('[data-tp="toast"]') ?? document.querySelector('[data-tp="toast"]')
  if (!pattern) {
    console.error('No data-tp="toast" in the page')
    return () => {}
  }
  const region = pattern.closest('[data-tp="toasts"]')

  const note = pattern.cloneNode(true)
  const button = note.querySelector('[data-tp="action"]')
  let timer

  function close() {
    if (!toasts.delete(note)) return
    const hadFocus = note.contains(document.activeElement)
    note.remove()
    if (hadFocus) focusFirst([...[...toasts.keys()].map((other) => other.querySelector('button')), cameFrom])
    if (toasts.size) return
    watching.abort()
    isPointerOver = false
  }
  function wait() {
    clearTimeout(timer)
    if (time > 0 && time < Infinity && !isHeld()) timer = setTimeout(close, time)
  }

  note.querySelector('[data-tp="text"]').textContent = text
  note.dataset.tone = tone
  if (action) button.textContent = action.label
  else button?.remove()
  note.addEventListener('click', ({ target }) => {
    const pressed = target.closest('button')
    if (action && pressed === button) action.onClick()
    if (pressed) close()
  })

  if (!toasts.size) watch()
  toasts.set(note, { close, wait })
  if (isOpen(region) && modal && !modal.contains(region)) region.hidePopover() // to put it above the dialog
  open(region)
  note.hidden = false
  pattern.after(note)
  wait()
  return close
}
