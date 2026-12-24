/** Makes the `data-tp` attributes work, also on elements that are added later. Returns a function that undoes everything. */
export function start(root?: Document | ShadowRoot): () => void

export interface ToastOptions {
  /** Default: `'info'`. */
  tone?: 'info' | 'success' | 'warning' | 'danger'
  /** A button in the toast. A toast with an action stays until someone closes it, unless you give a `time`. */
  action?: { label: string; onClick: () => void }
  /** Milliseconds until it goes away. `0`: it stays. Default: 8000, or 0 with an `action`. */
  time?: number
}

/** Shows a message in the `data-tp="toasts"` region of the page. Returns a function that closes it. */
export function toast(text: string, options?: ToastOptions): () => void
