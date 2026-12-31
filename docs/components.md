<!-- Made by `npm run docs` from demo/components.html. Change it there. -->

# Components

A picture and the HTML of every example in the catalogue. [Classes](classes.md) says what each class goes on and what it needs.

## Paper

### Sheets

Put `tp-ground` on the body and everything else on sheets. Tear the sides where a sheet ends. A sheet has no padding: give it at least as much as the tear is deep (18px), on phones in px, because rem grows with the text.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/sheets-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/sheets.webp" alt="Sheets">
</picture>

```html
<!-- Sheets -->
<div class="tp-paper tp-torn p-[28px]">
  <h3 class="tp-heading text-xl">Torn all round</h3>
  <p class="mt-2">For most sheets.</p>
</div>
<div class="tp-paper tp-torn-b p-[28px]">
  <h3 class="tp-heading text-xl">Torn below</h3>
  <p class="mt-2">For a strip that comes from the edge of the screen.</p>
</div>
<div class="tp-paper tp-torn tp-torn-[28px] tp-crumple-70 p-[36px]">
  <h3 class="tp-heading text-xl">Rougher</h3>
  <p class="mt-2">A deeper tear and stronger folds. Dark text needs 70 or less.</p>
</div>
```

[Classes](classes.md): `tp-paper` `tp-torn` `tp-heading` `tp-torn-b` `tp-crumple-70`

### Coloured sheets

For the one thing on a page that must be seen. On pink, blue and yellow, text, links and buttons stay readable. For any other colour use `tp-paper-*`: text, links and hints on it turn black or white, whichever is readable. Black text also needs `tp-crumple-45`, because dark mode makes folds stronger. `bg-*` is wrong here: it shows as a rectangle behind the torn edge.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/colours-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/colours.webp" alt="Coloured sheets">
</picture>

```html
<!-- Coloured sheets -->
<div class="tp-paper tp-stock-pink tp-torn p-[28px]">
  <h3 class="tp-heading text-xl">Two invoices are overdue</h3>
  <p class="tp-hint mt-1">The oldest one by 12 days.</p>
  <div class="mt-4 flex flex-wrap gap-4"><button class="tp-btn">Send reminders</button><a class="tp-btn tp-btn-ghost" href="#tables">Show them</a></div>
</div>
<div class="tp-paper tp-stock-blue tp-torn p-[28px]">
  <h3 class="tp-heading text-xl">New: pay by QRIS</h3>
  <label class="tp-choice"><input class="tp-check" type="checkbox" checked /> Put the code on every invoice</label>
  <div class="mt-2 flex flex-wrap gap-4"><button class="tp-btn">Save</button><a class="tp-btn tp-btn-ghost" href="#switches">All settings</a></div>
</div>
<div class="tp-paper tp-stock-yellow tp-torn p-[28px]">
  <h3 class="tp-heading text-xl">Rp5.645.500 this month</h3>
  <label class="tp-choice"><input class="tp-check" type="checkbox" /> Mail me this every Monday</label>
  <div class="mt-2 flex flex-wrap gap-4"><button class="tp-btn">Save</button><a class="tp-btn tp-btn-ghost" href="#tables">Show invoices</a></div>
</div>
<div class="tp-paper tp-paper-emerald-200 tp-crumple-45 tp-torn p-[28px]">
  <h3 class="tp-heading text-xl">All paid up</h3>
  <p class="mt-2">Any colour of Tailwind or your own.</p>
</div>
```

[Classes](classes.md): `tp-paper` `tp-stock-pink` `tp-torn` `tp-heading` `tp-hint` `tp-btn` `tp-btn-ghost` `tp-stock-blue` `tp-choice` `tp-check` `tp-stock-yellow` `tp-paper-emerald-200` `tp-crumple-45`

### Dividers

A crease separates. A perforation comes before a part that can be torn off, such as a total.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/dividers-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/dividers.webp" alt="Dividers">
</picture>

```html
<!-- Dividers -->
<p class="flex flex-wrap justify-between"><span>Rice, 2 sacks of 25 kg</span><span>Rp760.000</span></p>
<hr class="tp-crease my-4" />
<p class="flex flex-wrap justify-between"><span>Cooking oil, 1 box</span><span>Rp310.000</span></p>
<hr class="tp-perforation my-6" />
<p class="flex flex-wrap items-baseline justify-between"><strong>Total</strong><span class="tp-heading text-2xl sm:text-3xl">Rp1.070.000</span></p>
```

[Classes](classes.md): `tp-crease` `tp-perforation` `tp-heading`

## Actions

### Buttons

One `tp-btn-primary` in a view, and `tp-btn-danger` only for what cannot be undone. A busy button can still be pressed: ignore the second press in your code.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/buttons-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/buttons.webp" alt="Buttons">
</picture>

```html
<!-- Looks -->
<button class="tp-btn tp-btn-primary">Save</button>
<button class="tp-btn">Cancel</button>
<button class="tp-btn tp-btn-danger">Delete</button>
<a class="tp-btn tp-btn-ghost" href="#tables">Show invoices</a>
<button class="tp-btn tp-btn-icon" aria-label="Close">✕</button>

<!-- Sizes -->
<button class="tp-btn tp-btn-sm">Small</button>
<button class="tp-btn">Normal</button>
<button class="tp-btn tp-btn-lg">Large</button>
<button class="tp-btn tp-btn-icon tp-btn-sm" aria-label="Close, small">✕</button>
<button class="tp-btn tp-btn-icon tp-btn-lg" aria-label="Close, large">✕</button>

<!-- Switched on, busy, disabled -->
<button class="tp-btn" aria-pressed="true">Only overdue</button>
<button class="tp-btn tp-btn-primary" aria-busy="true">Saving</button>
<button class="tp-btn" disabled>Send</button>
<a class="tp-btn" role="link" aria-disabled="true">Next page</a>
```

[Classes](classes.md): `tp-btn` `tp-btn-primary` `tp-btn-danger` `tp-btn-ghost` `tp-btn-icon` `tp-btn-sm` `tp-btn-lg`

### Button groups

Buttons that belong together, as one strip. To choose one of them, use radio buttons inside the labels. Buttons that switch on and off get `aria-pressed`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/button-groups-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/button-groups.webp" alt="Button groups">
</picture>

```html
<!-- Choose one -->
<fieldset class="tp-field">
  <legend class="tp-label">Show invoices per</legend>
  <div class="tp-group max-sm:*:tp-btn-sm">
    <label class="tp-btn"><input type="radio" name="period" /> Day</label>
    <label class="tp-btn"><input type="radio" name="period" checked /> Week</label>
    <label class="tp-btn"><input type="radio" name="period" /> Month</label>
    <label class="tp-btn"><input type="radio" name="period" disabled /> Year</label>
  </div>
</fieldset>

<!-- Switch on and off, and actions -->
<div class="tp-group" role="group" aria-label="Text style">
  <button class="tp-btn tp-btn-sm" aria-pressed="true">Bold</button>
  <button class="tp-btn tp-btn-sm" aria-pressed="false">Italic</button>
  <button class="tp-btn tp-btn-sm" aria-pressed="false" disabled>Strike</button>
</div>
<div class="tp-group" role="group" aria-label="This invoice">
  <button class="tp-btn tp-btn-primary">Save</button>
  <button class="tp-btn tp-btn-primary tp-btn-icon" aria-label="Other ways to save">▾</button>
</div>
```

