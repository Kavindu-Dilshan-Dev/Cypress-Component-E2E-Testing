import { useState } from 'react'

let nextId = 0

export default function TodoList({ initialItems = [] }) {
  const [items, setItems] = useState(
    initialItems.map((text, i) => ({ id: `init-${i}`, text, done: false })),
  )
  const [text, setText] = useState('')

  const addItem = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    nextId += 1
    setItems((prev) => [...prev, { id: `new-${nextId}`, text: trimmed, done: false }])
    setText('')
  }

  const toggle = (id) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)))

  const remove = (id) => setItems((prev) => prev.filter((it) => it.id !== id))

  const remaining = items.filter((it) => !it.done).length

  return (
    <div className="todo-list" data-cy="todo-list">
      <div className="todo-input">
        <input
          data-cy="todo-input"
          placeholder="Add a todo"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addItem()}
        />
        <button data-cy="todo-add" onClick={addItem}>
          Add
        </button>
      </div>
      <ul data-cy="todo-items">
        {items.map((it) => (
          <li key={it.id} data-cy="todo-item" className={it.done ? 'done' : ''}>
            <span
              data-cy="todo-text"
              onClick={() => toggle(it.id)}
              style={{
                textDecoration: it.done ? 'line-through' : 'none',
                cursor: 'pointer',
              }}
            >
              {it.text}
            </span>
            <button
              className="todo-remove"
              data-cy="todo-remove"
              aria-label="remove"
              onClick={() => remove(it.id)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <p data-cy="todo-remaining">
        {remaining} item{remaining === 1 ? '' : 's'} left
      </p>
    </div>
  )
}
