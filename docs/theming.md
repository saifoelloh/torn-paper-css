# Fonts, colours and languages

## Fonts

The fonts are Archivo, with its width axis, and Atkinson Hyperlegible Next. They are not in the package. Without them the page uses Arial and its relatives. To load them, install `@fontsource-variable/archivo` and `@fontsource-variable/atkinson-hyperlegible-next` and add:

```css
@import "@fontsource-variable/archivo/wdth.css";
@import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
```

They have only Latin letters. For Arabic and others, see [Languages](#languages).

## Colours and dark mode

One brand colour is enough, pale or dark. Set it on `:root`:

```css
:root {
  --tp-color-action: #7a1fa2;
}
```

What is written on it, links and the selected row follow from it, in light and dark mode. `--tp-color-danger` works the same way. This needs Chrome 119, Firefox 128 or Safari 18. In older versions the default colours are right, but with your own `action` you also have to set `on-action` and `action-ink`, per mode.

With a red, orange or green brand the selected row gets the colour of a failed or a paid one. If your tables show such a status, give that row grey paper: `--tp-color-action-tint: var(--tp-color-tray)`.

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

## The official Tailwind plugins

`@tailwindcss/forms` and `@tailwindcss/typography` can stay installed.

- **Forms** restyles the text fields, checkboxes, radio buttons, file inputs, selects and textareas of the page. The controls of this library keep their look. To leave your other controls alone too, load it with `@plugin "@tailwindcss/forms" { strategy: class; }`.
- **Typography** styles what is inside `prose` by its tag: the lists, links and tables of a component too, and a `tp-prose` inside it. Around what should keep the look of this library, put `<div class="not-prose text-tp-ink">`; the colour is needed because it is inherited from `prose`.

If you empty Tailwind's colours with `--color-*: initial`, do it between the two imports. After this library it also removes `text-tp-ink` and its other colour utilities:

```css
@import "tailwindcss";
@theme {
  --color-*: initial;
}
@import "torn-paper-css";
```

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