[Classes](classes.md): `tp-field` `tp-label` `tp-group` `tp-btn-sm` `tp-btn` `tp-btn-primary` `tp-btn-icon`

### Links

A link in a text, in the ink that is readable on its paper. A link goes somewhere; for something that happens use a button, if need be a `tp-btn-ghost`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/links-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/links.webp" alt="Links">
</picture>

```html
<!-- Links -->
<p>This invoice has been waiting for <a class="tp-link" href="#links">approval by Rani Oktavia of the finance department</a> since yesterday.</p>
<p>The receipt comes after the payment. <a class="tp-link" role="link" aria-disabled="true">Get the receipt</a></p>
<div class="tp-alert tp-tone-warning">The address is not complete. <a class="tp-link" href="#fields">Complete the address</a></div>
<div class="tp-paper tp-stock-pink tp-torn p-[28px]">Due tomorrow. <a class="tp-link" href="#toasts">Send a reminder</a></div>
```

[Classes](classes.md): `tp-link` `tp-alert` `tp-tone-warning` `tp-paper` `tp-stock-pink` `tp-torn`

## Forms

### Fields

A control with its label, a hint and what is wrong with it. Name the hint and the message in `aria-describedby`, or a screen reader does not read them. A placeholder is an example, never the label.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/fields-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/fields.webp" alt="Fields">
</picture>

```html
<!-- Hint, error, warning, success -->
<div class="tp-field">
  <label class="tp-label" for="name">Name</label>
  <input class="tp-input" id="name" value="Ilham Baskara" aria-describedby="name-hint" />
  <p class="tp-hint" id="name-hint">As on the identity card.</p>
</div>
<div class="tp-field">
  <label class="tp-label" for="account">Account number</label>
  <input class="tp-input" id="account" value="0O1l 8820" aria-invalid="true" aria-describedby="account-error" />
  <p class="tp-error" id="account-error">Use digits only, 10 in total.</p>
</div>
<div class="tp-field">
  <label class="tp-label" for="email">Email</label>
  <input class="tp-input" id="email" type="email" value="ilham@gmial.com" aria-describedby="email-warning" />
  <p class="tp-warning" id="email-warning">Did you mean gmail.com?</p>
</div>
<div class="tp-field">
  <label class="tp-label" for="promo">Discount code</label>
  <input class="tp-input" id="promo" value="SAVE10" aria-describedby="promo-success" />
  <p class="tp-success" id="promo-success">Accepted: Rp10.000 off.</p>
</div>

<!-- A list, a text, read-only, disabled -->
<div class="tp-field">
  <label class="tp-label" for="select">Pay by</label>
  <select class="tp-input" id="select">
    <option>Bank transfer to the virtual account of the shop</option>
    <option>Cash</option>
  </select>
</div>
<div class="tp-field">
  <label class="tp-label" for="note">Note on the invoice</label>
  <textarea class="tp-input" id="note" rows="3">Collected by the customer.</textarea>
</div>
<div class="tp-field">
  <label class="tp-label" for="readonly">Customer code</label>
  <input class="tp-input" id="readonly" value="CUS-0118" readonly />
</div>
<div class="tp-field">
  <label class="tp-label" for="disabled">Tax number, not available yet</label>
  <input class="tp-input" id="disabled" disabled />
</div>

<!-- Checked by the browser -->
<div class="tp-field">
  <label class="tp-label" for="company">Company</label>
  <input class="peer tp-input" id="company" required aria-describedby="company-error" />
  <p class="tp-error peer-not-user-invalid:hidden" id="company-error">Write the name of the company.</p>
</div>
```

[Classes](classes.md): `tp-field` `tp-label` `tp-input` `tp-hint` `tp-error` `tp-warning` `tp-success`

### Input groups and sizes

An input and what belongs to it, in one hole. A phone number keeps `dir="ltr"` on an Arabic page. Name the unit in `aria-describedby` too, so that a screen reader says “Price, 1.250.000, Rp”. The small and the large size are as high as the buttons of that size.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/input-groups-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/input-groups.webp" alt="Input groups and sizes">
</picture>

```html
<!-- Units and buttons -->
<div class="tp-field">
  <label class="tp-label" for="price">Price</label>
  <div class="tp-input tp-input-group">
    <span id="price-unit">Rp</span>
    <input id="price" inputmode="numeric" value="1.250.000" aria-describedby="price-unit" />
  </div>
</div>
<div class="tp-field">
  <label class="tp-label" for="weight">Weight</label>
  <div class="tp-input tp-input-group">
    <input id="weight" type="number" value="25" aria-describedby="weight-unit" />
    <span id="weight-unit">kg</span>
  </div>
</div>
<div class="tp-field">
  <label class="tp-label" for="voucher">Voucher</label>
  <div class="tp-input tp-input-group">
    <input id="voucher" placeholder="Example: SAVE10" />
    <button class="tp-btn tp-btn-sm">Use</button>
  </div>
</div>
<div class="tp-field">
  <label class="tp-label" for="fee">Delivery</label>
  <div class="tp-input tp-input-group">
    <span id="fee-unit">Rp</span>
    <input id="fee" value="five thousand" aria-invalid="true" aria-describedby="fee-unit fee-error" />
  </div>
  <p class="tp-error" id="fee-error">Write it in digits, such as 5.000.</p>
</div>

<!-- A choice before the input -->
<div class="tp-field">
  <label class="tp-label" for="phone">Phone</label>
  <div class="tp-input tp-input-group" dir="ltr">
    <select aria-label="Country code"><option>+62</option><option>+49</option></select>
    <input id="phone" type="tel" value="812 3456 7890" />
  </div>
</div>

<!-- Small -->
<input class="tp-input tp-input-sm w-44" aria-label="Find an invoice" value="INV-2041" />
<select class="tp-input tp-input-sm w-36" aria-label="Status"><option>Paid</option><option>Waiting</option></select>
<button class="tp-btn tp-btn-sm">Find</button>
```

[Classes](classes.md): `tp-field` `tp-label` `tp-input` `tp-input-group` `tp-btn` `tp-btn-sm` `tp-error` `tp-input-sm`

### A list to search in

For more than about 15 choices; for fewer a `<select>` is quicker. `data-tp="combobox"` on the field opens the list under it and shows what fits while people type. Any other text is allowed too; `docs/script.md` shows the few lines that allow only what is in the list. Without the script it is a plain field.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/combobox-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/combobox.webp" alt="A list to search in">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/combobox-open-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/combobox-open.webp" alt="A list to search in, opened">
</picture>

