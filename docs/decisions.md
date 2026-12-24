# Decisions

Why the library is built this way, and what was tried first.

## The texture is generated

Crumpled paper is drawn by `scripts/build-assets.mjs` as a height map that is lit from the top left. SVG noise looked like plaster, and shading each facet separately looked like peeling paint. The photo used as a reference is licensed stock, so it is not part of the project.

## Folds only darken

The texture is applied with `multiply`. A texture that also lightens the paper brought white text on pink down to 3.0:1. When folds only darken, light text never drops below the contrast of the flat colour, and only dark text has to be measured.

## Contrast is measured on pixels

A crumpled sheet has no single background colour, so `tests/contrast.js` hides the text, takes a screenshot and compares each text colour with the worst spot behind it. This is why links on the ground and in alerts use the ink colour instead of blue.

## The ground carries the texture twice

One tile repeats visibly at 1920px. The same image is laid over itself at 900px and at 1370px, two sizes that do not line up, at no extra download.

## Components are paper too

The first version kept buttons and inputs clean and put the effect on the page behind them. It looked like an ordinary website with a paper background. The rule is now: what you press is a scrap, what you fill in is a hole.

## Torn fibre is slightly see-through

Pure white edges looked like chalk outlines in dark mode. At 74% white the fibre takes the tint of its paper: white on white, pale blue on blue, grey on dark.

## States look different, not only tinted

People took an empty field for a filled one, tried to type in read-only fields and missed the file button. So a placeholder has its own lighter colour, a read-only value is printed on the sheet above a dotted line, a disabled control is faded as a whole, and the file button is a scrap. An invalid checkbox is torn on all round, also when it is ticked, because a pink tint disappears without colour.

## The head of a table is one strip

Every heading used to be a dark scrap of its own. But a scrap is what you press, and a reviewer saw “six dark buttons”. Now the first heading paints one strip under all of them. In the receipts of a phone only the headings that people can press stay, and there each is a scrap again.

## An error is a tear, not a label

Three versions. The first was a small pink slip under the field: flat, and like any other website. The second tore the sheet open below the field, down to a large piece of red paper with the message on it in white. In a form with five errors 36% of the area was red, and the messages looked like the red delete button.

Now nothing is added under the field. The edge that the field already has is torn on, down to a thin layer of red paper below the white fibre. The message is a plain sentence on the sheet after a torn "!", in red, or in the ink of the sheet where red cannot be read. Two people who did not know the project rated this in a blind test against five other forms: 5 of 5 for calm, 5 and 4 for belonging to the rest of the form. A red frame got the same average but is what every library does.

Under focus the red tear lies in front of the blue frame. Without paper, with forced colours or in print, the lower border is 6px thick and a choice gets a double outline.

## A wrong question has one wrong answer

`aria-invalid` on every radio button of a question tore all of them, also the right one, and is not allowed on a radio button by ARIA 1.2. So it goes on the `radiogroup` around them, and only the chosen answer is torn. When nothing is chosen, all of them are, because any of them would do.

## Screens at 125%, 150% and 175%

At fractional screen scales thin straight lines ran across the paper in Chrome. An element then starts between two pixels, and Chrome blends the first row of a repeated image into its last row. For a torn strip that is the outside edge, so what was drawn there came back at the inner side of the strip.

- The outer rim of every strip is empty, about one screen pixel wide at 125% for the sizes we use. Narrower, and a line appears in the middle of a strip that is wider than its image; wider, and one appears at the outside. The contour of a hole used to run along that rim as well; now it only follows the tear.
- The rim has to be cut off, because the paper is not torn there. A `clip-path` alone left a line at the outside: Chrome rounds the images to whole pixels, but not the clip. So the solid layer of the mask ends early too (`--tp-image-solid`, and `--tp-rim` for sheets), and is rounded together with the strips.
- Safari draws a line along the edge of that solid layer, at any screen scale. So the `clip-path` lies further in than the layer: 12% of the depth for scraps, 1.8 times the rim for sheets. The shallowest tear is deeper than that, or the edge would be cut straight.

