# Contributing

Bug reports, fixes and new components are welcome. For a new component or a new look, open an [issue](https://github.com/saifoelloh/thorn-paper-css/issues) and wait for a yes before you build it, so that no work is lost if it does not fit. The maintainer decides, and says why.

## What fits

A component fits if it follows the two rules of the [README](README.md): what you press is a scrap, what you fill in is a hole. What people only look at is paper too: a sheet, print or a small scrap on it, folds, perforations. It must not look like something to press. The library is CSS. A script is only for what HTML and CSS cannot do. There is one, in `script/`; it stays optional, about 6 KB after gzip, and without a framework or a build step.

Out of scope:

- Charts, maps, data tables with filters, rich text and code editors.
- A select list or date picker that replaces the native field, which works better on phones and with screen readers. The calendar and the list to search in are an addition to a field that also works without them.
- Video, chat bubbles, device frames, mega menus, speed dials, confetti, 3D hover.
- Rating, colour picker, QR code, tree view.
- More button looks (dashed, soft, outline, glass) and many ready-made themes.
- Layout classes (Tailwind has them), an own icon set, own React or Vue packages.
- Classes for states, such as `tp-input-error`. States come from HTML.

## Set up

You need Node 20.19 or newer in the 20 line, or 22.12 or newer. In a clone of https://github.com/saifoelloh/thorn-paper-css, or of your fork:

```sh
npm ci
npx playwright install chromium firefox webkit
npm test -- page.spec.js frameworks.spec.js --update-snapshots   # first time: makes your reference pictures
```

While you work, run what you touch, such as `npm test -- focus.spec.js`, and all of it with `npm test` before a pull request. That takes 10 to 15 minutes on a laptop with 8 GB of memory. When memory is short, add `--workers=1`: it is slower, and fewer tests run out of time.

On Linux, `npx playwright install --with-deps chromium firefox webkit` also installs the system libraries.

```sh
npm run dev          # the demo; /demo/components.html is the catalogue; add ?theme=dark or ?theme=light
npm run pictures     # makes the pictures in the README again, after the demo or the look has changed
npm run docs         # writes docs/components.md again, after a change in the catalogue
npm run check        # the tests that your uncommitted files can break, Chromium only, without pictures if you have none; `-- --plan` only lists them
npm run test:quick   # Chromium only, no picture comparison, no search for lines at 125 to 175%
npm run assets       # redraws src/assets.css after a change in scripts/build-assets.mjs
```

## Where things are

| Where | What |
| --- | --- |
| `src/index.css` | Imports all the other files |
| `src/tokens.css` | Colours, fonts, crumple strengths and the shared torn edges |
| `src/paper.css` | Ground, sheets, tears and stocks |
| `src/components/` | Component styles |
| `script/manual.js` | The optional script, with its types in `manual.d.ts`. `index.js` only starts it. |
| `script/combobox.js`, `script/calendar.js` | Its two largest parts: a list to search in, and a calendar for date fields |
| `src/assets.css` | Generated images. Do not edit. |
| `demo/index.html`, `demo/app.js` | The demo: a small invoice app that works, without a server |
| `demo/components.html` | The catalogue: the documentation of every component and its states. The tests read it. |
| `docs/components.md` | The same HTML, to read on GitHub. Do not edit: `npm run docs` makes it. |
| `README.md` | What it is, how to install it and one example. Details go in the files below, or it gets too long to read. |
| `docs/classes.md`, `docs/script.md`, `docs/theming.md`, `docs/accessibility.md` | What users look up. They are in the npm package too. |
| `demo/components.js` | Shows the HTML of the examples in the catalogue, lists its sections and switches the theme. |

## How a component file is built

Read [`src/components/badge.css`](src/components/badge.css), from top to bottom:

1. One comment that says which paper it is.
2. `@utility tp-badge`, so Tailwind variants work and unused components are left out.
3. The base is in `@layer tp.base`. Variants and states go in `@layer tp`, so they win over the base, and your own utilities win over both (see [`tone.css`](src/components/tone.css)). A variant is a `@utility` of its own, such as `tp-dialog-sm` in [`dialog.css`](src/components/dialog.css).
4. It sets `--tp-paper` again, so it does not inherit the colour of the paper around it. All components use the same names: `--tp-paper`, `--tp-ink`, `--tp-crumple`, `--tp-lift`, `--tp-mark`, `--tp-shift`.
5. The background is the torn edge, a veil of the paper colour, and the crumple texture. The mask cuts the tear, and `clip-path` cuts off the outer pixels. The strips of the tear are 12px; for something as small as a key they are 8px, as in [`kbd.css`](src/components/kbd.css). Below that an edge looks cut and not torn.
6. With forced colours, more contrast or print, it is plain paper with a border.
7. Right to left it is mirrored: `margin-inline-start` and not `margin-left`. What has a side anyway, such as an image, gets a `@variant tp-rtl`, as in [`alert.css`](src/components/alert.css), and around the `&::before`. Inside it, the rule is left out without a warning, because nothing may follow a pseudo-element in a selector.

What is only ink, such as [`link.css`](src/components/link.css), has no paper, and 4 to 6 are not for it.

[docs/decisions.md](docs/decisions.md) explains why, and what Safari does differently.

## Add a component

1. Search `src/` for something close. Reuse its variables and images.
2. Write `src/components/<name>.css` and import it in `src/index.css`.
3. Put it in `demo/components.html`: a `<section>` with an `id` and an `<h2>`, as a direct child of `<main>`, with the classes of `#badges`. `data-group` stands only on the first section of a group in the menu. Say in one or two sentences what it is for and what people get wrong. Put the HTML that they should copy in a `<div data-example="Name">`; the page shows what is inside it, without that `<div>`. What is only a test case gets no `data-example`.
4. Run the tests, then look at it yourself. The first run fails because the new section has no reference picture yet, and makes one, whatever it looks like. So the second run proves nothing about its look. When you change the section again, delete its pictures in `tests/screenshots/` first.

The tests find controls in the catalogue by tag and role, but only visible ones: what sits in a closed dialog or menu is not tested. A new kind of paper with text on it must be added to the list in `tests/surfaces.spec.js`, and an element that holds text to the long-words test in `tests/usability.spec.js`.

Done means:

- [ ] Same variable names as the others. No class name inside a selector, no `@apply` inside `@utility`.
- [ ] Colours come from the tokens in `src/tokens.css`.
- [ ] Every state and variant is in the catalogue, in realistic use.
- [ ] Looked at, not only tested: light, dark, on `tp-ground` and on one bright paper (in the developer tools, change the class of its section to `tp-ground`, or add `tp-stock-yellow`), at 320px, with text at 200%, right to left (`?dir=rtl`), forced colours in Firefox, more contrast, print. The developer tools of Chrome can show the last three (Rendering).
- [ ] Targets are at least 44px high, or use the text exception of WCAG 2.5.8, and you say why.
- [ ] If it needs the script or the user's own JavaScript, `docs/script.md` says in one line what is missing without it.
- [ ] One row in `docs/classes.md`, and its name in the table of the README. The example is in the catalogue, and `npm run docs` has copied it to `docs/components.md`. One line in `CHANGELOG.md`; before the first release only for something new, later also for a fix that people notice.
- [ ] One commit for the component.

## Change the script

- Every part starts from a `data-tp` attribute, listens on the document and touches nothing at import.
- Never set a class name: with a Tailwind prefix it is another one. Never remove an element that is not ours: React, Vue and Svelte fail on that.
- Set attributes with `set()`, so that `stop()` can undo them.
- Without the script nothing may be hidden or impossible. The table in `docs/script.md` says what is left.
- If a new part adds more than a few hundred bytes, first ask whether HTML can do it.

## Tests

| File | What it checks |
| --- | --- |
| `page.spec.js` | Pictures of the demo page and of each catalogue section, also right to left; sideways scrolling, axe, text contrast |
| `focus.spec.js` | Focus is visible on every control |
| `modes.spec.js` | Forced colours, more contrast, print; the dialog |
| `usability.spec.js` | Large text, long words, 44px targets, states without colour, lines across the paper |
| `surfaces.spec.js` | Text contrast on every paper |
| `button.spec.js` | Buttons with any brand colour, paper and state; popovers |
| `navigation.spec.js` | What opens above the page, and the contents and code of the catalogue |
| `demo.spec.js` | The demo by keyboard, from a mistake in an invoice to undo |
| `script.spec.js` | The optional script by keyboard: every part, elements added later, `stop()`, its size |
| `consumer.spec.js` | A user's own Tailwind build: class order, prefix, unused components; every class is in the documents |
| `frameworks.spec.js` | React, Vue and Svelte look like plain HTML |

`consumer.spec.js` and most of `usability.spec.js` run in Chromium only, and `modes.spec.js` not in Safari. The others run in all three browsers.

Text contrast is measured in the box around each line. Something in the colour of the text that reaches into that box, such as its own frame, counts as paper, and the box of rotated text is larger than the text. Give such text more room.

For a fix, first make a test fail, usually by extending one that exists.

```sh
npm test -- focus.spec.js          # one file
npm test -- -g "44px"              # tests whose name matches
npm test -- --project=firefox      # one project; playwright.config.js lists them
```

The tests build the demo first and serve it on port 4179. If another program or checkout uses it: `PORT=4200 npm test`.

### Reference pictures

The pictures that the tests compare with are in `tests/screenshots/`. They are not in git, because they are large and differ per system. Make yours before your first change.

When a picture differs, look at the `-expected`, `-actual` and `-diff` images in `test-results/`. If the difference is what you wanted, update only that part, for example `npm test -- page.spec.js --project=firefox --update-snapshots`. Without a filter, every difference is accepted, also the ones you did not mean. Reviewers do not have your pictures, so put before and after pictures in the pull request.

A push or pull request also runs the tests on Linux, without comparing pictures.

## Decisions

Talk about a change in an issue or in the pull request. When it settles how something works, add a short part to [docs/decisions.md](docs/decisions.md): what was chosen, what was tried first and why it was dropped.

## Commits and language

- One goal per commit. Do not mix a refactor with a change in behaviour.
- The first line follows [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), `type(scope): description`: `fix(input): show the focus frame on a date field in Safari`. The description is imperative, in lower case and without a full stop. If the reason is not obvious, add it in the body.
- The type is `feat` for something new, `fix` for a repair, or `docs`, `test`, `refactor`, `perf`, `build`, `ci` or `chore`. The scope is the component or the part, such as `tabs`, `script`, `demo` or `readme`. A change that breaks the pages of others has `!` before the colon.
- No attribution lines.
- Write everything in English: code, comments, documents, commits, issues, and the text of the catalogue. The catalogue tells about one small Indonesian shop that sends invoices, so the names and the amounts are Indonesian: Toko Sinar, Rp1.250.000.