```html
<!-- Any text, with suggestions -->
<div class="tp-field">
  <label class="tp-label" for="city">City</label>
  <input class="tp-input" id="city" name="city" autocomplete="off" data-tp="combobox" aria-controls="cities" />
  <div class="tp-paper tp-torn tp-popover p-[20px]" popover="manual">
    <ul class="tp-menu" id="cities" aria-label="Cities">
      <li class="tp-menu-item">Bandung</li>
      <li class="tp-menu-item">Banjarmasin</li>
      <li class="tp-menu-item">Denpasar</li>
      <li class="tp-menu-item">Jakarta</li>
      <li class="tp-menu-item">Makassar</li>
      <li class="tp-menu-item">Medan</li>
      <li class="tp-menu-item">Semarang</li>
      <li class="tp-menu-item">Surabaya</li>
      <li class="tp-menu-item">Yogyakarta</li>
    </ul>
    <p class="px-[18px] py-2" data-tp="empty">No city has that in its name.</p>
    <p class="sr-only" role="status"><span data-tp="count"></span> found</p>
  </div>
</div>

<!-- Only from the list, with a code for the app -->
<div class="tp-field">
  <label class="tp-label" for="buyer">Customer</label>
  <input class="peer tp-input" id="buyer" name="buyer" autocomplete="off" required data-tp="combobox" aria-controls="buyers" aria-describedby="buyer-error" />
  <p class="tp-error peer-not-user-invalid:hidden" id="buyer-error">Choose a customer from the list.</p>
  <div class="tp-paper tp-torn tp-popover p-[20px]" popover="manual">
    <ul class="tp-menu" id="buyers" aria-label="Customers">
      <li class="tp-menu-item flex-wrap gap-y-0" data-value="CUS-0118"><span data-tp="text">Ilham Baskara</span> <span class="ms-auto text-sm">CUS-0118</span></li>
      <li class="tp-menu-item flex-wrap gap-y-0" data-value="CUS-0121"><span data-tp="text">Rani Wijaya</span> <span class="ms-auto text-sm">CUS-0121</span></li>
      <li class="tp-menu-item flex-wrap gap-y-0" data-value="CUS-0140" aria-disabled="true"><span data-tp="text">Toko Lama</span> <span class="ms-auto text-sm">closed</span></li>
    </ul>
    <p class="px-[18px] py-2" data-tp="empty">No customer has that name or code.</p>
    <p class="sr-only" role="status"><span data-tp="count"></span> found</p>
  </div>
</div>
```

[Classes](classes.md): `tp-field` `tp-label` `tp-input` `tp-paper` `tp-torn` `tp-popover` `tp-menu` `tp-menu-item` `tp-error`

### One-time code

A code from an SMS, in one input, so that pasting and the suggestion of the phone work. For another length change both `maxlength` and `--tp-length`. The cells get smaller on a phone, but not in a narrow column: there six digits need 295px.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/codes-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/codes.webp" alt="One-time code">
</picture>

```html
<!-- Codes -->
<div class="tp-field">
  <label class="tp-label" for="code">Code from the SMS, 6 digits</label>
  <input class="tp-input tp-otp" id="code" autocomplete="one-time-code" inputmode="numeric" maxlength="6" value="408" />
</div>
<div class="tp-field">
  <label class="tp-label" for="pin">PIN, 4 digits</label>
  <input class="tp-input tp-otp" id="pin" type="password" inputmode="numeric" maxlength="4" style="--tp-length: 4" value="1234" />
</div>
```

[Classes](classes.md): `tp-field` `tp-label` `tp-input` `tp-otp`

### Checkboxes and radio buttons

The label around the control makes the whole row clickable and 44px high. Radio buttons need a `<fieldset>` with a `<legend>`, or a screen reader reads the answers without the question.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/choices-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/choices.webp" alt="Checkboxes and radio buttons">
</picture>

```html
<!-- Checkbox, radio buttons -->
<label class="tp-choice"><input class="tp-check" type="checkbox" checked /> Send a copy by email</label>
<fieldset class="tp-field mt-3">
  <legend class="tp-label">Payment due in</legend>
  <div class="flex flex-wrap gap-x-6">
    <label class="tp-choice"><input class="tp-check" type="radio" name="due" checked /> 14 days</label>
    <label class="tp-choice"><input class="tp-check" type="radio" name="due" /> 30 days</label>
    <label class="tp-choice"><input class="tp-check" type="radio" name="due" disabled /> 60 days</label>
  </div>
</fieldset>

<!-- Wrong -->
<fieldset class="tp-field" role="radiogroup" aria-invalid="true" aria-describedby="send-error">
  <legend class="tp-label">Delivery</legend>
  <div class="flex flex-wrap gap-x-6">
    <label class="tp-choice"><input class="tp-check" type="radio" name="send" checked /> Bring it</label>
    <label class="tp-choice"><input class="tp-check" type="radio" name="send" /> They collect it</label>
  </div>
  <p class="tp-error" id="send-error">Nobody drives on a Sunday. Let them collect it.</p>
</fieldset>
```

[Classes](classes.md): `tp-choice` `tp-check` `tp-field` `tp-label` `tp-error`

### Switches

For what takes effect at once, such as a setting. In a form with a save button use a checkbox.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/switches-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/switches.webp" alt="Switches">
</picture>

```html
<!-- Switches -->
<label class="tp-choice"><input class="tp-switch" type="checkbox" role="switch" checked /> Accept QRIS</label>
<label class="tp-choice"><input class="tp-switch" type="checkbox" role="switch" /> Send reminders</label>
<label class="tp-choice"><input class="tp-switch" type="checkbox" role="switch" disabled /> Work offline</label>
```

[Classes](classes.md): `tp-choice` `tp-switch`

### Sliders

For a rough amount; for an exact one use a number input. `data-tp="slider"` lets the script fill the slot up to the scrap. Without the script, set `--tp-value` yourself.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/sliders-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/sliders.webp" alt="Sliders">
</picture>

```html
<!-- Slider -->
<div class="tp-field">
  <div class="flex justify-between"><label class="tp-label" for="discount">Discount</label><output id="percent" for="discount">60%</output></div>
  <input class="tp-slider" data-tp="slider" id="discount" type="range" value="60" style="--tp-value: 60%" oninput="document.getElementById('percent').value = this.value + '%'" />
</div>
```

[Classes](classes.md): `tp-field` `tp-label` `tp-slider`

## Messages

### Badges

The status of one thing in a word or two. The word has to say it: not everyone sees the colour.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/badges-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/badges.webp" alt="Badges">
</picture>

```html
<!-- Badges -->
<span class="tp-badge">Draft</span>
<span class="tp-badge tp-tone-info">New</span>
<span class="tp-badge tp-tone-success">Paid</span>
<span class="tp-badge tp-tone-warning">Waiting</span>
<span class="tp-badge tp-tone-danger">Failed</span>
```