- Browsers paint the background of a table row per cell, which showed a seam between the cells of a chosen row. The first cell now paints one strip under the whole row.

`usability.spec.js` looks for straight lines on both demo pages at the three scales.

## Tests walk through the catalogue

Comparing whole pages allowed thousands of wrong pixels, so a checkbox without its tick passed. Each section of the catalogue is now compared alone, and six wrong pixels are too many. Focus, target size and forced colours find the controls by tag and role. A new component is therefore tested as soon as it is in the catalogue, but only while it is visible there: what sits in a closed dialog or menu is not.

## The catalogue is the documentation

It used to be a test page in Indonesian, and the README held the examples. They were written twice, so they could differ. Now the catalogue explains every component, and `demo/components.js` reads the HTML of an example from the page and shows it below. That happens before the optional script starts, because the script adds attributes that nobody has to write. All code is folded away, or the page would be twice as long and the tests twice as slow.

## The README is short

It had grown to 420 lines, because every question of a reader was answered there. Now it says what this is, how to install it and what one form looks like. The answers are in `docs/`, one file for each thing people look up, and a test still compares the names of the classes in all of them with the styles.

## What opens lies open in the catalogue too

A closed menu has no pixels, so no test sees it. The classes of a popover, a menu, a tooltip and a drawer therefore also work without `popover` or `<dialog>`: they then lie on the page, and the catalogue has them like that. `navigation.spec.js` opens the real ones and looks at their place.

A popover is as wide as its content (`max-content`). With `fit-content` one at the edge of the screen is squeezed into the space that is left, which counts as fitting, so the browser never moves it to the other side.

The navigation is one list, not two. From `md` CSS shows the closed popover as a row, so nothing is said twice to a screen reader.

## The table fade follows the scroll position

A fixed fade on the right also covered the last column, often the amounts, after scrolling to the end. The fade is now driven by the scroll position and disappears at the end. Browsers without scroll-driven animations show no fade; the cut-off column is the hint there.

## Buttons keep their words whole

`overflow-wrap: anywhere` on `tp-btn` and `tp-choice` would keep a long email address on a phone. It also makes the smallest width of a button one letter wide: next to a sentence in a flex row, "Remind" shrank from 109px to 73px and broke in the middle. A short word next to a long text is far more common, so whoever puts an address in a button adds `wrap-anywhere`. The steps of `tp-breadcrumb` go to the next line first, so they can have it.

## Padding is in px

The depth of a tear is in px, so the padding that keeps text clear of it is too. With padding in rem, text at 200% left so little room on a phone that words broke in the middle. Heights and font sizes stay in rem and grow with the text.

## No `filter`

A `drop-shadow` filter would follow the torn edge, but it breaks `position: fixed` inside the paper and is costly to paint. The shadow is a `box-shadow` on a slightly smaller box instead. The scrap of a switch and a slider is the exception: it is small and has nothing inside.

## The scrap in a slot has no mask

A mask would cut off its shadow, and without a shadow a white scrap disappears in the slot. So its torn lip is an image with an empty middle (`--tp-image-handle`), and plain paper lies below it.

In Firefox and Safari a range input has no `::before`, so the slot of a slider is the input itself. Its mask also cuts the scrap, which is why that scrap is only as high as the slot, while the one of a switch is higher.

## A strip of buttons may wrap

CSS cannot know where a row ends. Every inner side is therefore perforated: next to another button the two halves make round holes, at the end of a row it looks like a strip that was torn off there.

## One code, one input

Six inputs need a script for pasting, deleting and the code that the phone suggests. One input does all that. It has a fixed-width font, and the space after each digit fills up its cell.

## Nested cascade layers

Bases are in `@layer tp.base` and modifiers in `@layer tp`, inside each `@utility`. Tailwind sorts plain utilities by property, so without this `tp-btn px-8` or `tp-btn-primary` would sometimes lose to the base.

