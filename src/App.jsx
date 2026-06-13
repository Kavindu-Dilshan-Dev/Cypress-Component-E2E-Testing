import Button from './components/Button.jsx'
import Counter from './components/Counter.jsx'
import LoginForm from './components/LoginForm.jsx'
import TodoList from './components/TodoList.jsx'

export default function App() {
  return (
    <main className="app">
      <h1>Cypress Component + E2E Testing Demo</h1>

      <section>
        <h2>Button</h2>
        <Button label="Demo Button" onClick={() => window.alert('clicked')} />
      </section>

      <section>
        <h2>Counter</h2>
        <Counter initial={0} step={1} />
      </section>

      <section>
        <h2>Login Form</h2>
        <LoginForm onSubmit={(values) => console.log('login', values)} />
      </section>

      <section>
        <h2>Todo List</h2>
        <TodoList initialItems={['Learn Cypress', 'Write component tests']} />
      </section>
    </main>
  )
}