[Classes](classes.md): `tp-badge` `tp-tone-info` `tp-tone-success` `tp-tone-warning` `tp-tone-danger`

### Alerts

A message that stays in the page. Say what happened and what to do now. `role="alert"` is only for one that appears later, because it interrupts a screen reader. A button with an `aria-label` right inside the alert goes to the corner; the script closes the alert.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/alerts-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/alerts.webp" alt="Alerts">
</picture>

```html
<!-- Alerts -->
<div class="tp-alert tp-tone-danger" role="alert"><strong>Not sent.</strong> The address keuangan.pusat@tokosinarabadisejahtera.co.id was refused. <a class="tp-link" href="#fields">Correct the address</a></div>
<div class="tp-alert tp-tone-warning">
  <h3 class="font-bold">Three invoices are unpaid</h3>
  <p>They are more than 14 days late.</p>
  <div class="mt-3 flex flex-wrap gap-3">
    <button class="tp-btn tp-btn-sm">Send a reminder</button>
    <a class="tp-btn tp-btn-sm tp-btn-ghost" href="#tables">Show them</a>
  </div>
  <button class="tp-btn tp-btn-ghost tp-btn-icon tp-btn-sm" data-tp="dismiss" aria-label="Close message">✕</button>
</div>
```

[Classes](classes.md): `tp-alert` `tp-tone-danger` `tp-link` `tp-tone-warning` `tp-btn` `tp-btn-sm` `tp-btn-ghost` `tp-btn-icon`

### Toasts

A short note about what just happened, at the edge of the screen. It goes after 8 seconds, or stays until it is closed if it has a button. Never put something in it that people have to read. It needs the script: the page holds one hidden note, and `toast()` from `torn-paper-css/script` copies it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/toasts-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/toasts.webp" alt="Toasts">
</picture>

```html
<!-- Try it -->
<!-- For an onclick in HTML, in a module script: import { toast } from 'torn-paper-css/script', then window.toast = toast. Without a bundler, import from the path of the file: see script.md -->
<button class="tp-btn" onclick="toast('Invoice INV-2043 is saved', { tone: 'success' })">Save the invoice</button>
<button class="tp-btn" onclick="toast('Invoice INV-2043 is deleted', { action: { label: 'Undo', onClick() { toast('INV-2043 is back') } } })">Delete it</button>

<!-- Once in the page -->
<div class="tp-toasts" data-tp="toasts" popover="manual" role="status" aria-atomic="false">
  <div class="tp-alert tp-toast" data-tp="toast" hidden>
    <p data-tp="text"></p>
    <button class="tp-btn tp-btn-sm" data-tp="action"></button>
    <button class="tp-btn tp-btn-ghost tp-btn-sm tp-btn-icon" data-tp="dismiss" aria-label="Close">✕</button>
  </div>
</div>
```

[Classes](classes.md): `tp-btn` `tp-toasts` `tp-alert` `tp-toast` `tp-btn-sm` `tp-btn-ghost` `tp-btn-icon`

### Progress

How far something is, also in words. Without a `value` holes run along the strip: it is busy, and nobody knows for how long. The small scrap, `tp-spinner`, goes in a line of text.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/progress-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/progress.webp" alt="Progress">
</picture>

```html
<!-- Progress -->
<div>
  <p class="flex flex-wrap justify-between"><label class="font-bold" for="upload">Uploading invoices</label><span>12 of 40</span></p>
  <progress class="tp-progress mt-1" id="upload" value="12" max="40">12 of 40</progress>
</div>
<div>
  <label class="font-bold" for="bank">Waiting for the bank</label>
  <progress class="tp-progress mt-1" id="bank">Waiting</progress>
</div>
<p role="status"><span class="tp-spinner"></span> Loading invoices</p>
```

[Classes](classes.md): `tp-progress` `tp-spinner`

### Skeletons

Blank strips where something is still loading. Give them the size of what comes, or the page jumps, and `aria-busy="true"` to the region around them.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/skeletons-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/skeletons.webp" alt="Skeletons">
</picture>

```html
<!-- Skeletons -->
<div class="flex gap-4" role="region" aria-label="Customer" aria-busy="true">
  <span class="tp-skeleton size-12 flex-none"></span>
  <div class="grid flex-1 gap-2">
    <span class="tp-skeleton w-1/2"></span>
    <span class="tp-skeleton"></span>
    <span class="tp-skeleton w-4/5"></span>
  </div>
</div>
```

[Classes](classes.md): `tp-skeleton`

## Content

### Tables

On a sheet, never on the ground. On a small screen it scrolls inside `tp-table-scroll`, which needs `tabindex="0"`, a role and a name, or people cannot scroll it with the keyboard.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/tables-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/tables.webp" alt="Tables">
</picture>

```html
<!-- Table that scrolls -->
<div class="tp-table-scroll" tabindex="0" role="region" aria-label="Invoices">
  <table class="tp-table min-w-160">
    <thead>
      <tr><th><span class="sr-only">Chosen</span></th><th>Invoice</th><th>Customer</th><th>Status</th><th class="text-end">Amount</th></tr>
    </thead>
    <tbody>
      <tr><td><label class="tp-choice -mx-2 max-w-none px-2"><input class="tp-check" type="checkbox" /><span class="sr-only">INV-2041</span></label></td><td>INV-2041</td><td>Ilham Baskara</td><td><span class="tp-badge tp-tone-success">Paid</span></td><td class="text-end">Rp1.250.000</td></tr>
      <tr aria-selected="true"><td><label class="tp-choice -mx-2 max-w-none px-2"><input class="tp-check" type="checkbox" checked /><span class="sr-only">INV-2042</span></label></td><td>INV-2042</td><td>Toko Sinar</td><td><span class="tp-badge tp-tone-warning">Waiting</span></td><td class="text-end">Rp480.000</td></tr>
      <tr><td><label class="tp-choice -mx-2 max-w-none px-2"><input class="tp-check" type="checkbox" /><span class="sr-only">INV-2043</span></label></td><td>INV-2043</td><td>Rani Oktavia</td><td><span class="tp-badge tp-tone-danger">Failed</span></td><td class="text-end">Rp3.915.500</td></tr>
    </tbody>
  </table>
</div>
```

[Classes](classes.md): `tp-table-scroll` `tp-table` `tp-choice` `tp-check` `tp-badge` `tp-tone-success` `tp-tone-warning` `tp-tone-danger`

### Sorted and stacked tables

With `max-sm:tp-table-stack` every row is a small receipt on a phone. A cell with a `data-label` gets a line with that name; cells without one share the first line, such as a checkbox, a number and a menu. Only headings that people can press stay. The sorting is your code: put `aria-sort` on the column that you sorted by.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/stacked-tables-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/stacked-tables.webp" alt="Sorted and stacked tables">
</picture>