## What Safari does differently

- It ignores masks on `<thead>` and `<tr>`. The table head is painted per cell.
- A mask always cuts off the outline. Focus on inputs is a frame inside the torn shape, and a focused checkbox drops its mask.
- On a rotated sheet the edges of the mask layers left a bright hairline around the box. Ending the solid mask layer 1px early only made it fainter, and only in Chrome, so torn elements also have a `clip-path` that cuts off the outermost pixels.

All three were found by looking at WebKit renders. `page.spec.js` and `focus.spec.js` now cover the first two, and the screenshot of the demo page the third.

## One set of variable names

Every component uses `--tp-paper`, `--tp-ink`, `--tp-crumple`, `--tp-lift` and `--tp-mark` for its own parts, and each base sets them again, so nested components do not inherit them. That is also why `tp-paper-*` colours a button as well as a sheet.

The painting itself is repeated in each component. `@apply` inside `@utility` breaks when Tailwind has a prefix, and CSS has no other way to share a block of declarations.

## One brand colour, and the rest follows

A developer who set only `--tp-color-action` got navy text on purple in dark mode. What lies on it, links and the selected row are now derived with relative colours. The calculation uses `y` of XYZ, because that is the luminance that WCAG measures; the lightness of `oklch()` gives another contrast for every hue. `contrast-color()` would be shorter, but browsers have it only since 2026.

White is used as long as it reaches 4.5:1, so some bright pinks and oranges get black text. A dark label on such a paper would drown in the folds, so the paper of a button gets calmer the closer it is to that point.

`tp-paper-*` does the same for text, links, hints and errors. With a text colour of your own instead, a disabled button in dark mode had dark letters on dark paper.

Danger has the same set of names and the same calculation. A danger button no longer borrows the text colour of the primary one.

## Busy is a row of holes

A ring looks like any other website, and a crumpling ball needs room that a small button does not have. Holes punched one after another along the edge fit every size, leave the label readable and need no extra width. They fill in place, so with reduced motion they are only slower. Firefox drops gradients with forced colours, so there the border is dotted.

## Chosen is a folded corner

A second colour would mean something else on every paper and nothing without colour. A chosen button stays pressed flat, on the paper that lies back, and a corner is folded over, as one marks a page. A ghost button has no corner to fold, so the chosen one gets a scrap.

## Only what you fill in is a hole

Three things looked like a field although nobody fills them in. In dark mode the table head had the colour of a field, so it now has the colour of a scrap. An open accordion was a hole; it is now a flap that hangs on the crease under the question. A skeleton in tray paper read as an empty field in dark mode, so its paper is lighter than the sheet.

## The sign of an alert is torn out of it

Both pseudo-elements of an alert are in use, for the shadow and the paper. So the sign is cut out of the paper by the mask, and dark paper lies behind the cut. It needs no extra element, and has the colour of the text in both modes.

## Buttons on bright paper stay white

In dark mode the dark scrap looked switched off on pink, blue and yellow. These papers keep their colour in dark mode, so the buttons on them do too.

## `bg-*` does not colour a button

The paper needs its colour twice, under the folds and in the veil that sets their strength, and CSS cannot read back a background. Hiding the rectangle would be worse: with `bg-blue-600 text-white` the text would be white on white without a visible cause. So it is the same rule as for sheets: `tp-paper-*`.

## The script copies the toast from the page

A class name in the script would be wrong as soon as Tailwind has a prefix, and Tailwind does not look for class names in `node_modules`. So the page holds one hidden note with its own classes, words and icons, and the script copies it. It is a `hidden` element and not a `<template>`, because React puts the children of a template where `cloneNode` of its content does not find them. The tone is written in `data-tone`, the one thing that differs per message.

The region is a `popover="manual"`, to lie above an open dialog, and is open all the time, because screen readers miss a message in a region that has just appeared.

## The script hides, and never removes

