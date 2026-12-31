# The optional script

Every component works without JavaScript, except the toasts. For what HTML cannot do there is one script, about 6 KB after a bundler and gzip, and without dependencies:

```js
import 'torn-paper-css/script'
```

Without a bundler the browser does not know that name. Load the file itself, and serve the page over http, not from `file://`:

```html
<script type="module" src="node_modules/torn-paper-css/script/index.js"></script>
```

An element takes part with one attribute. The script never needs or sets a class name, so it works with a Tailwind prefix. What you or a framework add to the page later works as well.

| Attribute | What it adds | Without the script |
| --- | --- | --- |
| `data-tp="tabs"` on the `tp-tabs` | Shows one panel at a time, arrow keys, Home, End, and all the roles. Each tab names its panel with `href="#id"`, and sends `tp:select` when people choose it. To open one from code, call `click()` on the tab. | All panels are visible and the tabs are links to them |
| `data-tp="menu"` on the element with `popover` | Arrow keys, Home, End and first letter. Closes after a choice and gives the focus back to the button. | Tab moves through it, Esc closes it |
| `data-tp="tooltip"` on the `tp-tooltip` | Esc hides it until the pointer or the focus leaves | It shows, but Esc does not hide it |
| `data-tp="slider"` on an `<input type="range">` | Keeps `--tp-value` up to date, also after a form reset and when code sets `value` | The slider works; you set `--tp-value` |
| `data-tp="carousel"` with an `id` on the scrolling list, `data-tp="previous"` and `data-tp="next"` with `aria-controls="id"` on two buttons | The buttons turn one sheet and are switched off at the ends. Give them `hidden`; the script shows them. | People swipe, scroll or use the arrow keys |
| `data-tp="combobox"` on a `tp-input`, with `aria-controls="id"` for the list | A [list to search in](#a-list-to-search-in) under the field | A plain text field |
| `data-tp="calendar"` on the `tp-calendar`, with the `id` of one or two date fields in `aria-controls` | Fills in the month and lets people choose a day, or a period, with the pointer or the keyboard. [More below](#a-calendar-for-a-date-field). | The date field with the calendar of the browser. Give the button that opens yours `hidden`, or the table when it lies on the page; the script shows them. |
| `data-tp="dismiss"` on a button in a `tp-alert` | Hides the alert and moves the focus to what comes next. It first sends `tp:dismiss`; `preventDefault()` keeps the alert. | The alert stays |
| `command="show-modal"` and `"close"` on a button for a `<dialog>` | Makes them work in browsers that do not know them | Works in current browsers |

## A list to search in

For a city, a customer or a time zone. For a few choices a `<select>` is quicker.

```html
<div class="tp-field">
  <label class="tp-label" for="city">City</label>
  <input class="tp-input" id="city" name="city" autocomplete="off" data-tp="combobox" aria-controls="cities" />
  <div class="tp-paper tp-torn tp-popover p-[20px]" popover="manual">
    <ul class="tp-menu" id="cities" aria-label="Cities">
      <li class="tp-menu-item">Bandung</li>
      <li class="tp-menu-item">Jakarta</li>
    </ul>
    <p class="px-[18px] py-2" data-tp="empty">No city has that in its name.</p>
    <p class="sr-only" role="status"><span data-tp="count"></span> found</p>
  </div>
</div>
```

- A press on the field, an arrow key or typing opens the list. It shows the options that have every typed word somewhere in them, without regard to case or accents. Enter takes the option that the arrow keys are at, Esc closes the list, and Tab leaves the text as it is.
- The field sends `input` and `change`, as if people had typed the option, and then `tp:select` with its `data-value` in `event.detail`. If an option holds more than its name, put `data-tp="text"` around the name. `aria-disabled="true"` on an option keeps it visible but not available.
- For a search on a server, replace the `<li>` elements on `input`. With `data-filter="none"` on the field the script shows all of them, also those without the typed words. While you wait, change the words in `data-tp="empty"`, which show when the list is empty.
- The two last paragraphs are optional. A screen reader hears the second one when the number changes.
- Works on an `<input>` of type `text`, `search`, `tel` or `url`.

Any text is allowed. For only what people choose from the list, let the browser refuse the rest, and check it on the server too:

```js
const city = document.getElementById('city')
city.addEventListener('input', () => city.setCustomValidity(city.value && 'Choose a city from the list.'))
city.addEventListener('tp:select', () => city.setCustomValidity(''))
```

## A calendar for a date field

```html
<div class="tp-field">
  <label class="tp-label" for="due">Due date</label>
  <div class="tp-input tp-input-group">
    <input id="due" name="due" type="date" min="2026-12-01" />
    <button class="tp-btn tp-btn-sm tp-btn-icon" type="button" popovertarget="due-days" aria-label="Choose the due date" hidden>▾</button>
  </div>
</div>
<div class="tp-paper tp-torn tp-popover w-88 px-[18px] py-6" id="due-days" role="dialog" aria-label="Due date" popover>
  <table class="tp-calendar" data-tp="calendar" aria-controls="due">
    <caption>
      <div>
        <span data-tp="month" aria-live="polite"></span>
        <button class="tp-btn tp-btn-sm tp-btn-icon" type="button" data-tp="previous" aria-label="Previous month">‹</button>
        <button class="tp-btn tp-btn-sm tp-btn-icon" type="button" data-tp="next" aria-label="Next month">›</button>
      </div>
    </caption>
  </table>
</div>
```

- The date field stays the real one: people can type in it, and it sends `2026-12-24`. A choice sends `input` and `change`, as typing does.
- `min`, `max`, `readonly` and `disabled` of the field count, but not `step`. For days that you are closed, write `data-closed="7 2026-12-25"` on the table: weekdays from 1, Monday, to 7, and dates. The field itself does not know them, so check what people type on your server.
- For a period, name two fields: `aria-controls="from to"`. The first press sets the start and empties the end, the second completes it, in any order. Give both fields the same `min` and `max`.
- Without a `popover` around it, the calendar lies open on the page. When your code sets the value of a field, an open one does not notice.
- The names and the first day of the week follow the `lang` of the page, so write `en-GB` and not only `en`, which starts on Sunday. A browser that does not know the first day takes Monday.
- Keys: the arrows, Home and End for a week, Page Up and Page Down for a month, with Shift for a year. For a day far away, such as a birthday, leave the calendar out: people type it faster.
- On a phone, the picker of the system is the better one. `pointer-coarse:hidden` on the button leaves only that one there.
- Beside your button, the calendar button of the browser is hidden. In Firefox, Tab still stops at it once.

## Toasts

For a toast the page holds one hidden note that the script copies, so the words and the class names are yours. Put this once in the page, for example right before `</body>`:

```html
<div class="tp-toasts" data-tp="toasts" popover="manual" role="status" aria-atomic="false">
  <div class="tp-alert tp-toast" data-tp="toast" hidden>
    <p data-tp="text"></p>
    <button class="tp-btn tp-btn-sm" data-tp="action"></button>
    <button class="tp-btn tp-btn-ghost tp-btn-sm tp-btn-icon" data-tp="dismiss" aria-label="Close">✕</button>
  </div>
</div>
```

Then:

```js
import { toast } from 'torn-paper-css/script'

toast('Invoice saved', { tone: 'success' }) // or 'info', 'warning', 'danger'
const close = toast('Invoice deleted', { action: { label: 'Undo', onClick: restore } })
```

- It goes away after 8 seconds; `time` sets other milliseconds, and `0` lets it stay. The time starts again after the pointer or the focus was on a toast, or the window was hidden. With an `action` it stays until someone closes it. Give a `time` there only if the page has the same button somewhere else: not everyone gets to a toast in time.
- A screen reader reads it out, and the focus stays where it is. Say nothing important only in a toast.
- An open modal dialog blocks everything outside it. If you show toasts from inside one, put a second copy of the region in that dialog.

## When a server renders the page

`torn-paper-css/script/manual` has the same `start()` and `toast()`, but does not start by itself. Use it when a server renders your React, Vue or Svelte page, and start after hydration, because the script adds attributes that the framework does not expect:

```js
import { start } from 'torn-paper-css/script/manual'

useEffect(() => start(), []) // start() returns stop(), which undoes everything
```

If a framework keeps an alert in its own state, remove it there instead of using `dismiss`. The script only hides it, because a framework fails when one of its elements is gone.

## Browsers

The script needs a browser with `popover`: Chrome 114, Firefox 125 or Safari 17.