```html
<!-- Dense, sorted, receipts on a phone -->
<table class="tp-table tp-table-sm max-sm:tp-table-stack">
  <caption class="sr-only">Invoices of December</caption>
  <thead>
    <tr>
      <th scope="col" aria-sort="descending"><button>Invoice</button></th>
      <th scope="col"><button>Customer</button></th>
      <th scope="col">Status</th>
      <th scope="col" class="text-end" aria-sort="none"><button class="justify-end">Amount</button></th>
    </tr>
  </thead>
  <tbody>
    <tr><td class="font-bold">INV-2043</td><td data-label="Customer">Rani Oktavia</td><td class="max-sm:ms-auto"><span class="tp-badge tp-tone-danger">Failed</span></td><td data-label="Amount" class="text-end">Rp3.915.500</td></tr>
    <tr aria-selected="true"><td class="font-bold">INV-2042</td><td data-label="Customer">Toko Sinar Abadi Sejahtera Bersama</td><td class="max-sm:ms-auto"><span class="tp-badge tp-tone-warning">Waiting</span></td><td data-label="Amount" class="text-end">Rp480.000</td></tr>
    <tr><td class="font-bold">INV-2041</td><td data-label="Customer">Ilham Baskara</td><td class="max-sm:ms-auto"><span class="tp-badge tp-tone-success">Paid</span></td><td data-label="Amount" class="text-end">Rp1.250.000</td></tr>
  </tbody>
  <tfoot>
    <tr><th scope="row" colspan="3">Total</th><td class="text-end">Rp5.645.500</td></tr>
  </tfoot>
</table>

<!-- Without rows -->
<table class="tp-table max-sm:tp-table-stack">
  <caption class="sr-only">Invoices that failed</caption>
  <thead>
    <tr><th scope="col">Invoice</th><th scope="col">Customer</th><th scope="col">Amount</th></tr>
  </thead>
  <tbody>
    <tr>
      <td class="tp-table-empty" colspan="3">
        <p>No invoice has failed.</p>
        <button class="tp-btn tp-btn-sm mt-3">New invoice</button>
      </td>
    </tr>
  </tbody>
</table>
```

[Classes](classes.md): `tp-table` `tp-table-sm` `tp-table-stack` `tp-badge` `tp-tone-danger` `tp-tone-warning` `tp-tone-success` `tp-table-empty` `tp-btn` `tp-btn-sm`

### Lists

Rows with a crease between them. A `<dl>` is a receipt, the word on the left and the value on the right; put a `<div>` around every pair.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/lists-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/lists.webp" alt="Lists">
</picture>

```html
<!-- Lists -->
<dl class="tp-list">
  <div><dt>Subtotal</dt><dd>Rp1.070.000</dd></div>
  <div><dt>Delivery</dt><dd>Rp180.000</dd></div>
  <div><dt>Send to</dt><dd>Jalan Kebon Jeruk Raya 27, Jakarta Barat</dd></div>
</dl>
<div>
  <ul class="tp-list">
    <li>Rice, 25 kg</li>
    <li class="flex items-center gap-3"><span class="tp-avatar size-9 text-sm" aria-hidden="true">TS</span> Toko Sinar</li>
  </ul>
  <ol class="tp-list mt-5" start="9">
    <li>Fill in the address.</li>
    <li>Check the amount, then send the invoice to the address on file.</li>
  </ol>
</div>
```

[Classes](classes.md): `tp-list` `tp-avatar`

### Accordion

A `tp-fold` hides what not everyone needs to read. Put exactly one element after the `<summary>`. Folds with the same `name` close each other.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/accordion-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/accordion.webp" alt="Accordion">
</picture>

```html
<!-- One open at a time -->
<details class="tp-fold" name="help" open>
  <summary>When does the customer get a copy?</summary>
  <p>As soon as the payment is recorded, by email.</p>
</details>
<details class="tp-fold" name="help">
  <summary>Can I change an invoice?</summary>
  <div>
    <p>Yes, until it is paid.</p>
    <p class="mt-2">After that, make a new one and refund the first.</p>
  </div>
</details>
```

[Classes](classes.md): `tp-fold`

### Avatars

A photo, or two letters. Set the size with `size-*`. If the name is written next to it, use `alt=""` or `aria-hidden="true"`, or it is read twice.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/avatars-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/avatars.webp" alt="Avatars">
</picture>

```html
<!-- Avatars -->
<span class="tp-avatar"><img src="…" alt="Ilham Baskara" /></span>
<span class="tp-avatar" role="img" aria-label="Toko Sinar">TS</span>
<span class="tp-avatar tp-tone-warning size-9 text-sm" role="img" aria-label="Dewi Lestari">DL</span>
<span class="tp-avatar tp-stock-pink size-20 text-2xl" role="img" aria-label="Agus Wibowo">AW</span>
```

[Classes](classes.md): `tp-avatar` `tp-tone-warning` `tp-stock-pink`

### Keyboard keys

One `<kbd>` for every key.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/keys-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/keys.webp" alt="Keyboard keys">
</picture>

```html
<!-- Keys -->
Press <kbd class="tp-kbd">Ctrl</kbd> <kbd class="tp-kbd">K</kbd> to find an invoice and <kbd class="tp-kbd">Esc</kbd> to close.
```

[Classes](classes.md): `tp-kbd`

### Text from an editor

One class around HTML that you do not write yourself, such as Markdown. It styles plain elements only, so a button in the text stays a button. Give the sheet `tp-crumple-15`: strong folds make long text tiring.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/prose-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/prose.webp" alt="Text from an editor">
</picture>

```html
<!-- Text from an editor -->
<div class="tp-prose">
  <p>An invoice proves that the goods were handed over. Read <a href="#fields">how to fill one in</a> first.</p>
  <h3>What it must say</h3>
  <ul>
    <li>The name and address of the customer</li>
    <li>
      The goods, with
      <ul>
        <li>how many</li>
        <li>the price of one</li>
      </ul>
    </li>
  </ul>
  <blockquote><p>A tidy invoice is paid sooner.</p></blockquote>
  <h3>Numbers</h3>
  <ol>
    <li>Start with <code>INV-</code>, then four digits.</li>
    <li>Never use a number twice.</li>
  </ol>
  <table>
    <thead><tr><th>Goods</th><th>Quantity</th><th align="right">Price of one</th></tr></thead>
    <tbody>
      <tr><td>Rice, 25 kg</td><td>2 sacks</td><td align="right">Rp320.000</td></tr>
      <tr><td>Olive oil, 1 l</td><td>12 bottles</td><td align="right">Rp145.000</td></tr>
    </tbody>
  </table>
  <pre tabindex="0" role="region" aria-label="Example command"><code>invoice new --customer CUS-0118 --amount 1250000 --days 14 --send --copy-to finance</code></pre>
  <hr />
  <p>Ready? <a class="tp-btn tp-btn-sm" href="#prose">New invoice</a></p>
</div>
```

