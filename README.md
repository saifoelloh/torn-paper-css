<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/logo-dark.svg" />
    <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/logo-light.svg" alt="torn-paper-css" width="400" />
  </picture>
</h1>

**Components for Tailwind CSS 4 made of crumpled, torn paper.**<br />
What you press is a scrap. What you fill in is a hole.

![npm](https://img.shields.io/npm/v/torn-paper-css?color=1a2036) ![Licence: MIT](https://img.shields.io/badge/licence-MIT-1a2036) ![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-1a2036)

[Components](docs/components.md) · [Classes](docs/classes.md) · [Theming](docs/theming.md) · [Script](docs/script.md) · [Accessibility](docs/accessibility.md) · [Contribute](CONTRIBUTING.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components-dark.webp" />
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components-light.webp" alt="Buttons, fields, alerts, a menu, tabs, a calendar and a receipt, all made of torn paper" width="1200" />
</picture>

## Quick start

Your project needs Tailwind CSS 4.

```sh
npm install torn-paper-css
```

```css
/* your main CSS file */
@import "tailwindcss";
@import "torn-paper-css"; /* after Tailwind, and without layer(...) */
```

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

- Names may still change before version 1.0, so read the [changelog](CHANGELOG.md) when you update.
- The page uses Arial until you [load the two fonts](docs/theming.md#fonts).
- The paper textures are inside the CSS: importing the library adds at least 40 kB gzipped, however few classes you use.

## How it works

- **Plain CSS.** The same classes work in HTML, React, Vue and Svelte. Only the toasts need JavaScript; an [optional script](docs/script.md) of about 6 KB (bundled and gzipped) adds what HTML cannot do, such as arrow keys in a menu.
- **A variant goes next to its component:** `tp-btn tp-btn-primary`. Your own utilities always win: `tp-btn px-10`.
- **States come from HTML, not from classes:** `disabled`, `aria-invalid="true"`, `aria-busy="true"`.
- **One brand colour is enough,** for light and dark mode: `:root { --tp-color-action: #7a1fa2; }`.
- **Paper takes its colour from `tp-paper-*`,** not from `bg-*`. The text on it turns black or white.
- **Readable on the folds.** Text contrast of at least 4.5:1, controls at least 44px high, right to left, and plain paper with forced colours or print. [Details](docs/accessibility.md).

![The demo, a small invoice app, in light and in dark mode](https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/demo.webp)

## Components

Each link has a picture and the HTML to copy.

| | |
| --- | --- |
| Paper | [Sheets](docs/components.md#sheets), [coloured sheets](docs/components.md#coloured-sheets), [dividers](docs/components.md#dividers) |
| Actions | [Button](docs/components.md#buttons), [button group](docs/components.md#button-groups), [link](docs/components.md#links) |
| Forms | [Field with hint and message](docs/components.md#fields), [input and input group](docs/components.md#input-groups-and-sizes), [list to search in](docs/components.md#a-list-to-search-in), [one-time code](docs/components.md#one-time-code), [checkbox and radio button](docs/components.md#checkboxes-and-radio-buttons), [switch](docs/components.md#switches), [slider](docs/components.md#sliders) |
| Messages | [Badge](docs/components.md#badges), [alert](docs/components.md#alerts), [toast](docs/components.md#toasts), [progress bar and spinner](docs/components.md#progress), [skeleton](docs/components.md#skeletons) |
| Content | [Table](docs/components.md#tables), [sorted and stacked table](docs/components.md#sorted-and-stacked-tables), [list](docs/components.md#lists), [accordion](docs/components.md#accordion), [avatar](docs/components.md#avatars), [keyboard key](docs/components.md#keyboard-keys), [text from an editor](docs/components.md#text-from-an-editor), [calendar](docs/components.md#calendar), [carousel](docs/components.md#carousel) |
| Navigation | [Navigation bar](docs/components.md#navigation-bar), [tabs](docs/components.md#tabs), [breadcrumb and pagination](docs/components.md#breadcrumbs-and-pagination), [steps](docs/components.md#steps) |
| Above the page | [Menu](docs/components.md#menus), [popover and tooltip](docs/components.md#popovers-and-tooltips), [dialog and drawer](docs/components.md#dialogs-and-drawers) |

To try them in every state, run `npm ci` and `npm run dev` in the checkout and open `/demo/components.html`.

## What it is not

No charts, maps, data tables with filters or editors. No React or Vue packages, no icon set and no layout classes: Tailwind has those. The calendar and the list to search in add to a native field and do not replace it.

## Browsers

Chrome 119, Firefox 128 and Safari 18, or newer. In older ones the default colours are right, but a brand colour of your own needs [two more variables](docs/theming.md#colours-and-dark-mode).

## Contribute

Bug reports, fixes and new components are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md), the [code of conduct](CODE_OF_CONDUCT.md) and [how to report a security problem](SECURITY.md). The documents in `docs/` are in the installed package too, where a coding agent finds them.

## Licence

[MIT](LICENSE)
