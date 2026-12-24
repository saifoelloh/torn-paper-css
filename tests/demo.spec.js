// The demo is an app in which every control does what it says. This goes through it by keyboard only.
import { expect, test } from '@playwright/test'

test('by keyboard: an invoice with a mistake, corrected, saved, deleted and brought back', async ({ page, browserName }) => {
  const next = browserName === 'webkit' ? 'Alt+Tab' : 'Tab' // Safari skips buttons and links with Tab alone
  const { keyboard } = page
  const press = async (...keys) => {
    for (const key of keys) await keyboard.press(key)
  }
  const field = (name) => page.locator('#new').getByLabel(name, { exact: true })
  const row = page.getByRole('row').filter({ hasText: 'INV-2048' })
  const toast = page.locator('[data-tp="toasts"]')

  await page.goto('/demo/?theme=light')
  await page.locator('#clear').focus()
  await press('Enter')
  await expect(field('Customer')).toBeFocused()
  await expect(field('Customer')).toHaveValue('') // not the example again
  await keyboard.type('Station')
  await page.getByRole('button', { name: 'Bring my text back' }).click() // still there after people wrote something
  await expect(field('Customer')).toHaveValue('Riverside Hostel')
  await expect(field('Amount')).toHaveValue('84.00')
  await page.locator('#clear').click()

  await keyboard.type('mill')
  await press('ArrowDown', 'Enter')
  await expect(field('Customer')).toHaveValue('Mill Street Bakery')
  await expect(field('Email')).toHaveValue('hello@millstreet.example.com')
  await field('Customer').fill('')
  await expect(field('Email')).toHaveValue('') // or the invoice would go to Mill Street
  await field('Customer').fill('mill street bakery') // nobody types capitals on a phone
  await expect(field('Email')).toHaveValue('hello@millstreet.example.com')
  await field('Customer').blur()
  await expect(field('Customer')).toHaveValue('Mill Street Bakery') // not a second customer
  await field('Customer').fill('')

  await keyboard.type('Harbour Cafe')
  await press(next)
  await keyboard.type('orders@harbour')
  await press(next)
  await expect(field('Email')).toHaveAccessibleDescription('Check the address. It should look like name@example.com.')
  await press(next)
  await keyboard.type('12,50')
  await press('Enter')
  await expect(field('Email')).toBeFocused() // the first one that is wrong
  await expect(field('What did you sell?')).toHaveAttribute('aria-invalid', 'true')

  await press('End')
  await keyboard.type('.example.com')
  await expect(field('Email')).not.toHaveAttribute('aria-invalid') // right, so the message is gone at once
  await expect(field('Email')).toHaveAccessibleDescription('')
  await press(next)
  await keyboard.type('Olive oil')
  await page.locator('#add-item').focus()
  await press('Enter')
  await keyboard.type('Bread')
  await press(next)
  await keyboard.type('1.250')
  await page.locator('#add-item').click()
  await expect(field('Amount').nth(1)).toHaveAccessibleDescription('$ Do you mean 1,250.00 or 1.25? Write it like that.')
  await field('Amount').nth(1).fill('1.250,50')
  await page.getByRole('button', { name: 'Remove item 3' }).click()
  await expect(page.locator('#sum')).toHaveText('$1,263.00') // the commas were read as points
  await expect(field('Amount').nth(1)).toHaveValue('1,250.50') // people see how
  await press('Enter')
  expect(await page.locator('#note').evaluate((note) => note.inert)).toBe(true) // or what people write now would be lost
  await press('Enter') // while it is saving, it does nothing
  await expect(toast).toContainText('INV-2048 saved and sent to orders@harbour.example.com.')
  await expect(row).toHaveAttribute('aria-selected', 'true')
  await expect(row).toContainText('$1,263.00')
  await expect(page.locator('#new [aria-invalid]')).toHaveCount(0)
  await expect(page.locator('#shown')).toHaveText('8 invoices, page 1 of 2')

  await expect(row.getByRole('button', { name: 'INV-2048', exact: true })).toBeFocused()
  const chooseLast = async () => {
    await press('Enter') // opens the menu of the row
    await expect(page.getByRole('button', { name: 'Open invoice' })).toBeFocused()
    await press('End', 'Enter')
  }
  await press(next)
  await chooseLast()
  await expect(page.locator('[data-undo="list"]')).toContainText('INV-2048 deleted.')
  await expect(row).toHaveCount(0)
  const actions = page.getByRole('button', { name: 'Actions for INV-2047' })
  await expect(actions).toBeFocused() // the row that took its place
  await actions.evaluate((button) => button.scrollIntoView({ block: 'end' })) // the place below the list is out of sight, so a note says it too
  await chooseLast()
  await expect(toast).toContainText('INV-2047 deleted.')

  const undo = toast.getByRole('button', { name: /^Undo INV-/ })
  for (let i = 0; i < 12 && !(await undo.evaluate((button) => button === document.activeElement)); i++) await press(next)
  await expect(undo).toBeFocused()
  await press('Enter')
  await expect(page.locator('#shown')).toHaveText('7 invoices, page 1 of 2')
  await expect(toast.locator('.tp-toast:visible')).toHaveCount(0)
  await page.getByRole('button', { name: 'Undo INV-2048' }).click() // the one before it, below the list
  await expect(row).toContainText('Harbour Cafe')
  await expect(row.getByRole('button', { name: 'INV-2048', exact: true })).toBeFocused()

  // One of the two late customers gets a reminder, and the page still says so later.
  const late = page.getByRole('button', { name: 'INV-2044', exact: true })
  await late.press('Enter')
  await page.locator('#dialog').getByRole('button', { name: 'Send a reminder' }).press('Enter')
  await expect(page.locator('#overdue-text')).toContainText('Mill Street Bakery got a reminder today.')
  await expect(page.locator('#remind-all')).toHaveText('Remind Station Kiosk')
  await late.press('Enter')
  await expect(page.locator('#opened')).toContainText('Reminder sent today.')
})