[Classes](classes.md): `tp-prose` `tp-btn` `tp-btn-sm`

### Calendar

With the script, a month that writes the chosen day in a date field. The field stays the real one: people can type in it, it checks `min` and `max`, and the form sends it. Take it where people compare days: which weekday, which week, which period. For a date they know by heart, such as a birthday, a plain `<input type="date">` is better, and on a phone the picker of the system is: add `pointer-coarse:hidden` to the button to leave only that one there.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/calendar-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/calendar.webp" alt="Calendar">
</picture>

```html
<!-- A day, from a field -->
<div class="tp-field">
  <label class="tp-label" for="due">Due date</label>
  <div class="tp-input tp-input-group">
    <input id="due" name="due" type="date" min="2026-12-01" aria-describedby="due-hint" />
    <button class="tp-btn tp-btn-sm tp-btn-icon" type="button" popovertarget="due-days" aria-label="Choose the due date" hidden>▾</button>
  </div>
  <p class="tp-hint" id="due-hint">Not on a Sunday, and not on 25 December.</p>
</div>
<div class="tp-paper tp-torn tp-popover w-88 px-[18px] py-6" id="due-days" role="dialog" aria-label="Due date" popover>
  <table class="tp-calendar" data-tp="calendar" aria-controls="due" data-closed="7 2026-12-25">
    <caption>
      <div>
        <span data-tp="month" aria-live="polite"></span>
        <button class="tp-btn tp-btn-sm tp-btn-icon" type="button" data-tp="previous" aria-label="Previous month">‹</button>
        <button class="tp-btn tp-btn-sm tp-btn-icon" type="button" data-tp="next" aria-label="Next month">›</button>
      </div>
    </caption>
  </table>
</div>

<!-- A period, on the page -->
<div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
  <div class="tp-field">
    <label class="tp-label" for="from">Invoices from</label>
    <input class="tp-input" id="from" name="from" type="date" value="2026-06-09" />
  </div>
  <div class="tp-field">
    <label class="tp-label" for="to">Up to and including</label>
    <input class="tp-input" id="to" name="to" type="date" value="2026-06-17" />
  </div>
</div>
<table class="tp-calendar mt-5" data-tp="calendar" aria-controls="from to" hidden>
  <caption>
    <div>
      <span data-tp="month" aria-live="polite"></span>
      <button class="tp-btn tp-btn-sm tp-btn-icon" type="button" data-tp="previous" aria-label="Previous month">‹</button>
      <button class="tp-btn tp-btn-sm tp-btn-icon" type="button" data-tp="next" aria-label="Next month">›</button>
    </div>
  </caption>
</table>

<!-- Only the look, for another date script -->
<table class="tp-calendar" aria-labelledby="month">
  <caption>
    <div>
      <span id="month">December 2026</span>
      <button class="tp-btn tp-btn-sm tp-btn-icon" aria-label="Previous month">‹</button>
      <button class="tp-btn tp-btn-sm tp-btn-icon" aria-label="Next month">›</button>
    </div>
  </caption>
  <thead>
    <tr><th scope="col">Mon</th><th scope="col">Tue</th><th scope="col">Wed</th><th scope="col">Thu</th><th scope="col">Fri</th><th scope="col">Sat</th><th scope="col">Sun</th></tr>
  </thead>
  <tbody>
    <tr><td></td><td><button>1</button></td><td><button>2</button></td><td><button>3</button></td><td><button>4</button></td><td><button>5</button></td><td><button disabled>6</button></td></tr>
    <tr><td><button>7</button></td><td><button>8</button></td><td><button>9</button></td><td><button>10</button></td><td><button>11</button></td><td><button>12</button></td><td><button disabled>13</button></td></tr>
    <tr><td><button>14</button></td><td><button>15</button></td><td><button aria-pressed="true">16</button></td><td><button>17</button></td><td><button>18</button></td><td><button>19</button></td><td><button disabled>20</button></td></tr>
    <tr><td><button>21</button></td><td><button>22</button></td><td><button aria-current="date">23</button></td><td><button>24</button></td><td><button disabled>25</button></td><td><button>26</button></td><td><button disabled>27</button></td></tr>
    <tr><td><button>28</button></td><td><button>29</button></td><td><button>30</button></td><td><button>31</button></td><td></td><td></td><td></td></tr>
  </tbody>
</table>
```

[Classes](classes.md): `tp-field` `tp-label` `tp-input` `tp-input-group` `tp-btn` `tp-btn-sm` `tp-btn-icon` `tp-hint` `tp-paper` `tp-torn` `tp-popover` `tp-calendar`

### Carousel

Sheets side by side; one snaps into place. People swipe, scroll or use the arrow keys, so the list needs `tabindex="0"` and a name. The two buttons need the script, which also takes away their `hidden`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/carousel-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/carousel.webp" alt="Carousel">
</picture>

```html
<!-- Carousel -->
<div class="flex gap-3">
  <button class="tp-btn tp-btn-sm tp-btn-icon" data-tp="previous" aria-controls="plans" aria-label="Previous plan" hidden>‹</button>
  <button class="tp-btn tp-btn-sm tp-btn-icon" data-tp="next" aria-controls="plans" aria-label="Next plan" hidden>›</button>
</div>
<ul class="tp-carousel" data-tp="carousel" id="plans" tabindex="0" aria-label="Plans">
  <li class="tp-paper tp-torn p-[28px]">
    <h3 class="tp-heading text-xl">Stall</h3>
    <p class="mt-2">Up to 50 invoices a month, for one person.</p>
    <button class="tp-btn tp-btn-sm mt-4">Choose Stall</button>
  </li>
  <li class="tp-paper tp-torn tp-stock-yellow p-[28px]">
    <h3 class="tp-heading text-xl">Shop</h3>
    <p class="mt-2">Up to 500 invoices a month, for five people.</p>
    <button class="tp-btn tp-btn-sm mt-4">Choose Shop</button>
  </li>
  <li class="tp-paper tp-torn p-[28px]">
    <h3 class="tp-heading text-xl">Warehouse</h3>
    <p class="mt-2">As many invoices as you like, with stock.</p>
    <button class="tp-btn tp-btn-sm mt-4">Choose Warehouse</button>
  </li>
  <li class="tp-paper tp-torn tp-stock-blue p-[28px]">
    <h3 class="tp-heading text-xl">Factory</h3>
    <p class="mt-2">With deliveries and several branches.</p>
    <button class="tp-btn tp-btn-sm mt-4">Choose Factory</button>
  </li>
</ul>
```

[Classes](classes.md): `tp-btn` `tp-btn-sm` `tp-btn-icon` `tp-carousel` `tp-paper` `tp-torn` `tp-heading` `tp-stock-yellow` `tp-stock-blue`

## Navigation

### Navigation bar

