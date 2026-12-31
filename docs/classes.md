# Classes

What each class goes on, and what it needs. The HTML of every component is in [components.md](components.md).

## Names

| Pattern | Meaning | Example |
| --- | --- | --- |
| `tp-<name>` | One component. Always needed. | `tp-btn`, `tp-paper`, `tp-input` |
| `tp-<name>-<variant>` | A variant. Goes **next to** the component, never alone. | `tp-btn tp-btn-primary` |
| `tp-tone-<status>` | A status colour for a badge or alert. | `tp-badge tp-tone-success` |
| `tp-paper-<colour>` | A paper colour, for sheets, buttons, badges and alerts. | `tp-btn tp-paper-emerald-200` |

The plain class is the quiet version: nothing is called secondary, outline or neutral. As everywhere in Tailwind, a name that does not exist gives no warning, and names must be written in full in your code: a name that is put together, such as `tp-tone-${status}`, is not found and has no style.

## States

States are not classes. They come from HTML, so what people see and what a screen reader says cannot differ:

| State | Write |
| --- | --- |
| Invalid | `aria-invalid="true"` on the control, for radio buttons on a `<fieldset role="radiogroup">` around them, and then only the chosen one is torn. Or let the browser's own validation set it, which does not happen in a form with `novalidate`. Then `peer` on the control and `peer-not-user-invalid:hidden` on the `tp-error` show your message at the same moment (that variant needs Tailwind 4.1). |
| Disabled | `disabled`; on a link `aria-disabled="true"`, without `href` |
| Busy | `aria-busy="true"` on the button. Change its word as well, such as "Saving", and give it a `min-w-*` for the longer of the two, or what stands beside it moves. |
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
| `tp-crumple-60`, `tp-crumple-[12%]` | How crumpled it is, from 0 to 100. Use about 15 under long text, a long form or a table of numbers, and at most 70 under dark text. |
| `tp-stock-pink`, `tp-stock-blue`, `tp-stock-yellow` | Coloured sheets, with a text colour that stays readable. The plain `tp-btn` stands out on them; `tp-btn-primary` is blue, also on blue paper. |
| `tp-paper-red-500`, `tp-paper-[#123456]` | Any other paper colour. Text, links, hints and errors on it turn black or white, whichever is readable. That needs the browsers named under [one brand colour](theming.md#colours-and-dark-mode); for older ones choose the text colour yourself. A sheet with black text also needs `tp-crumple-45`, because dark mode makes folds stronger. |
| `tp-rip` | With `tp-paper`: the page itself torn open across the full width. Use one per page. |

Change the colour of paper with `tp-paper-*`, not with `bg-*`, on buttons too: `tp-btn tp-paper-emerald-200`. A background shows as a rectangle behind the torn edge.

## Components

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
| `tp-input` | On `<input>`, `<textarea>` or `<select>`. With `py-10` on a file input there is room to drop a file on it. The list of a `<select multiple>` is small and grey in Safari, which draws it itself: for a few choices use `tp-check`. |
| `tp-input-sm`, `tp-input-lg` | As high as `tp-btn-sm` and `tp-btn-lg`. |
| `tp-input-group` | With `tp-input`, on a `<div>` around one `<input>`, a `<span>` with the unit, and a `tp-btn-sm` at the end. A `<select>` before the input, for a country code or a currency, is as wide as its words. |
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
| `tp-table` | On a `tp-paper`. Inside a `tp-table-scroll` if it can be wider than a phone. `tp-table-sm` has less air: rows of about 46px, also with a checkbox or a menu button in them. `tp-table-empty` goes on the only cell of a table without rows. |
| `tp-table-stack` | Every row becomes a small receipt: `max-sm:tp-table-stack`, with a `data-label` on every cell whose value needs one. Cells without it share the first line: a checkbox, a name, a menu. If they do not fit there, give one a `data-label` too, such as the status. Only headings with something to press stay visible; a checkbox there needs words, such as `<span class="sm:hidden">All</span>`, and a column with a width gets it from `sm` on: `sm:w-16`. For shorter receipts, `max-sm:flex-none max-sm:shadow-none` on a cell with a short value puts it beside its neighbours. Browsers may stop announcing it as a table then; the names of the columns are still read. |
| `tp-list` | Rows on `<ul>` or `<ol>`. On a `<dl>` with a `<div>` around every pair: a receipt, word left, value right. `type="a"` on an `<ol>` counts with letters. If your code changes `start` later, make the list again: Chrome and Safari keep the old numbers. |
| `tp-fold` | An accordion, on `<details>` with one element after the `<summary>`. The same `name` on several keeps only one open. |
| `tp-crease`, `tp-perforation` | On `<hr>`. A perforation comes before a part that can be detached, such as a total. |
| `tp-avatar` | Around an `<img>`, or around two letters with `role="img"` and an `aria-label`. Set the size with `size-*`. |
| `tp-kbd` | A key, on `<kbd>`. |
| `tp-prose` | Around text from an editor. Put `tp-crumple-15` on the sheet. `type="a"` or `"i"` on an `<ol>` counts with letters or Roman numbers, always small ones; for capitals add `list-[upper-alpha]`. Components inside the text keep their own look. |
| `tp-calendar` | On a `<table>`. The [script](script.md) fills it, and writes the chosen day or period in date fields. Without it, only the look for a date script of your own, with a `<button>` per day. |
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
| `tp-menu`, `tp-menu-item` | A list of links and buttons, in a `tp-popover` or a `tp-nav`, or on a sheet beside the page. Also the list under a field [to search in](script.md#a-list-to-search-in). `tp-menu-item-danger` for what cannot be undone. |
| `tp-tooltip` | With `tp-badge`, right after the control that names it in `aria-describedby`. A touch screen does not show it. |
| `tp-dialog`, `tp-dialog-body` | On `<dialog>`, around a `tp-paper` with the scrolling part inside. While there is more to see, the part shows a folded strip with an arrow. Sizes: `tp-dialog-sm`, `tp-dialog-lg`. |
| `tp-dialog-close` | The corner for a close button, right before the `tp-dialog-body`, in a dialog or a drawer. |
| `tp-drawer` | On `<dialog>`: a sheet from the end side of the screen. With `tp-drawer-start` or `tp-drawer-bottom` from another side. Tear the inner edge yourself, on the `tp-paper` inside: `ltr:tp-torn-l rtl:tp-torn-r`. |

Not included: sorting or filtering of tables, and choosing more than one thing from a list to search in. For a list that needs no search, there is an example with checkboxes in a popover, [Choose several](components.md#popovers-and-tooltips). For the rest take a library that has only the behaviour, and put these classes on its parts.

A button opens a dialog without JavaScript with `command="show-modal"` and `commandfor`, from Chrome 135, Firefox 144 and Safari 26.2. In an older browser it does nothing, unless you load the script or call `showModal()` yourself.

## Good to know

- Buttons and inputs are 52px high, so the torn edge stays clear of the text. The `-sm` sizes also have a smaller tear. Nothing is lower than 44px, for fingers; where people only use a mouse, `tp-btn tp-btn-sm h-8 min-h-0 py-0` makes a button of 32px.
- Prefer `<button>` to `<input type="submit">`. An input has no pseudo-elements, so it has the paper but no shadow.
- When Chrome fills in a field for the user, it replaces the paper with its own flat colour. The torn shape stays.
- `tp-paper` and `tp-alert` work on an element with `popover`, `absolute`, `fixed` or `sticky`, and change nothing about its place. Tailwind removes the margin that centres a popover; `m-auto` brings it back.
- For a period in a `tp-calendar` without the script, write `data-range` with `start`, `middle` or `end` on every `<td>` of it, and `aria-pressed="true"` on every button. For one date in a form, `<input class="tp-input" type="date">` needs no script.
- With more `tp-tabs` than fit on a phone, Chrome starts at the current one. For Safari and Firefox, scroll the row to it yourself.
- `tp-tabs`, `tp-table-scroll` and `tp-carousel` scroll sideways only if what is around them does not grow with them. In a grid write `grid-cols-1`, and in a flex row `min-w-0` on the item, as for everything that scrolls in Tailwind.
- The images are inlined, about 33 KB after gzip, and always included. Component styles are only included when you use them.
- `@import "tailwindcss" important` is not supported, because it reverses the order in which these styles apply.
