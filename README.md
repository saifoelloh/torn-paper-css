# thorn-paper-css

A design system for Tailwind CSS v4 made of crumpled, torn paper. It is CSS, so the same classes work in React, Vue, Svelte and plain HTML. [One small script](#the-optional-script) is optional.

Two rules explain every component:

- **What you press is a scrap.** Buttons, badges and alerts are torn on every side and lie on top of the sheet. Pressing a button crumples it.
- **What you fill in is a hole.** Inputs, checkboxes and the slot of a progress bar are torn into the sheet, with smoother paper underneath.

## Install

```css
/* your main CSS file */
@import "tailwindcss";
@import "thorn-paper-css";
```

Requires Tailwind CSS 4. Import the package after Tailwind, and without `layer(...)`.

The fonts are [Archivo](https://fonts.google.com/specimen/Archivo) (with its width axis) and [Atkinson Hyperlegible Next](https://fonts.google.com/specimen/Atkinson+Hyperlegible+Next). Load them yourself, for example from `@fontsource-variable`, or let the system fallbacks apply.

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

`demo/components.html` shows every component in every state. Copy from there.

## How the names work

| Pattern | Meaning | Example |
| --- | --- | --- |
| `tp-<name>` | One component. Always needed. | `tp-btn`, `tp-paper`, `tp-input` |
| `tp-<name>-<variant>` | A variant. Goes **next to** the component, never alone. | `tp-btn tp-btn-primary` |
| `tp-tone-<status>` | A status colour for a badge or alert. | `tp-badge tp-tone-ok` |
| `tp-paper-<colour>` | A paper colour, for sheets, buttons, badges and alerts. | `tp-btn tp-paper-emerald-200` |

States are not classes. They come from HTML, so what people see and what a screen reader says cannot differ:

| State | Write |
| --- | --- |
| Invalid | `aria-invalid="true"`, or let the browser's own validation set it |
| Disabled | `disabled`; on a link `aria-disabled="true"`, without `href` |
| Busy | `aria-busy="true"` on the button |
| Chosen button | `aria-pressed="true"` on a toggle, `aria-current="page"` on a link, `checked` on the radio button inside a label |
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
| `tp-crumple-60`, `tp-crumple-[12%]` | How crumpled it is, from 0 to 100. Use about 15 under long text. |
| `tp-stock-pink`, `tp-stock-blue`, `tp-stock-yellow` | Coloured sheets, with a text colour that stays readable. |
| `tp-paper-red-500`, `tp-paper-[#123456]` | Any other paper colour. You choose the text colour. |
| `tp-rip` | With `tp-paper`: the page itself torn open across the full width. Use one per page. |

Change the colour of paper with `tp-paper-*`, not with `bg-*`, on buttons too: `tp-btn tp-paper-emerald-200`. A background shows as a rectangle behind the torn edge.

`tp-paper` and `tp-alert` work on an element with `popover`, and with `absolute`, `fixed` or `sticky`. They change nothing about its place. Tailwind removes the margin that centres a popover; `m-auto` brings it back.

## Components

| Class | Notes |
| --- | --- |
| `tp-heading` | Display type. Set the size with `text-*`. |
| `tp-btn` | Variants: `-primary`, `-danger`, `-ghost`. Works on `<button>`, `<a>` and `<input type="submit">`. |
| `tp-btn-sm`, `tp-btn-lg` | 44px and 60px high instead of 52px. |
| `tp-btn-icon` | A square button for one icon, in every size. Give it an `aria-label`. |
| `tp-spinner` | Something is being worked on. Grows with the font size. |
| `tp-field` | Around one control with its `tp-label`, `tp-hint` and `tp-error`, or on a `<fieldset>` with a `<legend class="tp-label">`. |
| `tp-error`, `tp-warning`, `tp-success` | What is wrong, what to look at again, what was accepted. In words; each has its own torn sign. |
| `tp-group` | Around several `tp-btn`: one strip with a perforation between the buttons. Not for `tp-btn-ghost`, which has no paper. See below. |
| `tp-input` | For `<input>`, `<textarea>` and `<select>`. |
| `tp-input-sm`, `tp-input-lg` | As high as `tp-btn-sm` and `tp-btn-lg`. |
| `tp-input-group` | With `tp-input`, on a `<div>` around one `<input>`, a `<span>` with the unit before or after it, and a `tp-btn-sm` at the end. |
| `tp-otp` | With `tp-input`: a code from an SMS. One input, so pasting works. `--tp-length` is the number of cells, 6 by default; keep `maxlength` the same. |
| `tp-choice` | The `<label>` around a `tp-check` and its text. Makes the whole row 44px high and clickable. |
| `tp-check` | For checkboxes and radio buttons. |
| `tp-switch` | On a checkbox with `role="switch"`, inside a `tp-choice`. For what takes effect at once; in a form with a save button use `tp-check`. |
| `tp-slider` | On `<input type="range">`. The slot is filled up to the scrap by [the script](#the-optional-script), or by your own code that sets `--tp-value` (`0%` to `100%`). Firefox does it by itself. |
| `tp-badge`, `tp-alert` | Take a `tp-tone-info`, `-ok`, `-warn` or `-danger`. An alert also shows the sign of its tone. |
| `tp-table` | Put it inside a `tp-paper`, and inside a `tp-table-scroll` if it can be wider than a phone. `tp-table-sm` has less air. `tp-table-empty` goes on the only cell of a table without rows. |
| `tp-table-stack` | Every row becomes a small receipt. Meant for phones: `max-sm:tp-table-stack`, with a `data-label` on every cell. |
| `tp-fold` | On `<details>`, with one element after the `<summary>`. The same `name` on several keeps only one open. |
| `tp-dialog`, `tp-dialog-body` | See below. Sizes: `tp-dialog-sm`, `tp-dialog-lg`. |
| `tp-dialog-close` | The corner for a close button, right before the `tp-dialog-body`, in a dialog or a drawer. |
| `tp-drawer` | On `<dialog>`: a sheet from the end side of the screen. With `tp-drawer-start` or `tp-drawer-bottom` from another side. Tear the inner edge yourself, on the `tp-paper` inside: `ltr:tp-torn-l rtl:tp-torn-r`. |
| `tp-link` | A link in a text. Takes the readable ink of the paper it lies on. |
| `tp-breadcrumb` | On the `<ol>`, with a `tp-link` in every step and `aria-current="page"` on the last. |
| `tp-pagination` | On the `<ul>`, with a plain `tp-btn` in every `<li>`. It makes them small; `aria-current="page"` folds the corner. |
| `tp-tabs`, `tp-tab` | Index tabs, right above a sheet with `tp-torn-x tp-torn-b`. For another paper, give both the same `tp-stock-*` or `tp-paper-*`. As links to other pages they need no script; for panels on the same page, see [below](#the-optional-script). |
| `tp-popover` | On a `tp-paper` with `popover`: places it at its button. Without anchor positioning in the browser it opens in the middle. |
| `tp-menu`, `tp-menu-item` | A list of links and buttons, in a `tp-popover` or a `tp-nav`. `tp-menu-item-danger` for what cannot be undone, `aria-pressed="true"` for a tick. Tab moves through it; the script adds the arrow keys. |
| `tp-nav` | On the `<nav>` in the strip across the top. The same list is a row from `md` and a popover below it. |
| `tp-tooltip` | With `tp-badge`, right after the button that names it in `aria-describedby`. Closing it with Esc needs the script. Touch screens have no hover, so put nothing in it that people need. |
| `tp-toasts`, `tp-toast` | Short messages at the edge of the screen. `tp-toast` goes next to `tp-alert`. They need the script, see [below](#the-optional-script). |
| `tp-crease`, `tp-perforation` | Dividers for `<hr>`. A perforation comes before a part that can be detached, such as a total. |
| `tp-progress` | On `<progress>`, with a label and the value in words next to it. Without `value`, holes run along it. `tp-paper-*` sets the colour. |
| `tp-skeleton` | A blank strip where something is still loading. Set its size with utilities, and `aria-busy="true"` on the region. |
| `tp-avatar` | Around an `<img>`, or around two letters with `role="img"` and an `aria-label`. Set the size with `size-*`. |
| `tp-kbd` | A key, on `<kbd>`. |
| `tp-list` | Rows on `<ul>` or `<ol>`. On a `<dl>` with a `<div>` around every pair: a receipt, word left, value right. |
| `tp-prose` | Around text from an editor. Put `tp-crumple-15` on the sheet. Components inside the text keep their own look. |
| `tp-calendar` | On a `<table>` with a `<button>` per day. Only the look; see below. |
| `tp-carousel` | On a list of sheets that scrolls sideways and snaps. People swipe, scroll or use the arrow keys, so it needs `tabindex="0"` and an `aria-label`. For buttons, see [the script](#the-optional-script). |

A button that is working keeps its width and colour, and holes are punched along its edge. CSS cannot stop a second press, so ignore it in your code. Prefer that to `disabled`, which takes the focus away; with both, the button still looks busy:

```html
<button class="tp-btn tp-btn-primary" aria-busy="true">Saving</button>
<p role="status"><span class="tp-spinner"></span> Loading invoices</p>
```

Choose one, with radio buttons inside the labels. For buttons that act, or that switch on and off, use `<button class="tp-btn">` with `aria-pressed` and put `role="group"` and an `aria-label` on the `tp-group`:

```html
<fieldset class="tp-field">
  <legend class="tp-label">Show per</legend>
  <div class="tp-group">
    <label class="tp-btn"><input type="radio" name="period" /> Day</label>
    <label class="tp-btn"><input type="radio" name="period" checked /> Week</label>
  </div>
</fieldset>
```

A unit, a code and a slider. The focus and the error of the input show on the whole group:

```html
<label class="tp-label" for="price">Price</label>
<div class="tp-input tp-input-group">
  <span id="unit">Rp</span>
  <input id="price" inputmode="numeric" aria-describedby="unit" />
</div>

<input class="tp-input tp-otp" aria-label="Code" autocomplete="one-time-code" inputmode="numeric" maxlength="6" />

<input class="tp-slider" data-tp="slider" type="range" aria-label="Discount" value="60" style="--tp-value: 60%" />
```

A field with an error. `aria-invalid` tears the lower edge of the control on, down to red paper; for a checkbox or radio button the edge all round. The message can stand before or after the hint:

```html
<div class="tp-field">
  <label class="tp-label" for="account">Account number</label>
  <input class="tp-input" id="account" aria-invalid="true" aria-describedby="account-error" />
  <p class="tp-error" id="account-error">Use digits only, 10 in total.</p>
</div>
```

A table that scrolls on a phone. The `tabindex`, `role` and `aria-label` let people scroll it with the keyboard and know what it is:

```html
<div class="tp-table-scroll" tabindex="0" role="region" aria-label="Invoices">
  <table class="tp-table min-w-140">…</table>
</div>
```

Or a table that turns into receipts on a phone. Headings with a sort button stay, as a row of buttons. Browsers may stop announcing it as a table then; the names of the columns are still read:

```html
<table class="tp-table max-sm:tp-table-stack">
  <thead>
    <tr><th aria-sort="ascending"><button>Invoice</button></th><th>Amount</th></tr>
  </thead>
  <tbody>
    <tr><td data-label="Invoice">INV-2041</td><td data-label="Amount">Rp1.250.000</td></tr>
  </tbody>
</table>
```

An alert with a title, an action and a close button. A button with an `aria-label` directly inside the alert goes to the corner; [the script](#the-optional-script) or your own code closes the alert:

```html
<div class="tp-alert tp-tone-warn">
  <h3 class="font-bold">Three invoices are unpaid</h3>
  <p>They are more than 14 days late.</p>
  <div class="mt-3 flex flex-wrap gap-3"><button class="tp-btn tp-btn-sm">Send a reminder</button></div>
  <button class="tp-btn tp-btn-ghost tp-btn-icon tp-btn-sm" data-tp="dismiss" aria-label="Close message">✕</button>
</div>
```

A calendar, for any date script. For a period, set `data-range` to `start`, `middle` or `end` on every `<td>` of it, and `aria-pressed="true"` on every button. For one date in a form, `<input class="tp-input" type="date">` needs no script:

```html
<table class="tp-calendar" aria-labelledby="month">
  <caption>
    <div>
      <span id="month">December 2026</span>
      <button class="tp-btn tp-btn-sm tp-btn-icon" aria-label="Previous month">‹</button>
      <button class="tp-btn tp-btn-sm tp-btn-icon" aria-label="Next month">›</button>
    </div>
  </caption>
  <thead>…</thead>
  <tbody>
    <tr><td><button>22</button></td><td><button aria-current="date" aria-pressed="true">23</button></td></tr>
  </tbody>
</table>
```

A dialog. The torn edge stays still while long content scrolls, and focus starts on the safe choice:

```html
<button class="tp-btn" command="show-modal" commandfor="delete">Delete invoice</button>

<dialog id="delete" class="tp-dialog" aria-labelledby="title">
  <div class="tp-paper tp-torn p-8">
    <div class="tp-dialog-body">
      <h2 class="tp-heading text-2xl" id="title">Delete this invoice?</h2>
      <form method="dialog">
        <button class="tp-btn tp-btn-danger">Delete invoice</button>
        <button class="tp-btn" autofocus>Cancel</button>
      </form>
    </div>
  </div>
</dialog>
```

A drawer opens in the same way. `command` works from Chrome 135, Firefox 144 and Safari 26.2. In an older browser the button does nothing, unless you load [the script](#the-optional-script) or call `showModal()` yourself.

A menu. Every `tp-popover` works like this. To open it above its button, add `[position-area:block-start_span-inline-end]`:

```html
<button class="tp-btn" popovertarget="actions">Actions</button>
<div class="tp-paper tp-torn tp-popover p-5" popover id="actions">
  <ul class="tp-menu">
    <li><a class="tp-menu-item" href="/invoices/2043">Open invoice</a></li>
    <li><button class="tp-menu-item tp-menu-item-danger">Delete invoice</button></li>
  </ul>
</div>
```

The top of a page. On a small screen the list opens from the button, from `md` it lies on the strip and the button is gone:

```html
<header class="tp-paper tp-torn-b px-[20px] pt-3 pb-7">
  <nav class="tp-nav" aria-label="Main">
    <a class="tp-heading text-2xl" href="/">Your shop</a>
    <button class="tp-btn tp-btn-sm" popovertarget="main-menu">Menu</button>
    <div class="tp-paper tp-torn tp-popover p-5 md:p-0" popover id="main-menu">
      <ul class="tp-menu">
        <li><a class="tp-menu-item" href="/invoices" aria-current="page">Invoices</a></li>
        <li><a class="tp-menu-item" href="/customers">Customers</a></li>
      </ul>
    </div>
  </nav>
</header>
```

Tabs and a tooltip:

```html
<nav class="tp-tabs" aria-label="Invoice">
  <a class="tp-tab" href="/invoices/2043" aria-current="page">Details</a>
  <a class="tp-tab" href="/invoices/2043/payments">Payments</a>
</nav>
<div class="tp-paper tp-torn-x tp-torn-b p-8">…</div>

<button class="tp-btn tp-btn-icon" aria-label="Download" aria-describedby="size">↓</button>
<span class="tp-badge tp-tooltip" role="tooltip" id="size">PDF, 240 KB</span>
```

## The optional script

Everything above works without JavaScript, except where it says so. For what HTML cannot do there is one script, at most 3 KB after gzip and without dependencies:

```js
import 'thorn-paper-css/script'
```

An element takes part with one attribute. The script never needs or sets a class name, so it works with a Tailwind prefix. What you or a framework add to the page later works as well.

| Attribute | What it adds | Without the script |
| --- | --- | --- |
| `data-tp="tabs"` on the `tp-tabs` | Shows one panel at a time, arrow keys, Home, End, and all the roles. Each tab names its panel with `href="#id"`. | All panels are visible and the tabs are links to them |
| `data-tp="menu"` on the element with `popover` | Arrow keys, Home, End and first letter. Closes after a choice and gives the focus back to the button. | Tab moves through it, Esc closes it |
| `data-tp="tooltip"` on the `tp-tooltip` | Esc hides it until the pointer or the focus leaves | It shows, but Esc does not hide it |
| `data-tp="slider"` on an `<input type="range">` | Keeps `--tp-value` up to date, also after a form reset and when code sets `value` | The slider works; you set `--tp-value` |
| `data-tp="carousel"` with an `id` on the scrolling list, `data-tp="previous"` and `data-tp="next"` with `aria-controls="id"` on two buttons | The buttons turn one sheet and are switched off at the ends. Give them `hidden`; the script shows them. | People swipe, scroll or use the arrow keys |
| `data-tp="dismiss"` on a button in a `tp-alert` | Hides the alert and moves the focus to what comes next. It first sends `tp:dismiss`; `preventDefault()` keeps the alert. | The alert stays |
| `command="show-modal"` and `"close"` on a button for a `<dialog>` | Makes them work in browsers that do not know them | Works in current browsers |

Tabs with panels:

```html
<nav class="tp-tabs" data-tp="tabs" aria-label="Invoice">
  <a class="tp-tab" href="#details">Details</a>
  <a class="tp-tab" href="#payments">Payments</a>
</nav>
<section class="tp-paper tp-torn-x tp-torn-b p-8" id="details">…</section>
<section class="tp-paper tp-torn-x tp-torn-b p-8" id="payments">…</section>
```

For a toast, put this once in the page, at the end of `<body>`. The script copies the hidden note, so the words and the class names are yours:

```html
<div class="tp-toasts" data-tp="toasts" popover="manual" role="status" aria-atomic="false">
  <div class="tp-alert tp-toast" data-tp="toast" hidden>
    <p data-tp="text"></p>
    <button class="tp-btn tp-btn-sm" data-tp="action"></button>
    <button class="tp-btn tp-btn-ghost tp-btn-sm tp-btn-icon" data-tp="dismiss" aria-label="Close">✕</button>
  </div>
</div>
```

```js
import { toast } from 'thorn-paper-css/script'

toast('Invoice saved', { tone: 'ok' }) // or 'info', 'warn', 'danger'
const close = toast('Invoice deleted', { action: { label: 'Undo', onClick: restore } })
```

- It goes away after 8 seconds; `time` sets other milliseconds, and `0` lets it stay. The time starts again after the pointer or the focus was on a toast, or the window was hidden. With an `action` it always stays until someone closes it.
- A screen reader reads it out, and the focus stays where it is. Say nothing important only in a toast.
- An open modal dialog blocks everything outside it. If you show toasts from inside one, put a second copy of the region in that dialog.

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

The rest follows from it, in light and dark mode. Set one of these yourself if you want another result:

| Variable | Used for | Default |
| --- | --- | --- |
| `--tp-color-action` | The paper of a primary button and of a ticked checkbox | yours |
| `--tp-color-on-action` | What is written on it | black or white, whichever is readable |
| `--tp-color-action-ink` | Links, ghost buttons, focus rings | the same colour, darker or lighter until it is readable on a sheet |
| `--tp-color-action-tint` | The selected row | a pale version, in dark mode a deep one |

`--tp-color-danger` works the same way, with `--tp-color-on-danger` and `--tp-color-danger-ink`. Only the thin red layer in a wrong field does not follow, because it is an image: replace `--tp-torn-edge`, `--tp-torn-check` and `--tp-torn-radio` with your own. `--tp-control-height` and `--tp-control-pad`, each also with `-sm` and `-lg`, set the size of buttons and inputs; an input has 6px less padding.

This needs Chrome 119, Firefox 128 or Safari 18. In older versions the default colours are right, but with your own `action` you also have to set `on-action` and `action-ink`, per mode.

All colours are also Tailwind colours: `text-tp-muted`, `bg-tp-tray`, `border-tp-line`.

Dark mode follows your Tailwind `dark` variant: the system setting by default, or a class if you redefined the variant. In that case the class must be on `<html>`.

Folds make paper darker in places. `text-tp-action-ink` and `text-tp-danger-ink` are readable on `tp-paper`, but not on `tp-ground` or `tp-alert`. Use the normal text colour or `text-tp-muted` there.

## Accessibility

What the library takes care of, tested in light and dark:

- Text has a contrast of at least 4.5:1 (large text 3:1), measured on the folds and not only on the flat colour.
- Buttons, fields, choices, accordions and days are at least 44px high. On a phone of 320px a day is about 37px wide, because seven stand side by side.
- Focus is visible on every control in Chromium, Firefox and WebKit.
- The page does not scroll sideways at 320px, with text at 200%, or with a long email address in it.
- With forced colours, increased contrast or print, the paper becomes plain with a simple border.
- With reduced motion, buttons and skeletons do not move and the holes of a busy button fill slowly.

What is up to you:

- Say the status in words. The signs of the tones help, but a badge has none, so write "**Failed.** Check the address" and not only a red strip.
- Connect hints and errors to their control with `aria-describedby`.
- Use `readonly` for a value that people need to read, and `disabled` only for what is not available yet. Disabled fields are faded.
- Give a button that shows only an icon an `aria-label`.
- On phones, give a sheet its side padding in px, such as `px-[28px]`. Padding in rem grows with the text and leaves little room for the words at 200%.

## Good to know

- Buttons and inputs are 52px high, so the torn edge stays clear of the text. The `-sm` sizes also have a smaller tear.
- Prefer `<button>` to `<input type="submit">`. An input has no pseudo-elements, so it has the paper but no shadow.
- When Chrome fills in a field for the user, it replaces the paper with its own flat colour. The torn shape stays.
- The script needs a browser with `popover`: Chrome 114, Firefox 125 or Safari 17.
- The images are inlined, about 33 KB after gzip, and always included. Component styles are only included when you use them.
- `@import "tailwindcss" important` is not supported, because it reverses the order in which these styles apply.

## Contribute

Bug reports, fixes and new components are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) says what fits, how to set up and test, and how to add a component. Report a security problem as described in [SECURITY.md](SECURITY.md). Everyone here follows the [code of conduct](CODE_OF_CONDUCT.md).

## Licence

[MIT](LICENSE)