The strip across the top of a page. Write the list once: from `md` it is a row on the strip, on a smaller screen it opens from the button. On another paper add a colour to the strip, not to the list.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/navigation-bar-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/navigation-bar.webp" alt="Navigation bar">
</picture>

```html
<!-- Navigation bar -->
<header class="tp-paper tp-torn-b px-[28px] pt-3 pb-7 sm:px-8">
  <nav class="tp-nav" aria-label="Main">
    <a class="tp-heading text-2xl" href="#navigation-bar">Nota Warung</a>
    <button class="tp-btn tp-btn-sm" popovertarget="nav-menu">Menu</button>
    <div class="tp-paper tp-torn tp-popover p-5 md:p-0" popover id="nav-menu" data-tp="menu">
      <ul class="tp-menu">
        <li><a class="tp-menu-item" href="#navigation-bar" aria-current="page">Invoices</a></li>
        <li><a class="tp-menu-item" href="#navigation-bar">Customers</a></li>
        <li><a class="tp-menu-item" href="#navigation-bar">Reports</a></li>
        <li><a class="tp-menu-item" href="#navigation-bar">Settings</a></li>
      </ul>
    </div>
  </nav>
</header>
```

[Classes](classes.md): `tp-paper` `tp-torn-b` `tp-nav` `tp-heading` `tp-btn` `tp-btn-sm` `tp-torn` `tp-popover` `tp-menu` `tp-menu-item`

### Tabs

Parts of one thing, of which people see one at a time. The sheet follows right after the tabs and is not torn at the top. Links to other pages need no script. For panels on this page add `data-tp="tabs"`; without the script all panels stay visible.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/tabs-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/tabs.webp" alt="Tabs">
</picture>

```html
<!-- Panels on this page -->
<nav class="tp-tabs" data-tp="tabs" aria-label="Invoice INV-2043">
  <a class="tp-tab" href="#details">Details</a>
  <a class="tp-tab" href="#payments">Payments</a>
  <a class="tp-tab" href="#history">History</a>
</nav>
<section class="tp-paper tp-torn-x tp-torn-b px-[28px] pt-7 pb-10" id="details">
  <h3 class="tp-heading text-xl">Details</h3>
  <p class="mt-2">Rice, 2 sacks of 25 kg. Delivered to Rani Oktavia.</p>
</section>
<section class="tp-paper tp-torn-x tp-torn-b px-[28px] pt-7 pb-10" id="payments">
  <h3 class="tp-heading text-xl">Payments</h3>
  <p class="mt-2">Nothing has been paid yet. The bank refused the transfer.</p>
</section>
<section class="tp-paper tp-torn-x tp-torn-b px-[28px] pt-7 pb-10" id="history">
  <h3 class="tp-heading text-xl">History</h3>
  <p class="mt-2">Made on 2 December and sent on the same day.</p>
</section>

<!-- Links to pages, on yellow paper -->
<nav class="tp-tabs tp-stock-yellow" aria-label="Customer Toko Sinar">
  <a class="tp-tab" href="#tabs">Address</a>
  <a class="tp-tab" href="#tabs" aria-current="page">Invoices</a>
  <a class="tp-tab" href="#tabs">Payments</a>
  <a class="tp-tab" role="link" aria-disabled="true">Refunds</a>
  <a class="tp-tab" href="#tabs">Notes</a>
</nav>
<div class="tp-paper tp-stock-yellow tp-torn-x tp-torn-b px-[28px] pt-7 pb-10">
  <h3 class="tp-heading text-xl">Three invoices are waiting</h3>
  <p class="mt-2">The oldest since 2 December. <a class="tp-link" href="#tables">Open it</a></p>
</div>
```

[Classes](classes.md): `tp-tabs` `tp-tab` `tp-paper` `tp-torn-x` `tp-torn-b` `tp-heading` `tp-stock-yellow` `tp-link`

### Breadcrumbs and pagination

The last step of a breadcrumb is the page itself, with `aria-current="page"`. Say in an `aria-label` what the number of a page means. On the first and the last page the button stays, with `aria-disabled="true"` and without `href`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/pagination-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/pagination.webp" alt="Breadcrumbs and pagination">
</picture>

```html
<!-- Breadcrumbs -->
<nav aria-label="You are here">
  <ol class="tp-breadcrumb">
    <li><a class="tp-link" href="#pagination">Home</a></li>
    <li><a class="tp-link" href="#pagination">Invoices</a></li>
    <li><a class="tp-link" href="#pagination" aria-current="page">INV-2043</a></li>
  </ol>
</nav>

<!-- Pagination -->
<nav aria-label="Pages of invoices">
  <ul class="tp-pagination">
    <li><a class="tp-btn" href="#pagination" rel="prev" aria-label="Previous page">‹</a></li>
    <li><a class="tp-btn" href="#pagination" aria-label="Page 1">1</a></li>
    <li><span>…</span></li>
    <li class="max-sm:hidden"><a class="tp-btn" href="#pagination" aria-label="Page 4">4</a></li>
    <li><a class="tp-btn" href="#pagination" aria-label="Page 5" aria-current="page">5</a></li>
    <li class="max-sm:hidden"><a class="tp-btn" href="#pagination" aria-label="Page 6">6</a></li>
    <li><span>…</span></li>
    <li><a class="tp-btn" href="#pagination" aria-label="Page 128">128</a></li>
    <li><a class="tp-btn" href="#pagination" rel="next" aria-label="Next page">›</a></li>
  </ul>
</nav>

<!-- Pagination with two buttons, on the first page -->
<nav aria-label="Pages of customers">
  <ul class="tp-pagination justify-between">
    <li><a class="tp-btn" role="link" aria-disabled="true">Previous</a></li>
    <li><a class="tp-btn" href="#pagination" rel="next">Next</a></li>
  </ul>
</nav>
```

[Classes](classes.md): `tp-breadcrumb` `tp-link` `tp-pagination` `tp-btn`

### Steps

Where people are in a task of several steps. Put `aria-current="step"` on one of them; those before it get a tick. The last one is the result, such as “Delivered”, and people are there when all is done. It only shows the place: the buttons to go on or back are yours.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/steps-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/steps.webp" alt="Steps">
</picture>

```html
<!-- Steps -->
<ol class="tp-steps">
  <li>Choose the customer</li>
  <li aria-current="step">Add the items <p class="text-sm font-normal text-tp-muted">At least one, with its price.</p></li>
  <li>Send the invoice</li>
</ol>
```

[Classes](classes.md): `tp-steps`

## Above the page

### Menus

Actions for one thing, behind a button. To choose a value use a `<select>`. Tab and Esc always work; `data-tp="menu"` adds the arrow keys and closes the menu after a choice.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/menus-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/menus.webp" alt="Menus">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/menus-open-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/menus-open.webp" alt="Menus, opened">
</picture>

