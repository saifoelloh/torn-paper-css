# thorn-paper-css

A design system for Tailwind CSS 4 made of crumpled, torn paper. It is plain CSS, so the same classes work in HTML, React, Vue and Svelte.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/components-dark.webp" />
  <img src="docs/images/components-light.webp" alt="Buttons, fields, alerts, a menu, tabs, a calendar and a receipt, all made of torn paper" width="1200" />
</picture>

![The demo, a small invoice app, in light and in dark mode](docs/images/demo.webp)

- **What you press is a scrap.** Buttons are torn on every side and lie on top of the sheet.
- **What you fill in is a hole.** Inputs and checkboxes are torn into the sheet.

**Not released yet.** The package is not on npm, and names may still change.

## Install

Clone this repository next to your project, which needs Tailwind CSS 4. Then pack it and install the copy:

```sh
cd your-project
npm pack ../thorn-paper-css
npm install ./thorn-paper-css-0.0.0.tgz
```

```css
/* your main CSS file */
@import "tailwindcss";
@import "thorn-paper-css"; /* after Tailwind, and without layer(...) */
```

To update, pull in the checkout and run both commands again. Keep the `.tgz` in your repository, or your server cannot install it. Do not install the folder itself: npm only links to it, and Next.js does not follow the link.

The page uses Arial until you [load the two fonts](docs/theming.md#fonts).

## Use

```html
<body class="tp-ground">
  <section class="tp-paper tp-torn p-8">
    <h2 class="tp-heading text-2xl">New customer</h2>
    <div class="tp-field mt-4">
      <label class="tp-label" for="name">Name</label>
      <input class="tp-input" id="name" />
    </div>
    <button class="tp-btn tp-btn-primary mt-6">Save customer</button>
  </section>
</body>
```

- A variant goes next to its component: `tp-btn tp-btn-primary`. Your own utilities always win: `tp-btn px-10`.
- States come from HTML, not from classes: `disabled`, `aria-invalid="true"`, `aria-busy="true"`.
- Paper takes its colour from `tp-paper-*`, not from `bg-*`: `tp-btn tp-paper-emerald-200`. The text on it turns black or white.
- One brand colour is enough, for light and dark mode: `:root { --tp-color-action: #7a1fa2; }`.

## Components

| | |
| --- | --- |
| Actions | Button, button group, link |
| Forms | Field with hint and message, input, input group, one-time code, checkbox, radio button, switch, slider, list to search in |
| Messages | Badge, alert, toast, progress bar, spinner, skeleton |
| Content | Heading, table, list, accordion, divider, avatar, keyboard key, text from an editor, calendar, carousel |
| Navigation | Navigation bar, tabs, breadcrumb, pagination, steps |
| Above the page | Popover, menu, tooltip, dialog, drawer |

To see them all in every state, run `npm ci` and `npm run dev` in the checkout and open `/demo/components.html`.

They work without JavaScript, except the toasts. An [optional script](docs/script.md) of about 6 KB adds what HTML cannot do, such as arrow keys in a menu.

## Documentation

| | |
| --- | --- |
| [Components](docs/components.md) | The HTML of every component, to copy |
| [Classes](docs/classes.md) | What each class goes on, what it needs, and how to write a state |
| [Script](docs/script.md) | Tabs, menus, a list to search in, a calendar, toasts, and pages that a server renders |
| [Fonts, colours and languages](docs/theming.md) | Every variable, dark mode, and Arabic from right to left |
| [Accessibility](docs/accessibility.md) | What the library takes care of, and what is up to you |

These files are in the installed package too, where a coding agent finds them.

## Contribute

Bug reports, fixes and new components are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md), the [code of conduct](CODE_OF_CONDUCT.md) and [how to report a security problem](SECURITY.md).

## Licence

[MIT](LICENSE)
