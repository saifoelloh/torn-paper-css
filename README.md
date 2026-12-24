# thorn-paper-css

A design system for Tailwind CSS 4 made of crumpled, torn paper. It is plain CSS, so the same classes work in HTML, React, Vue and Svelte. [One small script](#the-optional-script) is optional.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/components-dark.webp" />
  <img src="docs/images/components-light.webp" alt="Buttons, fields, alerts, a menu, tabs, a calendar and a receipt, all made of torn paper" width="1200" />
</picture>

![The demo, a small invoice app, in light and in dark mode](docs/images/demo.webp)

**Not released yet.** The package is not on npm, and names may still change. You can [use it from a checkout](#install).

Two rules explain every component:

- **What you press is a scrap.** Buttons, badges and alerts are torn on every side and lie on top of the sheet. Pressing a button crumples it.
- **What you fill in is a hole.** Inputs, checkboxes and the slot of a progress bar are torn into the sheet, with smoother paper underneath.

## Install

You need a project with Tailwind CSS 4. Clone this repository next to it, then pack it and install the copy:

```sh
cd your-project
npm pack ../thorn-paper-css
npm install ./thorn-paper-css-0.0.0.tgz
```

To update, pull in the checkout and run both again. Keep the `.tgz` in your repository, or your server cannot install it. Do not install the folder itself: npm only links to it, and Next.js does not follow a link out of your project.

```css
/* your main CSS file */
@import "tailwindcss";
@import "thorn-paper-css";
```

Import it after Tailwind, and without `layer(...)`.

The fonts are Archivo, with its width axis, and Atkinson Hyperlegible Next. They are not in the package. Without them the page uses Arial and its relatives. To load them, install `@fontsource-variable/archivo` and `@fontsource-variable/atkinson-hyperlegible-next` and add:

```css
@import "@fontsource-variable/archivo/wdth.css";
@import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
```

They have only Latin letters. For Arabic and others, see [Languages](#languages).

## Start

```html
<body class="tp-ground">
  <section class="tp-paper tp-torn p-8">
    <h2 class="tp-heading text-2xl">New customer</h2>

    <div class="tp-field mt-4">
      <label class="tp-label" for="name">Name</label>
      <input class="tp-input" id="name" />
    </div>

    <label class="tp-choice mt-2">
      <input class="tp-check" type="checkbox" /> Send a copy by email
    </label>

    <button class="tp-btn tp-btn-primary mt-6">Save customer</button>
  </section>
</body>
```

In React, write `className` and `htmlFor`. Nothing else changes.

**To see every component in every state, and to copy its HTML,** run `npm ci` and `npm run dev` in the checkout and open `/demo/components.html`, the catalogue. [docs/components.md](docs/components.md) has the same HTML, on GitHub and in the installed package, where a coding agent finds it too. `/demo/` is the invoice app from the picture above.

## How the names work

| Pattern | Meaning | Example |
| --- | --- | --- |
| `tp-<name>` | One component. Always needed. | `tp-btn`, `tp-paper`, `tp-input` |
| `tp-<name>-<variant>` | A variant. Goes **next to** the component, never alone. | `tp-btn tp-btn-primary` |
| `tp-tone-<status>` | A status colour for a badge or alert. | `tp-badge tp-tone-success` |
| `tp-paper-<colour>` | A paper colour, for sheets, buttons, badges and alerts. | `tp-btn tp-paper-emerald-200` |

The plain class is the quiet version: nothing is called secondary, outline or neutral. As everywhere in Tailwind, a name that does not exist gives no warning, and names must be written in full in your code: a name that is put together, such as `tp-tone-${status}`, is not found and has no style.

States are not classes. They come from HTML, so what people see and what a screen reader says cannot differ:

| State | Write |
| --- | --- |
| Invalid | `aria-invalid="true"` on the control, for radio buttons on a `<fieldset role="radiogroup">` around them, and then only the chosen one is torn. Or let the browser's own validation set it, which does not happen in a form with `novalidate`. Then `peer` on the control and `peer-not-user-invalid:hidden` on the `tp-error` show your message at the same moment. |
| Disabled | `disabled`; on a link `aria-disabled="true"`, without `href` |
| Busy | `aria-busy="true"` on the button. Change its word as well, such as "Saving". |
| Chosen button | `aria-pressed="true"` on a toggle, `aria-current="page"` on a link, `checked` on the radio button inside a label |
| Some of a group chosen | `checkbox.indeterminate = true`, which only JavaScript can set |
| Read-only | `readonly` |
| Chosen row | `aria-selected="true"` on the `<tr>` |
| Sorted column | `aria-sort="ascending"` or `"descending"` on the `<th>`, with a `<button>` directly inside |
| Chosen day | `aria-pressed="true"` on the button, or `aria-selected="true"` on the `<td>` of a grid |
| Today | `aria-current="date"` on the button |
| Open accordion | `open` on the `<details>` |

The order of the classes never matters, variants such as `md:` and `hover:` work, and your own utilities always win: `tp-btn px-10` has the padding you asked for.

## Paper

| Class | What it does |
| --- | --- |
| `tp-ground` | The crumpled page. Put it on `<body>`. |
| `tp-paper` | A sheet. Add your own padding, at least as large as the tear. |
| `tp-torn` | Tears all edges. Like `border`, it takes sides: `tp-torn-x`, `-y`, `-t`, `-r`, `-b`, `-l`. |
| `tp-torn-5`, `tp-torn-[24px]` | How deep the tear is, next to one of the classes above. The default is 18px. |
| `tp-crumple-60`, `tp-crumple-[12%]` | How crumpled it is, from 0 to 100. Use about 15 under long text, and at most 70 under dark text. |
| `tp-stock-pink`, `tp-stock-blue`, `tp-stock-yellow` | Coloured sheets, with a text colour that stays readable. The plain `tp-btn` stands out on them; `tp-btn-primary` is blue, also on blue paper. |
| `tp-paper-red-500`, `tp-paper-[#123456]` | Any other paper colour. You choose the text colour. With dark text add `tp-crumple-45`, because dark mode makes folds stronger. |
| `tp-rip` | With `tp-paper`: the page itself torn open across the full width. Use one per page. |

Change the colour of paper with `tp-paper-*`, not with `bg-*`, on buttons too: `tp-btn tp-paper-emerald-200`. A background shows as a rectangle behind the torn edge.

## Components

What each class goes on, and what it needs. The HTML is in [docs/components.md](docs/components.md).

| Actions | |
| --- | --- |
| `tp-btn` | On `<button>`, `<a>` or `<input type="submit">`. Variants: `-primary`, `-danger`, `-ghost`. While it is busy people can still press it, so ignore the second press in your code. |
| `tp-btn-sm`, `tp-btn-lg` | 44px and 60px high instead of 52px. |
| `tp-btn-icon` | A square button for one icon, in every size. Give it an `aria-label`. |
| `tp-group` | Around several `tp-btn`: one strip with perforations. Not for `tp-btn-ghost`, which has no paper. To choose one, put radio buttons inside labels. |
| `tp-link` | A link in a text. Takes the readable ink of the paper it lies on. |

| Forms | |
| --- | --- |
| `tp-field` | Around one control with its `tp-label`, `tp-hint` and `tp-error`, or on a `<fieldset>` with a `<legend class="tp-label">`. |
| `tp-error`, `tp-warning`, `tp-success` | What is wrong, what to look at again, what was accepted. In words; each has its own torn sign. |
| `tp-input` | On `<input>`, `<textarea>` or `<select>`. With `py-10` on a file input there is room to drop a file on it. |
| `tp-input-sm`, `tp-input-lg` | As high as `tp-btn-sm` and `tp-btn-lg`. |
| `tp-input-group` | With `tp-input`, on a `<div>` around one `<input>`, a `<span>` with the unit, and a `tp-btn-sm` at the end. |
| `tp-otp` | With `tp-input`: a code from an SMS, in one input. `--tp-length` is the number of cells, 6 by default; keep `maxlength` the same. The cells get smaller on a phone, but not in a narrow column: there six digits need 295px. |
| `tp-choice` | The `<label>` around a `tp-check` or `tp-switch` and its text. Makes the whole row 44px high and clickable. |
| `tp-check` | On a checkbox or a radio button. |
| `tp-switch` | On a checkbox with `role="switch"`. For what takes effect at once; in a form with a save button use `tp-check`. |
| `tp-slider` | On `<input type="range">`. The slot fills up to the scrap when `--tp-value` is set (`0%` to `100%`), by the script or by you. Firefox does it by itself. |

| Messages | |
| --- | --- |
| `tp-badge` | A status in a word, with a `tp-tone-info`, `-success`, `-warning` or `-danger`. |
| `tp-alert` | A message in the page, with a tone as above and its sign. A button with an `aria-label` directly inside goes to the corner. |
| `tp-toasts`, `tp-toast` | Short notes at the edge of the screen. `tp-toast` goes next to `tp-alert`. They need the script. |
| `tp-progress` | On `<progress>`, with a label, and the value in words next to it. Without `value`, holes run along it. `tp-paper-*` sets the colour. |
| `tp-spinner` | Something is being worked on, in a line of text. Grows with the font size. |
| `tp-skeleton` | A blank strip where something is still loading. Set its size with utilities, and `aria-busy="true"` on the region. |

| Content | |
| --- | --- |
| `tp-heading` | Display type. Set the size with `text-*`. |
| `tp-table` | On a `tp-paper`. Inside a `tp-table-scroll` if it can be wider than a phone. `tp-table-sm` has less air. `tp-table-empty` goes on the only cell of a table without rows. |
| `tp-table-stack` | Every row becomes a small receipt: `max-sm:tp-table-stack`, with a `data-label` on every cell whose value needs one. Cells without it share the first line: a checkbox, a name, a menu. Only headings with something to press stay visible; a checkbox there needs words, such as `<span class="sm:hidden">All</span>`. Your utilities on the cells can make it shorter still; the [demo](demo/index.html) has receipts of two lines. Browsers may stop announcing it as a table then; the names of the columns are still read. |
| `tp-list` | Rows on `<ul>` or `<ol>`. On a `<dl>` with a `<div>` around every pair: a receipt, word left, value right. If your code changes `start` later, make the list again: Chrome and Safari keep the old numbers. |
| `tp-fold` | An accordion, on `<details>` with one element after the `<summary>`. The same `name` on several keeps only one open. |
| `tp-crease`, `tp-perforation` | On `<hr>`. A perforation comes before a part that can be detached, such as a total. |
| `tp-avatar` | Around an `<img>`, or around two letters with `role="img"` and an `aria-label`. Set the size with `size-*`. |
| `tp-kbd` | A key, on `<kbd>`. |
| `tp-prose` | Around text from an editor. Put `tp-crumple-15` on the sheet. Components inside the text keep their own look. |
| `tp-calendar` | On a `<table>`. The [script](#the-optional-script) fills it, and writes the chosen day or period in date fields. Without it, only the look for a date script of your own, with a `<button>` per day. |
| `tp-carousel` | On a list of sheets that scrolls sideways and snaps. It needs `tabindex="0"` and an `aria-label`. |

| Navigation | |
| --- | --- |
| `tp-nav` | On the `<nav>` in the strip across the top. The same list is a row from `md` and a popover below it. With `data-tp="menu"` on the popover it also closes when a link changes the page without loading it, as in Next.js. |
| `tp-tabs`, `tp-tab` | Right above a sheet with `tp-torn-x tp-torn-b`. For another paper, give both the same `tp-stock-*` or `tp-paper-*`. As links to other pages, or as filters with `aria-pressed`, they need no script. |
| `tp-breadcrumb` | On the `<ol>`, with a `tp-link` in every step and `aria-current="page"` on the last. |
| `tp-pagination` | On the `<ul>`, with a plain `tp-btn` in every `<li>`. It makes them small. Six fit next to each other on a phone, more only if you hide some, with `max-sm:hidden` on the `<li>`. |
| `tp-steps` | On the `<ol>` of a task in several steps, with `aria-current="step"` on the `<li>` where people are. The steps before it get a tick. |

| Above the page | |
| --- | --- |
| `tp-popover` | On a `tp-paper` with `popover`: places it at its button. Without anchor positioning in the browser it opens in the middle. To open it above the button, add `[position-area:block-start_span-inline-end]`. |
| `tp-menu`, `tp-menu-item` | A list of links and buttons, in a `tp-popover` or a `tp-nav`, or on a sheet beside the page. Also the list under a field [to search in](#a-list-to-search-in). `tp-menu-item-danger` for what cannot be undone. |
| `tp-tooltip` | With `tp-badge`, right after the control that names it in `aria-describedby`. A touch screen does not show it. |
| `tp-dialog`, `tp-dialog-body` | On `<dialog>`, around a `tp-paper` with the scrolling part inside. Sizes: `tp-dialog-sm`, `tp-dialog-lg`. |
| `tp-dialog-close` | The corner for a close button, right before the `tp-dialog-body`, in a dialog or a drawer. |
| `tp-drawer` | On `<dialog>`: a sheet from the end side of the screen. With `tp-drawer-start` or `tp-drawer-bottom` from another side. Tear the inner edge yourself, on the `tp-paper` inside: `ltr:tp-torn-l rtl:tp-torn-r`. |

Not included: sorting or filtering of tables, and choosing more than one thing from a list to search in. Take a library that has only the behaviour, and put these classes on its parts.

A button opens a dialog without JavaScript with `command="show-modal"` and `commandfor`, from Chrome 135, Firefox 144 and Safari 26.2. In an older browser it does nothing, unless you load the script or call `showModal()` yourself.

## The optional script

Everything above works without JavaScript, except the toasts. For what HTML cannot do there is one script, about 6 KB after gzip and without dependencies:

```js
import 'thorn-paper-css/script'
```

An element takes part with one attribute. The script never needs or sets a class name, so it works with a Tailwind prefix. What you or a framework add to the page later works as well.

| Attribute | What it adds | Without the script |
| --- | --- | --- |
| `data-tp="tabs"` on the `tp-tabs` | Shows one panel at a time, arrow keys, Home, End, and all the roles. Each tab names its panel with `href="#id"`, and sends `tp:select` when people choose it. | All panels are visible and the tabs are links to them |
| `data-tp="menu"` on the element with `popover` | Arrow keys, Home, End and first letter. Closes after a choice and gives the focus back to the button. | Tab moves through it, Esc closes it |
| `data-tp="tooltip"` on the `tp-tooltip` | Esc hides it until the pointer or the focus leaves | It shows, but Esc does not hide it |
| `data-tp="slider"` on an `<input type="range">` | Keeps `--tp-value` up to date, also after a form reset and when code sets `value` | The slider works; you set `--tp-value` |
| `data-tp="carousel"` with an `id` on the scrolling list, `data-tp="previous"` and `data-tp="next"` with `aria-controls="id"` on two buttons | The buttons turn one sheet and are switched off at the ends. Give them `hidden`; the script shows them. | People swipe, scroll or use the arrow keys |
| `data-tp="combobox"` on a `tp-input`, with `aria-controls="id"` for the list | A [list to search in](#a-list-to-search-in) under the field | A plain text field |
| `data-tp="calendar"` on the `tp-calendar`, with the `id` of one or two date fields in `aria-controls` | Fills in the month and lets people choose a day, or a period, with the pointer or the keyboard. [More below](#a-calendar-for-a-date-field). | The date field with the calendar of the browser. Give the button that opens yours `hidden`, or the table when it lies on the page; the script shows them. |
| `data-tp="dismiss"` on a button in a `tp-alert` | Hides the alert and moves the focus to what comes next. It first sends `tp:dismiss`; `preventDefault()` keeps the alert. | The alert stays |
| `command="show-modal"` and `"close"` on a button for a `<dialog>` | Makes them work in browsers that do not know them | Works in current browsers |

### A list to search in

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

### A calendar for a date field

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

### Toasts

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
import { toast } from 'thorn-paper-css/script'

toast('Invoice saved', { tone: 'success' }) // or 'info', 'warning', 'danger'
const close = toast('Invoice deleted', { action: { label: 'Undo', onClick: restore } })
```

- It goes away after 8 seconds; `time` sets other milliseconds, and `0` lets it stay. The time starts again after the pointer or the focus was on a toast, or the window was hidden. With an `action` it always stays until someone closes it.
- A screen reader reads it out, and the focus stays where it is. Say nothing important only in a toast.
- An open modal dialog blocks everything outside it. If you show toasts from inside one, put a second copy of the region in that dialog.

### When a server renders the page

`thorn-paper-css/script/manual` has the same `start()` and `toast()`, but does not start by itself. Use it when a server renders your React, Vue or Svelte page, and start after hydration, because the script adds attributes that the framework does not expect:

```js
import { start } from 'thorn-paper-css/script/manual'

useEffect(() => start(), []) // start() returns stop(), which undoes everything
```

If a framework keeps an alert in its own state, remove it there instead of using `dismiss`. The script only hides it, because a framework fails when one of its elements is gone.

## Colours and dark mode

One brand colour is enough, pale or dark. Set it on `:root`:

```css
:root {
  --tp-color-action: #7a1fa2;
}
```

What is written on it, links and the selected row follow from it, in light and dark mode. `--tp-color-danger` works the same way. This needs Chrome 119, Firefox 128 or Safari 18. In older versions the default colours are right, but with your own `action` you also have to set `on-action` and `action-ink`, per mode.

You can set all of these:

| Variable | Used for | Default, light / dark |
| --- | --- | --- |
| `--tp-color-action` | A primary button, a ticked checkbox, a switch, a progress bar | `#124aa8` / `#94c0ff` |
| `--tp-color-on-action` | What is written on it | follows: black or white |
| `--tp-color-action-ink` | Links, ghost buttons, focus rings | follows: readable on a sheet |
| `--tp-color-action-tint` | The selected row, the days of a period | follows: a pale / a deep version |
| `--tp-color-danger`, `-on-danger`, `-danger-ink` | A danger button, what is written on it, errors | `#9a220a` / `#ffaa96`, the rest follows |
| `--tp-color-ground`, `-sheet` | The page, and the sheets on it | `#d3dad8`, `#f4f6f6` / `#1f252f`, `#333b49` |
| `--tp-color-scrap`, `-field` | Buttons, and the paper in a hole | `#ffffff`, `#ffffff` / `#4a5468`, `#181c24` |
| `--tp-color-tray` | What lies back: a badge without a tone, a disabled control, the other tabs | `#e2e7e6` / `#272d38` |
| `--tp-color-ink`, `-muted`, `-placeholder` | Text, hints, an example in an empty field | `#1a2036`, `#2b3348`, `#5c6579` / `#f2f4f4`, `#b4bcc9`, `#98a1b1` |
| `--tp-color-line` | Dotted lines and perforations | `#6b7388` / `#8791a3` |
| `--tp-color-head`, `-on-head` | The head of a table and a tooltip, and the text on them | `#1a2036`, `#ffffff` / `#4a5468`, `#f2f4f4` |
| `--tp-color-info-tint`, `-success-tint`, `-warning-tint`, `-danger-tint` | Badges, alerts and toasts of that tone | pale / deep |
| `--tp-font-display`, `--tp-font-body` | Headings, and everything else | Archivo, Atkinson Hyperlegible Next |
| `--tp-crumple-ground`, `-sheet`, `-action` | How crumpled the page, a sheet and a coloured button are | `36%`, `35%`, `60%` / `90%`, `75%`, `45%` |
| `--tp-control-height`, `--tp-control-pad` | The size of buttons and inputs, each also with `-sm` and `-lg` | `3.25rem`, `26px` |

What you set on `:root` counts in both modes. Except for `action` and `danger`, give the dark value as well, and check the contrast yourself:

```css
:root {
  --tp-color-sheet: #fdf3dc;

  @variant dark {
    --tp-color-sheet: #40392b;
  }
}
```

Most colours are also Tailwind colours, such as `text-tp-muted`, `bg-tp-tray` and `border-tp-line`. `text-tp-action-ink` and `text-tp-danger-ink` are readable on `tp-paper`, but not in the folds of `tp-ground` or `tp-alert`; use the normal text colour or `text-tp-muted` there.

Dark mode follows your Tailwind `dark` variant: the system setting by default, or a class if you redefined the variant. In that case the class must be on `<html>`.

The thin red layer in a wrong field is an image, so it does not follow `danger`. Replace `--tp-torn-edge`, `--tp-torn-check` and `--tp-torn-radio` with your own.

## Languages

`dir="rtl"` on `<html>` mirrors every component, with its torn edges. Only the folded corner of a chosen one stays at the top right. The browser mirrors `‹` and `›` as well: write them as you would from left to right.

For letters that the two fonts do not have, add a font **behind** them, so that Latin names and numbers keep their look:

```css
@import "@fontsource-variable/noto-sans-arabic/wght.css";

:root:lang(ar) {
  --tp-font-display: "Archivo Variable", "Noto Sans Arabic Variable", sans-serif;
  --tp-font-body: "Atkinson Hyperlegible Next Variable", "Noto Sans Arabic Variable", sans-serif;
}
```

Headings in Arabic, Kurdish, Pashto, Persian and Urdu get more height by themselves, from the `lang` of the page. In other scripts with tall letters, such as Thai, give them `leading-snug`.

## Accessibility

What the library takes care of, tested in light and dark:

- Text has a contrast of at least 4.5:1 (large text 3:1), measured on the folds and not only on the flat colour.
- Buttons, fields, choices, accordions and days are at least 44px high. On a phone of 320px a day is about 37px wide, because seven stand side by side.
- Focus is visible on every control in Chromium, Firefox and WebKit.
- The page does not scroll sideways at 320px, with text at 200%, or with a long email address in the text.
- With forced colours, increased contrast or print, the paper becomes plain with a simple border.
- With reduced motion, buttons and skeletons do not move and the holes of a busy button fill slowly.

What is up to you:

- Say the status in words. The signs of the tones help, but a badge has none, so write "**Failed.** Check the address" and not only a red strip.
- Connect hints and errors to their control with `aria-describedby`.
- Use `readonly` for a value that people need to read, and `disabled` only for what is not available yet. Disabled fields are faded.
- Give a button that shows only an icon an `aria-label`.
- A link that skips the navigation is a `tp-btn` out of sight: `tp-btn fixed start-2 -top-40 z-10 focus:top-2`. With `sr-only` and `not-sr-only` it would lose its padding.
- A button and `tp-choice` keep every word whole, or a short one would break next to a long text. If they contain an email address or a file name, add `wrap-anywhere`.
- On phones, give a sheet its side padding in px, such as `px-[28px]`. Padding in rem grows with the text and leaves little room for the words at 200%.

## Good to know

- Buttons and inputs are 52px high, so the torn edge stays clear of the text. The `-sm` sizes also have a smaller tear. Nothing is lower than 44px, for fingers; where people only use a mouse, `tp-btn tp-btn-sm h-8 min-h-0 py-0` makes a button of 32px.
- Prefer `<button>` to `<input type="submit">`. An input has no pseudo-elements, so it has the paper but no shadow.
- When Chrome fills in a field for the user, it replaces the paper with its own flat colour. The torn shape stays.
- `tp-paper` and `tp-alert` work on an element with `popover`, `absolute`, `fixed` or `sticky`, and change nothing about its place. Tailwind removes the margin that centres a popover; `m-auto` brings it back.
- For a period in a `tp-calendar` without the script, write `data-range` with `start`, `middle` or `end` on every `<td>` of it, and `aria-pressed="true"` on every button. For one date in a form, `<input class="tp-input" type="date">` needs no script.
- With more `tp-tabs` than fit on a phone, Chrome starts at the current one. For Safari and Firefox, scroll the row to it yourself.
- `tp-tabs`, `tp-table-scroll` and `tp-carousel` scroll sideways only if what is around them does not grow with them. In a grid write `grid-cols-1`, and in a flex row `min-w-0` on the item, as for everything that scrolls in Tailwind.
- The script needs a browser with `popover`: Chrome 114, Firefox 125 or Safari 17.
- The images are inlined, about 33 KB after gzip, and always included. Component styles are only included when you use them.
- `@import "tailwindcss" important` is not supported, because it reverses the order in which these styles apply.

## Contribute

Bug reports, fixes and new components are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) says what fits, how to set up and test, and how to add a component. Report a security problem as described in [SECURITY.md](SECURITY.md). Everyone here follows the [code of conduct](CODE_OF_CONDUCT.md).

## Licence

[MIT](LICENSE)