React throws an error when it wants to remove an element that is already gone. A closed alert is therefore `hidden`. The script listens in the capture phase: a menu closes and gives the focus back before the app opens a dialog from it, and an alert passes the focus on before the app removes it.

A menu keeps the roles of a list with links and buttons. With `role="menu"` Tab may no longer move through it, and what is in it could only be menu items.

## A slider that code changes

No event tells that code set `value`, and asking again and again costs battery. The script gives a `data-tp="slider"` element its own `value`, which calls the one it replaces and then fills the slot. Changing it for all inputs would reach elements that did not opt in. `stepUp()` and `valueAsNumber` are not covered.

## A list to search in

`<input list>` does it without a script, but its list belongs to the browser and cannot be paper, and it finds only what the browser wants. The script follows the combobox of the ARIA Authoring Practices, with these differences:

- A press on the field opens the list, because people expect it of a field with choices. It then shows everything, with the chosen one active, as a `<select>` does. Only typing filters.
- Home and End stay with the text in the field.
- `aria-selected` goes along with the pointer too, and an option has no `:hover` of its own. Two rows that both look active are a question which one Enter takes. What is in the field already is `aria-current`, so it has the folded corner of everything that is chosen.

The script measures the field and places the list itself, in every browser. Anchor positioning would need a second way for older browsers, and does not know about the keyboard on the screen. The list goes above the field when there is less than 240px below it and more above, and not when it happens not to fit: it would jump while people type.

`tp:select` comes from the field, not from the option: React may already have replaced the option when it handles `input`. It comes last, so an app can clear its code on `input` and set it on `tp:select`.

"Only from the list" is not in the script. An attribute for it had to know when the app empties the list after a search, resets the form or sets a value. That was 90 bytes for what an app does in two lines, because most apps listen to `tp:select` anyway.

"Nothing found" is CSS: the words show when no row is left. The number of results is the only thing the script writes in the page, so the sentence around it can be in any language.

## The calendar writes in a native date field

The field knows the date format of the reader, validates, and is what the form sends. So the calendar is an addition to it, and there is nothing to lose without the script. The two fields of a period also hold the state: when exactly one of them is filled, the next press completes the period. That is why the first press empties the end.

A day is a number, midnight in UTC, from the field to the table and back. With local dates, a day becomes the one before it in half of the world. The script writes `valueAsNumber` and not `value`, because React puts its own `value` on a field and then ignores the event.

It differs from the pattern of the ARIA Authoring Practices in three ways:

- The table is a table and not a `grid`. A grid may hold only rows, and ours has the buttons for the month in its caption, where the holes and the perforation are. Every day is a button with its full date, so a screen reader can also walk through the table without the arrow keys.
- A chosen day has `aria-pressed` on the button that has the focus, not `aria-selected` on the cell around it.
- The arrow keys stop at `min` and `max`. They do stop on a closed day, or nobody would learn that it is closed.

Two calendars beside one field would confuse. Chrome and Safari have a name for their button, Firefox has none: there it is cut off, and Tab still stops at it. Safari has no button and opens its calendar on every click, so the script stops that click, but only for a mouse. The styles look for `aria-haspopup`, which the script sets, so without the script the button of the browser stays. Space in the field opens ours.

`step` was dropped: a closed day is a list of dates more often than a rhythm. Two months side by side and choosing a year from a list were left out; for a birthday people type.

## A dialog says that it goes on

On a small screen the sheet of a dialog ended in its torn edge while buttons were still hidden below, so it looked finished. The fade of a wide table was tried first: it made the last button look disabled. A crease with a shadow looked like a divider. Now a strip of the sheet, folded up, lies over the lower end with an arrow, until people have scrolled to it. A browser without scroll timelines shows no strip.

## The README installs a packed copy

`npm install ../thorn-paper-css` makes a link. Next.js finds the styles through it, but not the script, because Turbopack does not follow a link out of the project. Its `turbopack.root` helps, and then it builds in a second folder. `npm install --install-links` copies, but the next `npm install` makes a link of it again. A `.tgz` stays what it is, in every bundler.