```html
<!-- Menu -->
<button class="tp-btn" popovertarget="menu">Actions</button>
<div class="tp-paper tp-torn tp-popover p-5" data-tp="menu" popover id="menu">
  <ul class="tp-menu">
    <li><a class="tp-menu-item" href="#menus">Open invoice</a></li>
    <li><button class="tp-menu-item">Send a copy</button></li>
    <li><button class="tp-menu-item" aria-pressed="true">Remind me</button></li>
    <li><hr class="tp-crease my-2" /></li>
    <li><button class="tp-menu-item tp-menu-item-danger">Delete invoice</button></li>
  </ul>
</div>

<!-- Beside the page -->
<nav class="tp-paper tp-torn max-w-56 p-5" aria-label="Settings">
  <ul class="tp-menu">
    <li><a class="tp-menu-item" href="#menus">Your shop</a></li>
    <li><a class="tp-menu-item" href="#menus" aria-current="page">Bank account</a></li>
    <li><a class="tp-menu-item" href="#menus">People</a></li>
  </ul>
</nav>
```

[Classes](classes.md): `tp-btn` `tp-paper` `tp-torn` `tp-popover` `tp-menu` `tp-menu-item` `tp-crease` `tp-menu-item-danger`

### Popovers and tooltips

A popover opens when people press its button, so it can hold anything they need. A tooltip only repeats or adds a detail: a touch screen never shows it. Put the tooltip right after its control and name it in `aria-describedby`; `data-tp="tooltip"` lets Esc close it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/popovers-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/popovers.webp" alt="Popovers and tooltips">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/popovers-open-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/popovers-open.webp" alt="Popovers and tooltips, opened">
</picture>

```html
<!-- Popover -->
<button class="tp-btn" popovertarget="popover">Why is it on hold?</button>
<div class="tp-paper tp-torn tp-popover p-7" popover id="popover">
  <p>The address of the customer is not complete.</p>
</div>

<!-- Choose several -->
<button class="tp-btn tp-btn-sm" popovertarget="several">Customers</button>
<div class="tp-paper tp-torn tp-popover px-7 py-6" popover id="several">
  <fieldset class="-m-1 max-h-60 overflow-y-auto p-1">
    <legend class="sr-only">Customers</legend>
    <label class="tp-choice"><input class="tp-check" type="checkbox" checked /> Toko Sinar</label>
    <label class="tp-choice"><input class="tp-check" type="checkbox" checked /> Rani Oktavia</label>
    <label class="tp-choice"><input class="tp-check" type="checkbox" /> Ilham Baskara</label>
  </fieldset>
</div>
<button class="tp-btn tp-btn-sm" aria-label="Remove Toko Sinar">Toko Sinar ✕</button>
<button class="tp-btn tp-btn-sm" aria-label="Remove Rani Oktavia">Rani Oktavia ✕</button>

<!-- Tooltip -->
<button class="tp-btn tp-btn-icon" aria-label="Download" aria-describedby="tip">↓</button>
<span class="tp-badge tp-tooltip" data-tp="tooltip" role="tooltip" id="tip">PDF, 240 KB</span>
```

[Classes](classes.md): `tp-btn` `tp-paper` `tp-torn` `tp-popover` `tp-btn-sm` `tp-choice` `tp-check` `tp-btn-icon` `tp-badge` `tp-tooltip`

### Dialogs and drawers

A dialog asks what has to be answered first. Name the button after what it does, not “Yes”. Put the safe choice first, with `autofocus`: React does not pass that on to the page, and then the order keeps Enter away from “Delete”. A drawer is a dialog at the side, for filters or details; tear only its inner edge.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/dialogs-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/dialogs.webp" alt="Dialogs and drawers">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/dialogs-open-dark.webp">
  <img src="https://raw.githubusercontent.com/saifoelloh/torn-paper-css/master/docs/images/components/dialogs-open.webp" alt="Dialogs and drawers, opened">
</picture>

```html
<!-- Dialog -->
<button class="tp-btn" command="show-modal" commandfor="dialog">Delete invoice</button>
<dialog class="tp-dialog tp-dialog-sm" id="dialog" aria-labelledby="dialog-title">
  <div class="tp-paper tp-torn px-[28px] py-10">
    <form class="tp-dialog-close" method="dialog"><button class="tp-btn tp-btn-sm tp-btn-icon" aria-label="Close">✕</button></form>
    <div class="tp-dialog-body">
      <h3 class="tp-heading text-2xl" id="dialog-title">Delete INV-2043?</h3>
      <p class="mt-3">The invoice and its payments are gone for good.</p>
      <form class="mt-6 flex flex-wrap gap-4" method="dialog">
        <button class="tp-btn" autofocus>Cancel</button>
        <button class="tp-btn tp-btn-danger">Delete invoice</button>
      </form>
    </div>
  </div>
</dialog>

<!-- Drawer at the end side -->
<button class="tp-btn" command="show-modal" commandfor="drawer">Filter</button>
<dialog class="tp-drawer" id="drawer" aria-labelledby="drawer-title">
  <div class="tp-paper ltr:tp-torn-l rtl:tp-torn-r py-8 ps-[32px] pe-[24px]">
    <form class="tp-dialog-close" method="dialog"><button class="tp-btn tp-btn-sm tp-btn-icon" aria-label="Close">✕</button></form>
    <form class="tp-dialog-body" method="dialog">
      <h3 class="tp-heading text-2xl" id="drawer-title">Filter invoices</h3>
      <label class="tp-choice mt-4"><input class="tp-check" type="checkbox" checked /> Waiting</label>
      <label class="tp-choice"><input class="tp-check" type="checkbox" /> Paid</label>
      <button class="tp-btn tp-btn-primary mt-4">Show 12 invoices</button>
    </form>
  </div>
</dialog>

<!-- Drawer from below -->
<button class="tp-btn" command="show-modal" commandfor="drawer-bottom">Share</button>
<dialog class="tp-drawer tp-drawer-bottom" id="drawer-bottom" aria-labelledby="share-title">
  <div class="tp-paper tp-torn-t px-[28px] pt-10 pb-8">
    <form class="tp-dialog-close" method="dialog"><button class="tp-btn tp-btn-sm tp-btn-icon" aria-label="Close">✕</button></form>
    <div class="tp-dialog-body">
      <h3 class="tp-heading text-2xl" id="share-title">Share the invoice</h3>
      <p class="mt-4 flex flex-wrap gap-4"><button class="tp-btn">By email</button><button class="tp-btn">Copy the link</button></p>
    </div>
  </div>
</dialog>
```

[Classes](classes.md): `tp-btn` `tp-dialog` `tp-dialog-sm` `tp-paper` `tp-torn` `tp-dialog-close` `tp-btn-sm` `tp-btn-icon` `tp-dialog-body` `tp-heading` `tp-btn-danger` `tp-drawer` `tp-torn-l` `tp-torn-r` `tp-choice` `tp-check` `tp-btn-primary` `tp-drawer-bottom` `tp-torn-t`
