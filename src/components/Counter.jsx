import { useState } from 'react'

export default function Counter({ initial = 0, step = 1 }) {
  const [count, setCount] = useState(initial)

  return (
    <div className="counter" data-cy="counter">
      <button
        data-cy="decrement"
        aria-label="decrement"
        onClick={() => setCount((c) => c - step)}
      >
        −
      </button>
      <span data-cy="count">{count}</span>
      <button
        data-cy="increment"
        aria-label="increment"
        onClick={() => setCount((c) => c + step)}
      >
        +
      </button>
      <button data-cy="reset" onClick={() => setCount(initial)}>
        Reset
      </button>
    </div>
  )
}
