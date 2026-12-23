import { useState } from 'react'

export default function App() {
  const [count, setCount] = useState(0)
  return (
    <section className="tp-paper tp-torn-b p-8 pb-14">
      <h1 className="tp-heading text-3xl">Same paper</h1>
      <div className="tp-field mt-4">
        <label className="tp-label" htmlFor="name">Name</label>
        <input className="tp-input" id="name" defaultValue="Ilham" />
      </div>
      <label className="tp-choice mt-4"><input className="tp-check" type="checkbox" defaultChecked /> Send a copy</label>
      <button className="tp-btn tp-btn-primary mt-4" onClick={() => setCount(count + 1)}>Saved {count}</button>
    </section>
  )
}
