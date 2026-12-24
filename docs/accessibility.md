# Accessibility

## What the library takes care of

Tested in light and dark:

- Text has a contrast of at least 4.5:1 (large text 3:1), measured on the folds and not only on the flat colour.
- Buttons, fields, choices, accordions and days are at least 44px high. On a phone of 320px a day is about 37px wide, because seven stand side by side.
- Focus is visible on every control in Chromium, Firefox and WebKit.
- The page does not scroll sideways at 320px, with text at 200%, or with a long email address in the text.
- With forced colours, increased contrast or print, the paper becomes plain with a simple border.
- With reduced motion, buttons and skeletons do not move and the holes of a busy button fill slowly.

## What is up to you

- Say the status in words. The signs of the tones help, but a badge has none, so write "**Failed.** Check the address" and not only a red strip.
- Connect hints and errors to their control with `aria-describedby`.
- Do not limit a text with `maxlength`: it silently cuts what people paste. Say the limit in a `tp-hint`, and mark a longer text as wrong. A code of a fixed length, as in `tp-otp`, is fine.
- Use `readonly` for a value that people need to read, and `disabled` only for what is not available yet. Disabled fields are faded.
- Give a button that shows only an icon an `aria-label`.
- A link that skips the navigation is a `tp-btn` out of sight: `tp-btn fixed start-2 -top-40 z-10 focus:top-2`. With `sr-only` and `not-sr-only` it would lose its padding.
- A button and `tp-choice` keep every word whole, or a short one would break next to a long text. If they contain an email address or a file name, add `wrap-anywhere`.
- On phones, give a sheet its side padding in px, such as `px-[28px]`. Padding in rem grows with the text and leaves little room for the words at 200%.
