/** Makes the `data-tp` attributes work, also on elements that are added later. Returns a function that undoes everything. */
export function start(root?: Document | ShadowRoot): () => void

export interface ToastOptions {
  /** Default: `'info'`. */
  tone?: 'info' | 'success' | 'warning' | 'danger'
  /** A button in the toast. A toast with an action stays until someone closes it. */
  action?: { label: string; onClick: () => void }
  /** Milliseconds until it goes away, 8000 by default. `0`: it stays. */
  time?: number
}

/** Shows a message in the `data-tp="toasts"` region of the page. Returns a function that closes it. */
export function toast(text: string, options?: ToastOptions): () => void
